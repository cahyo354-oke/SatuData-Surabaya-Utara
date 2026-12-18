import {
  ALL_JENJANG,
  AttendanceAnalytics,
  AttendanceReportRow,
  AttendanceSession,
  AttendanceTrendPoint,
  CsvImportCandidate,
  CsvImportResult,
  DashboardStats,
  DesaEntity,
  Gender,
  GenderAttendanceStat,
  GroupAttendanceSummary,
  GroupComparisonRow,
  JamaahRecord,
  JenjangAttendanceStat,
  JenjangStatus,
  KelompokEntity,
  MaritalStatus,
  PENGAJIAN_CATEGORIES,
  ReportFilter,
  RoleLevel,
  SambungAttendanceStat,
  TINGKAT_SAMBUNG_OPTIONS,
} from '../types/jamaah';

/**
 * Menghitung usia dalam tahun bulat berdasarkan tanggal lahir (YYYY-MM-DD).
 */
export function calculateAge(
  birthDateStr: string,
  referenceDate: Date = new Date()
): number {
  if (!birthDateStr) return 0;
  const parts = birthDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;

  const [year, month, day] = parts;
  let age = referenceDate.getFullYear() - year;
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  if (refMonth < month || (refMonth === month && refDay < day)) {
    age -= 1;
  }

  return Math.max(0, age);
}

/**
 * Menentukan Status/Jenjang otomatis sesuai aturan usia dan status pernikahan:
 * 1. Sudah Menikah -> Dewasa (berapapun usianya)
 * 2. Usia < 3 -> Batita
 * 3. Usia 3 - 5 -> PAUD
 * 4. Usia > 5 - 12 -> Cabe Rawit
 * 5. Usia > 12 - 15 -> Pra Remaja
 * 6. Usia 16 - 22 (Belum Menikah) -> Remaja
 * 7. Usia > 22 & Belum Menikah -> Pra Nikah
 */
export function determineJenjang(
  age: number,
  maritalStatus: MaritalStatus
): JenjangStatus {
  if (maritalStatus === 'Sudah Menikah') {
    return 'Dewasa';
  }
  if (age < 3) {
    return 'Batita';
  }
  if (age <= 5) {
    return 'PAUD';
  }
  if (age <= 12) {
    return 'Cabe Rawit';
  }
  if (age <= 15) {
    return 'Pra Remaja';
  }
  if (age <= 22) {
    return 'Remaja';
  }
  return 'Pra Nikah';
}

export function getEffectiveJenjang(
  record: Pick<
    JamaahRecord,
    'tanggal_lahir' | 'status_pernikahan' | 'status_jenjang' | 'is_manual_jenjang'
  >,
  referenceDate: Date = new Date()
): JenjangStatus {
  if (record.is_manual_jenjang) {
    return record.status_jenjang;
  }
  const age = calculateAge(record.tanggal_lahir, referenceDate);
  return determineJenjang(age, record.status_pernikahan);
}

export function computeDashboardStats(
  jamaahList: JamaahRecord[],
  referenceDate: Date = new Date()
): DashboardStats {
  const uniqueKK = new Set<string>();
  let total_laki_laki = 0;
  let total_perempuan = 0;

  const by_jenjang: Record<JenjangStatus, number> = {
    Batita: 0,
    PAUD: 0,
    'Cabe Rawit': 0,
    'Pra Remaja': 0,
    Remaja: 0,
    'Pra Nikah': 0,
    Dewasa: 0,
  };

  for (const item of jamaahList) {
    const normalizedKK = item.no_kk ? item.no_kk.trim() : '';
    if (normalizedKK.length > 0) {
      uniqueKK.add(normalizedKK);
    }
    if (item.jenis_kelamin === 'Perempuan') {
      total_perempuan += 1;
    } else {
      total_laki_laki += 1;
    }
    const jenjang = getEffectiveJenjang(item, referenceDate);
    if (ALL_JENJANG.includes(jenjang)) {
      by_jenjang[jenjang] += 1;
    }
  }

  return {
    total_kk: uniqueKK.size,
    total_jiwa: jamaahList.length,
    total_laki_laki,
    total_perempuan,
    by_jenjang,
  };
}

export function computeAttendanceReport(
  jamaahList: JamaahRecord[],
  sessions: AttendanceSession[],
  filter: ReportFilter,
  referenceDate: Date = new Date()
): AttendanceReportRow[] {
  const filteredSessions = sessions.filter((session) => {
    if (filter.startDate && session.tanggal < filter.startDate) return false;
    if (filter.endDate && session.tanggal > filter.endDate) return false;
    if (filter.jenjang !== 'Semua' && session.kategori !== filter.jenjang) {
      return false;
    }
    if (
      filter.tingkatSambung !== 'Semua' &&
      session.tingkat_sambung !== filter.tingkatSambung
    ) {
      return false;
    }
    return true;
  });

  const targetJamaah = jamaahList.filter((item) => {
    const jenjang = getEffectiveJenjang(item, referenceDate);
    if (jenjang === 'Batita') return false;
    if (filter.desaId && filter.desaId !== 'Semua' && item.desa_id !== filter.desaId) {
      return false;
    }
    if (
      filter.kelompokId &&
      filter.kelompokId !== 'Semua' &&
      item.kelompok_id !== filter.kelompokId
    ) {
      return false;
    }
    if (filter.jenjang !== 'Semua' && jenjang !== filter.jenjang) {
      return false;
    }
    if (
      filter.gender &&
      filter.gender !== 'Semua' &&
      item.jenis_kelamin !== filter.gender
    ) {
      return false;
    }
    return true;
  });

  return targetJamaah
    .map((person) => {
      const effectiveJenjang = getEffectiveJenjang(person, referenceDate);

      // Pertemuan yang relevan untuk jenjang & wilayah jama'ah ini
      const relevantSessions = filteredSessions.filter((s) => {
        const matchesScope =
          (s.tingkat_sambung === 'Daerah' &&
            (!s.daerah_id || !person.daerah_id || s.daerah_id === person.daerah_id)) ||
          (s.tingkat_sambung === 'Desa' &&
            (!s.desa_id || !person.desa_id || s.desa_id === person.desa_id)) ||
          (s.tingkat_sambung === 'Kelompok' &&
            ((s.kelompok_id && person.kelompok_id && s.kelompok_id === person.kelompok_id) ||
              (!s.kelompok_id && s.kelompok_kode === person.kelompok_kode) ||
              (!s.kelompok_id && !s.kelompok_kode)));

        const matchesCategoryOrMembership =
          s.kategori === effectiveJenjang ||
          s.target_jamaah_ids.includes(person.id) ||
          s.present_jamaah_ids.includes(person.id);

        return matchesScope && matchesCategoryOrMembership;
      });

      const total_pertemuan = relevantSessions.length;
      const jumlah_hadir = relevantSessions.filter((s) =>
        s.present_jamaah_ids.includes(person.id)
      ).length;
      const tidak_hadir = Math.max(0, total_pertemuan - jumlah_hadir);
      const persentase =
        total_pertemuan > 0
          ? Math.round((jumlah_hadir / total_pertemuan) * 100)
          : 0;

      return {
        jamaah_id: person.id,
        nij: person.nij,
        nama_lengkap: person.nama_lengkap,
        jenis_kelamin: person.jenis_kelamin || 'Laki-laki',
        status_jenjang: effectiveJenjang,
        desa_id: person.desa_id || '',
        kelompok_id: person.kelompok_id || '',
        kelompok_kode: person.kelompok_kode || '',
        total_pertemuan,
        jumlah_hadir,
        tidak_hadir,
        persentase,
      };
    })
    .sort((a, b) => a.nama_lengkap.localeCompare(b.nama_lengkap, 'id'));
}

export function computeKelompokComparisons(
  jamaahList: JamaahRecord[],
  kelompokList: KelompokEntity[],
  desaList: DesaEntity[],
  referenceDate: Date = new Date()
): GroupComparisonRow[] {
  const desaMap = new Map(desaList.map((d) => [d.id, d]));

  return kelompokList.map((klp) => {
    const members = jamaahList.filter((j) => j.kelompok_id === klp.id);
    const stats = computeDashboardStats(members, referenceDate);
    let dapukanInternalCount = 0;
    let dapukanEksternalCount = 0;
    const dapukanFreq = new Map<string, number>();

    for (const m of members) {
      if (m.dapukan_internal.length > 0) dapukanInternalCount += 1;
      if (m.dapukan_eksternal.length > 0) dapukanEksternalCount += 1;
      for (const d of [...m.dapukan_internal, ...m.dapukan_eksternal]) {
        dapukanFreq.set(d, (dapukanFreq.get(d) || 0) + 1);
      }
    }

    const topDapukan = Array.from(dapukanFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => `${name} (${count})`)
      .join(', ');

    return {
      id: klp.id,
      kode: klp.kode,
      nama: klp.nama,
      parent_nama: desaMap.get(klp.desa_id)?.nama || '-',
      stats,
      dapukan_internal_count: dapukanInternalCount,
      dapukan_eksternal_count: dapukanEksternalCount,
      top_dapukan_summary: topDapukan || 'Belum ada dapukan',
    };
  });
}

export function computeDesaComparisons(
  jamaahList: JamaahRecord[],
  desaList: DesaEntity[],
  kelompokList: KelompokEntity[],
  referenceDate: Date = new Date()
): GroupComparisonRow[] {
  return desaList.map((desa) => {
    const members = jamaahList.filter((j) => j.desa_id === desa.id);
    const subCount = kelompokList.filter((k) => k.desa_id === desa.id).length;
    const stats = computeDashboardStats(members, referenceDate);

    let dapukanInternalCount = 0;
    let dapukanEksternalCount = 0;
    const dapukanFreq = new Map<string, number>();

    for (const m of members) {
      if (m.dapukan_internal.length > 0) dapukanInternalCount += 1;
      if (m.dapukan_eksternal.length > 0) dapukanEksternalCount += 1;
      for (const d of [...m.dapukan_internal, ...m.dapukan_eksternal]) {
        dapukanFreq.set(d, (dapukanFreq.get(d) || 0) + 1);
      }
    }

    const topDapukan = Array.from(dapukanFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => `${name} (${count})`)
      .join(', ');

    return {
      id: desa.id,
      kode: desa.kode,
      nama: desa.nama,
      sub_count: subCount,
      stats,
      dapukan_internal_count: dapukanInternalCount,
      dapukan_eksternal_count: dapukanEksternalCount,
      top_dapukan_summary: topDapukan || 'Belum ada dapukan',
    };
  });
}

export function computeGroupAttendanceSummaries(
  reportRows: AttendanceReportRow[],
  groups: { id: string; kode: string; nama: string; parent_nama?: string }[],
  groupBy: 'kelompok' | 'desa'
): GroupAttendanceSummary[] {
  return groups.map((group) => {
    const rows = reportRows.filter((r) =>
      groupBy === 'kelompok' ? r.kelompok_id === group.id : r.desa_id === group.id
    );
    const total_pertemuan = rows.reduce(
      (max, r) => Math.max(max, r.total_pertemuan),
      0
    );
    const total_hadir = rows.reduce((sum, r) => sum + r.jumlah_hadir, 0);
    const total_slot = rows.reduce((sum, r) => sum + r.total_pertemuan, 0);
    const persentase_rata_rata =
      total_slot > 0 ? Math.round((total_hadir / total_slot) * 100) : 0;

    return {
      group_id: group.id,
      kode: group.kode,
      nama: group.nama,
      parent_nama: group.parent_nama,
      total_jamaah: rows.length,
      total_pertemuan,
      total_hadir,
      total_slot,
      persentase_rata_rata,
    };
  });
}

function escapeCsvCell(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateAttendanceCsv(
  rows: AttendanceReportRow[],
  kelompokMap?: Map<string, string>
): string {
  const headers = [
    'No',
    'NIJ',
    'Nama Jamaah',
    'Kelompok',
    'Jenis Kelamin',
    'Status / Jenjang',
    'Total Pertemuan',
    'Jumlah Hadir',
    'Tidak Hadir',
    'Persentase Kehadiran (%)',
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];

  rows.forEach((row, idx) => {
    const klpLabel =
      (kelompokMap && kelompokMap.get(row.kelompok_id)) || row.kelompok_kode || '-';
    lines.push(
      [
        idx + 1,
        row.nij,
        row.nama_lengkap,
        klpLabel,
        row.jenis_kelamin,
        row.status_jenjang,
        row.total_pertemuan,
        row.jumlah_hadir,
        row.tidak_hadir,
        `${row.persentase}%`,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  });

  // UTF-8 BOM for Excel compatibility
  return `\uFEFF${lines.join('\n')}`;
}

export function formatTanggalIndonesia(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [y, m, d] = parts;
  const bulan = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  return `${d} ${bulan[m - 1] ?? ''} ${y}`;
}

/**
 * Menghasilkan file template CSV master jama'ah untuk diisi pengguna
 */
export function generateJamaahTemplateCsv(): string {
  const headers = [
    'NIJ',
    'Nama Lengkap',
    'Jenis Kelamin',
    'No. KK',
    'Tanggal Lahir (YYYY-MM-DD)',
    'Status Pernikahan',
    'Status Jenjang (Opsional)',
    'Dapukan Internal',
    'Dapukan Eksternal',
  ];

  const sampleRows = [
    [
      'KLP-012',
      'H. Samsul Hadi',
      'Laki-laki',
      '3578011234560001',
      '1984-06-15',
      'Sudah Menikah',
      'Dewasa',
      'Kyai; Mubaligh',
      'Senkom',
    ],
    [
      'KLP-013',
      'Hj. Siti Rohmah',
      'Perempuan',
      '3578011234560001',
      '1988-11-20',
      'Sudah Menikah',
      'Dewasa',
      'Seksi',
      '',
    ],
    [
      'KLP-014',
      'Rizky Maulana',
      'Laki-laki',
      '3578011234560001',
      '2006-03-10',
      'Belum Menikah',
      'Remaja',
      'Penerobos',
      'Persinas',
    ],
    [
      'KLP-015',
      'Aisyah Rahmadani',
      'Perempuan',
      '3578011234560001',
      '2015-08-25',
      'Belum Menikah',
      'Cabe Rawit',
      '',
      '',
    ],
  ];

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...sampleRows.map((r) => r.map(escapeCsvCell).join(',')),
  ];

  return `\uFEFF${lines.join('\n')}`;
}

/**
 * Mengekspor seluruh data master jama'ah ke format CSV
 */
export function generateAllJamaahCsv(
  jamaahList: JamaahRecord[],
  kelompokList?: KelompokEntity[],
  desaList?: DesaEntity[]
): string {
  const klpMap = new Map(kelompokList?.map((k) => [k.id, k]) || []);
  const desaMap = new Map(desaList?.map((d) => [d.id, d]) || []);

  const headers = [
    'No',
    'NIJ',
    'Nama Lengkap',
    'Desa',
    'Kelompok',
    'Jenis Kelamin',
    'No. KK',
    'Tanggal Lahir',
    'Usia (Tahun)',
    'Status Pernikahan',
    'Status / Jenjang',
    'Dapukan Internal',
    'Dapukan Eksternal',
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];

  jamaahList.forEach((item, idx) => {
    const age = calculateAge(item.tanggal_lahir);
    const jenjang = getEffectiveJenjang(item);
    const klpName = klpMap.get(item.kelompok_id)?.nama || item.kelompok_kode;
    const desaName = desaMap.get(item.desa_id)?.nama || '-';
    lines.push(
      [
        idx + 1,
        item.nij,
        item.nama_lengkap,
        desaName,
        klpName,
        item.jenis_kelamin || 'Laki-laki',
        item.no_kk || '',
        item.tanggal_lahir,
        age,
        item.status_pernikahan,
        jenjang,
        item.dapukan_internal.join('; '),
        item.dapukan_eksternal.join('; '),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  });

  return `\uFEFF${lines.join('\n')}`;
}

/**
 * Mengurai baris-baris CSV secara tepat dengan menangani tanda kutip & koma atau titik koma
 */
export function parseCsvRows(text: string): string[][] {
  // Hapus UTF-8 BOM jika ada
  const cleanText = text.replace(/^\uFEFF/, '').trim();
  if (!cleanText) return [];

  // Deteksi pemisah dari baris pertama (koma vs titik koma) di luar tanda kutip
  const firstLineEnd = cleanText.search(/\r?\n/);
  const headerLine =
    firstLineEnd === -1 ? cleanText : cleanText.slice(0, firstLineEnd);
  let commaCount = 0;
  let semiCount = 0;
  let headerQuotes = false;
  for (let i = 0; i < headerLine.length; i++) {
    const ch = headerLine[i];
    if (ch === '"') headerQuotes = !headerQuotes;
    else if (!headerQuotes) {
      if (ch === ',') commaCount++;
      else if (ch === ';') semiCount++;
    }
  }
  const delimiter = semiCount > commaCount ? ';' : ',';

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          currentField += '"';
          i++; // skip escaped quote
        } else {
          inQuotes = false;
        }
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === delimiter) {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (char === '\r') {
        // Abaikan carriage return
      } else if (char === '\n') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  return rows;
}

/**
 * Normalisasi format tanggal fleksibel (YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY) ke YYYY-MM-DD
 */
export function normalizeDateString(raw: string): string | null {
  if (!raw) return null;
  const str = raw.trim();

  // Pola YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, d] = str.split('-').map(Number);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) return str;
  }

  // Pola DD/MM/YYYY atau DD-MM-YYYY
  const altParts = str.split(/[/.-]/);
  if (altParts.length === 3) {
    if (altParts[0].length === 4) {
      // YYYY/MM/DD
      const [y, m, d] = altParts.map((p) => p.padStart(2, '0'));
      return `${y}-${m}-${d}`;
    }
    // DD/MM/YYYY
    const [d, m, y] = altParts;
    if (y.length === 4) {
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
  }

  return null;
}

/**
 * Normalisasi jenis kelamin dari teks bebas
 */
export function normalizeGenderInput(raw: string): Gender {
  const lower = raw.trim().toLowerCase();
  if (
    lower === 'p' ||
    lower.startsWith('perem') ||
    lower.startsWith('wan') ||
    lower === 'female' ||
    lower === 'f'
  ) {
    return 'Perempuan';
  }
  return 'Laki-laki';
}

/**
 * Normalisasi status pernikahan
 */
export function normalizeMaritalInput(raw: string): MaritalStatus {
  const lower = raw.trim().toLowerCase();
  if (
    lower.includes('sudah') ||
    lower === 'menikah' ||
    lower === 'kawin' ||
    lower === 'nikah' ||
    lower === 'married'
  ) {
    return 'Sudah Menikah';
  }
  return 'Belum Menikah';
}

/**
 * Memisahkan daftar dapukan dari teks dipisahkan titik koma (;) atau koma (,)
 */
export function splitDapukanList(raw: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[;,]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Mengurai berkas CSV master jama'ah dan menghasilkan calon data import beserta validasi
 */
export function parseJamaahCsv(csvContent: string): CsvImportResult {
  const rows = parseCsvRows(csvContent);
  const result: CsvImportResult = {
    validRecords: [],
    errors: [],
    warnings: [],
  };

  if (rows.length < 2) {
    result.errors.push({
      line: 1,
      message: 'Berkas CSV kosong atau tidak memiliki baris data setelah header.',
      raw: '',
    });
    return result;
  }

  const rawHeaders = rows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const headerMap: Record<string, number> = {};

  rawHeaders.forEach((col, idx) => {
    if (col.includes('nij')) headerMap.nij = idx;
    else if (col.includes('nama')) headerMap.nama = idx;
    else if (col.includes('kelamin') || col.includes('gender') || col === 'jk')
      headerMap.gender = idx;
    else if (col.includes('kk')) headerMap.no_kk = idx;
    else if (col.includes('lahir') || col.includes('tgl') || col.includes('birth'))
      headerMap.tgl_lahir = idx;
    else if (col.includes('nikah') || col.includes('pernikahan') || col.includes('statuskawin'))
      headerMap.nikah = idx;
    else if (col.includes('jenjang') || col.includes('statusjenjang'))
      headerMap.jenjang = idx;
    else if (col.includes('internal')) headerMap.internal = idx;
    else if (col.includes('eksternal')) headerMap.eksternal = idx;
  });

  // Validasi kolom minimum
  if (headerMap.nij === undefined || headerMap.nama === undefined) {
    result.errors.push({
      line: 1,
      message:
        'Kolom wajib "NIJ" dan "Nama Lengkap" tidak ditemukan pada baris header CSV.',
      raw: rows[0].join(','),
    });
    return result;
  }

  for (let lineNum = 2; lineNum <= rows.length; lineNum++) {
    const row = rows[lineNum - 1];
    if (row.length === 0 || (row.length === 1 && !row[0])) {
      continue; // Baris kosong
    }

    const rawNij = (headerMap.nij !== undefined ? row[headerMap.nij] : '').trim();
    const rawNama = (headerMap.nama !== undefined ? row[headerMap.nama] : '').trim();

    if (!rawNij) {
      result.errors.push({
        line: lineNum,
        message: 'NIJ tidak boleh kosong.',
        raw: row.join(','),
      });
      continue;
    }

    if (!rawNama) {
      result.errors.push({
        line: lineNum,
        message: 'Nama Lengkap tidak boleh kosong.',
        raw: row.join(','),
      });
      continue;
    }

    const rawGender =
      headerMap.gender !== undefined ? row[headerMap.gender] : '';
    const gender = normalizeGenderInput(rawGender);

    const rawKk =
      headerMap.no_kk !== undefined ? (row[headerMap.no_kk] || '').trim() : '';

    const rawDate =
      headerMap.tgl_lahir !== undefined ? row[headerMap.tgl_lahir] : '';
    const normDate = normalizeDateString(rawDate);

    if (!normDate) {
      result.warnings.push({
        line: lineNum,
        message: `Tanggal lahir "${rawDate}" tidak valid; diganti default 2000-01-01.`,
      });
    }

    const finalBirthDate = normDate || '2000-01-01';
    const rawNikah =
      headerMap.nikah !== undefined ? row[headerMap.nikah] : '';
    const maritalStatus = normalizeMaritalInput(rawNikah);

    const calculatedAge = calculateAge(finalBirthDate);
    const autoJenjang = determineJenjang(calculatedAge, maritalStatus);

    let statusJenjang = autoJenjang;
    let isManual = false;

    if (headerMap.jenjang !== undefined && row[headerMap.jenjang]) {
      const explicitJenjang = row[headerMap.jenjang].trim();
      const match = ALL_JENJANG.find(
        (j) => j.toLowerCase() === explicitJenjang.toLowerCase()
      );
      if (match) {
        statusJenjang = match;
        isManual = match !== autoJenjang;
      }
    }

    const dapukanInternal =
      headerMap.internal !== undefined
        ? splitDapukanList(row[headerMap.internal])
        : [];

    const dapukanEksternal =
      headerMap.eksternal !== undefined
        ? splitDapukanList(row[headerMap.eksternal])
        : [];

    result.validRecords.push({
      nij: rawNij,
      nama_lengkap: rawNama,
      jenis_kelamin: gender,
      no_kk: rawKk,
      tanggal_lahir: finalBirthDate,
      status_pernikahan: maritalStatus,
      status_jenjang: statusJenjang,
      is_manual_jenjang: isManual,
      dapukan_internal: dapukanInternal,
      dapukan_eksternal: dapukanEksternal,
    });
  }

  return result;
}

function formatShortDate(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [, m, d] = parts;
  const bulan = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  return `${d} ${bulan[m - 1] ?? ''}`;
}

export function computeAttendanceAnalytics(
  jamaahList: JamaahRecord[],
  sessions: AttendanceSession[],
  options: {
    activeRole: RoleLevel;
    desaList: DesaEntity[];
    kelompokList: KelompokEntity[];
    activeDesaId?: string;
    filter?: ReportFilter;
    referenceDate?: Date;
  }
): AttendanceAnalytics {
  const {
    activeRole,
    desaList,
    kelompokList,
    activeDesaId,
    filter,
    referenceDate = new Date(),
  } = options;

  const desaMap = new Map(desaList.map((d) => [d.id, d]));
  const kelompokMap = new Map(kelompokList.map((k) => [k.id, k]));

  // Scope jamaah according to optional report filter (excluding Batita for pengajian obligations)
  const scopedJamaah = jamaahList.filter((item) => {
    const jenjang = getEffectiveJenjang(item, referenceDate);
    if (jenjang === 'Batita') return false;
    if (filter?.desaId && filter.desaId !== 'Semua' && item.desa_id !== filter.desaId) {
      return false;
    }
    if (
      filter?.kelompokId &&
      filter.kelompokId !== 'Semua' &&
      item.kelompok_id !== filter.kelompokId
    ) {
      return false;
    }
    if (filter?.jenjang && filter.jenjang !== 'Semua' && jenjang !== filter.jenjang) {
      return false;
    }
    if (
      filter?.gender &&
      filter.gender !== 'Semua' &&
      item.jenis_kelamin !== filter.gender
    ) {
      return false;
    }
    return true;
  });

  const scopedJamaahIds = new Set(scopedJamaah.map((j) => j.id));

  const filteredSessions = sessions
    .filter((s) => {
      if (filter?.startDate && s.tanggal < filter.startDate) return false;
      if (filter?.endDate && s.tanggal > filter.endDate) return false;
      if (filter?.jenjang && filter.jenjang !== 'Semua' && s.kategori !== filter.jenjang) {
        return false;
      }
      if (
        filter?.tingkatSambung &&
        filter.tingkatSambung !== 'Semua' &&
        s.tingkat_sambung !== filter.tingkatSambung
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));

  const trendPoints: AttendanceTrendPoint[] = [];
  let totalHadirSlots = 0;
  let totalTargetSlots = 0;

  const jenjangTotals = new Map<
    string,
    { sessionCount: number; hadir: number; total: number }
  >();
  for (const cat of PENGAJIAN_CATEGORIES) {
    jenjangTotals.set(cat, { sessionCount: 0, hadir: 0, total: 0 });
  }

  const sambungTotals = new Map<
    string,
    { sessionCount: number; hadir: number; total: number }
  >();
  for (const t of TINGKAT_SAMBUNG_OPTIONS) {
    sambungTotals.set(t, { sessionCount: 0, hadir: 0, total: 0 });
  }

  for (const s of filteredSessions) {
    const targetIdsInScope = s.target_jamaah_ids.filter((id) =>
      scopedJamaahIds.has(id)
    );
    const presentIdsInScope = s.present_jamaah_ids.filter((id) =>
      scopedJamaahIds.has(id)
    );

    const total = targetIdsInScope.length;
    if (total === 0) continue;

    const hadir = presentIdsInScope.length;
    const persentase = Math.round((hadir / total) * 100);

    totalHadirSlots += hadir;
    totalTargetSlots += total;

    trendPoints.push({
      id: s.id,
      tanggal: s.tanggal,
      shortDate: formatShortDate(s.tanggal),
      kategori: s.kategori,
      tingkat_sambung: s.tingkat_sambung,
      hadir,
      total,
      persentase,
      catatan: s.catatan,
      kelompok_kode: s.kelompok_kode,
    });

    const jEntry = jenjangTotals.get(s.kategori);
    if (jEntry) {
      jEntry.sessionCount += 1;
      jEntry.hadir += hadir;
      jEntry.total += total;
    }

    const sEntry = sambungTotals.get(s.tingkat_sambung);
    if (sEntry) {
      sEntry.sessionCount += 1;
      sEntry.hadir += hadir;
      sEntry.total += total;
    }
  }

  const byJenjang: JenjangAttendanceStat[] = PENGAJIAN_CATEGORIES.map((cat) => {
    const d = jenjangTotals.get(cat) || { sessionCount: 0, hadir: 0, total: 0 };
    return {
      jenjang: cat,
      sessionCount: d.sessionCount,
      hadir: d.hadir,
      total: d.total,
      persentase: d.total > 0 ? Math.round((d.hadir / d.total) * 100) : 0,
    };
  });

  const byTingkatSambung: SambungAttendanceStat[] = TINGKAT_SAMBUNG_OPTIONS.map(
    (t) => {
      const d = sambungTotals.get(t) || { sessionCount: 0, hadir: 0, total: 0 };
      return {
        tingkat: t,
        sessionCount: d.sessionCount,
        hadir: d.hadir,
        total: d.total,
        persentase: d.total > 0 ? Math.round((d.hadir / d.total) * 100) : 0,
      };
    }
  );

  // Per-participant attendance rows for gender, activity tiers, attention list, & group rates
  const effectiveReportFilter: ReportFilter = filter || {
    startDate: '',
    endDate: '',
    jenjang: 'Semua',
    tingkatSambung: 'Semua',
    gender: 'Semua',
  };

  const reportRows = computeAttendanceReport(
    scopedJamaah,
    filteredSessions,
    effectiveReportFilter,
    referenceDate
  );

  const byGender: GenderAttendanceStat[] = (['Laki-laki', 'Perempuan'] as Gender[]).map(
    (g) => {
      const rows = reportRows.filter((r) => r.jenis_kelamin === g);
      const hadir = rows.reduce((sum, r) => sum + r.jumlah_hadir, 0);
      const total = rows.reduce((sum, r) => sum + r.total_pertemuan, 0);
      return {
        gender: g,
        pesertaCount: rows.length,
        hadir,
        total,
        persentase: total > 0 ? Math.round((hadir / total) * 100) : 0,
      };
    }
  );

  let aktifRutin = 0;
  let cukupAktif = 0;
  let perluPembinaan = 0;
  let belumAdaSesi = 0;

  for (const r of reportRows) {
    if (r.total_pertemuan === 0) {
      belumAdaSesi += 1;
    } else if (r.persentase >= 80) {
      aktifRutin += 1;
    } else if (r.persentase >= 50) {
      cukupAktif += 1;
    } else {
      perluPembinaan += 1;
    }
  }

  const activeJenjangStats = byJenjang.filter((j) => j.total > 0);
  const sortedJenjang = [...activeJenjangStats].sort(
    (a, b) => b.persentase - a.persentase
  );
  const topJenjang = sortedJenjang.length > 0 ? sortedJenjang[0] : null;
  const lowestJenjang =
    sortedJenjang.length > 1
      ? sortedJenjang[sortedJenjang.length - 1]
      : sortedJenjang[0] ?? null;

  const attentionParticipants = reportRows
    .filter((r) => r.total_pertemuan > 0 && r.persentase < 75)
    .sort((a, b) => a.persentase - b.persentase || a.nama_lengkap.localeCompare(b.nama_lengkap, 'id'))
    .slice(0, 6)
    .map((r) => ({
      jamaah_id: r.jamaah_id,
      nij: r.nij,
      nama_lengkap: r.nama_lengkap,
      jenjang: r.status_jenjang,
      kelompok_nama: kelompokMap.get(r.kelompok_id)?.nama || r.kelompok_kode,
      desa_nama: desaMap.get(r.desa_id)?.nama || '-',
      hadir: r.jumlah_hadir,
      total: r.total_pertemuan,
      persentase: r.persentase,
    }));

  let groupRates: GroupAttendanceSummary[] = [];
  if (activeRole === 'desa') {
    const klps = kelompokList.filter((k) =>
      activeDesaId ? k.desa_id === activeDesaId : true
    );
    groupRates = computeGroupAttendanceSummaries(
      reportRows,
      klps.map((k) => ({
        id: k.id,
        kode: k.kode,
        nama: k.nama,
        parent_nama: desaMap.get(k.desa_id)?.nama,
      })),
      'kelompok'
    );
  } else if (activeRole === 'daerah') {
    groupRates = computeGroupAttendanceSummaries(
      reportRows,
      desaList.map((d) => ({ id: d.id, kode: d.kode, nama: d.nama })),
      'desa'
    );
  }

  const overallRate =
    totalTargetSlots > 0
      ? Math.round((totalHadirSlots / totalTargetSlots) * 100)
      : 0;

  return {
    overallRate,
    totalSessions: trendPoints.length,
    totalHadirSlots,
    totalTargetSlots,
    trendPoints,
    byJenjang,
    byTingkatSambung,
    byGender,
    activityTiers: {
      aktifRutin,
      cukupAktif,
      perluPembinaan,
      belumAdaSesi,
    },
    topJenjang,
    lowestJenjang,
    attentionParticipants,
    groupRates,
  };
}

export function filterPengajianParticipants(
  matchingJamaah: JamaahRecord[],
  options: {
    activeRole: RoleLevel;
    filterDesaId?: string;
    filterKelompokId?: string;
    filterGender?: 'Semua' | Gender;
  }
): JamaahRecord[] {
  const {
    activeRole,
    filterDesaId = 'Semua',
    filterKelompokId = 'Semua',
    filterGender = 'Semua',
  } = options;

  return matchingJamaah.filter((item) => {
    if (
      activeRole === 'daerah' &&
      filterDesaId !== 'Semua' &&
      item.desa_id !== filterDesaId
    ) {
      return false;
    }
    if (
      activeRole !== 'kelompok' &&
      filterKelompokId !== 'Semua' &&
      item.kelompok_id !== filterKelompokId
    ) {
      return false;
    }
    if (
      filterGender !== 'Semua' &&
      (item.jenis_kelamin || 'Laki-laki') !== filterGender
    ) {
      return false;
    }
    return true;
  });
}

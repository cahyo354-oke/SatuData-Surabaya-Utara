import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAge,
  computeAttendanceAnalytics,
  computeAttendanceReport,
  computeDashboardStats,
  computeDesaComparisons,
  computeGroupAttendanceSummaries,
  computeKelompokComparisons,
  determineJenjang,
  filterPengajianParticipants,
  generateAllJamaahCsv,
  generateJamaahTemplateCsv,
  normalizeDateString,
  normalizeGenderInput,
  parseJamaahCsv,
} from './jamaahLogic';
import {
  AttendanceSession,
  DesaEntity,
  JamaahRecord,
  KelompokEntity,
} from '../types/jamaah';
import {
  authenticateRole,
  buildAccountCredentials,
  SEED_DAERAH,
  SEED_DESA,
  SEED_JAMAAH,
  SEED_KELOMPOK,
  SEED_SESSIONS,
} from '../services/storage';

const REF_DATE = new Date('2026-12-17T00:00:00.000Z');

test('calculateAge computes whole years accurately around birthday', () => {
  assert.equal(calculateAge('2000-12-17', REF_DATE), 26);
  assert.equal(calculateAge('2000-12-18', REF_DATE), 25);
  assert.equal(calculateAge('2025-05-14', REF_DATE), 1);
  assert.equal(calculateAge('2027-01-01', REF_DATE), 0);
});

test('determineJenjang maps all 7 categories and marital status overrides', () => {
  assert.equal(determineJenjang(0, 'Belum Menikah'), 'Batita');
  assert.equal(determineJenjang(2, 'Belum Menikah'), 'Batita');
  assert.equal(determineJenjang(3, 'Belum Menikah'), 'PAUD');
  assert.equal(determineJenjang(5, 'Belum Menikah'), 'PAUD');
  assert.equal(determineJenjang(6, 'Belum Menikah'), 'Cabe Rawit');
  assert.equal(determineJenjang(12, 'Belum Menikah'), 'Cabe Rawit');
  assert.equal(determineJenjang(13, 'Belum Menikah'), 'Pra Remaja');
  assert.equal(determineJenjang(15, 'Belum Menikah'), 'Pra Remaja');
  assert.equal(determineJenjang(16, 'Belum Menikah'), 'Remaja');
  assert.equal(determineJenjang(22, 'Belum Menikah'), 'Remaja');
  assert.equal(determineJenjang(23, 'Belum Menikah'), 'Pra Nikah');
  assert.equal(determineJenjang(30, 'Belum Menikah'), 'Pra Nikah');

  // Sudah Menikah -> Dewasa regardless of age
  assert.equal(determineJenjang(19, 'Sudah Menikah'), 'Dewasa');
  assert.equal(determineJenjang(40, 'Sudah Menikah'), 'Dewasa');
});

test('computeDashboardStats counts unique KK, total jiwa, gender breakdown and jenjang breakdown', () => {
  const sample: JamaahRecord[] = [
    {
      id: '1',
      nij: 'N1',
      nama_lengkap: 'A',
      jenis_kelamin: 'Laki-laki',
      no_kk: 'KK-01',
      tanggal_lahir: '1985-01-01',
      status_pernikahan: 'Sudah Menikah',
      status_jenjang: 'Dewasa',
      is_manual_jenjang: false,
      dapukan_internal: [],
      dapukan_eksternal: [],
      daerah_id: 'd1',
      desa_id: 'ds1',
      kelompok_id: 'k1',
      kelompok_kode: 'K1',
      created_at: '',
      updated_at: '',
    },
    {
      id: '2',
      nij: 'N2',
      nama_lengkap: 'B',
      jenis_kelamin: 'Perempuan',
      no_kk: 'KK-01',
      tanggal_lahir: '2024-05-01',
      status_pernikahan: 'Belum Menikah',
      status_jenjang: 'Batita',
      is_manual_jenjang: false,
      dapukan_internal: [],
      dapukan_eksternal: [],
      daerah_id: 'd1',
      desa_id: 'ds1',
      kelompok_id: 'k1',
      kelompok_kode: 'K1',
      created_at: '',
      updated_at: '',
    },
    {
      id: '3',
      nij: 'N3',
      nama_lengkap: 'C',
      jenis_kelamin: 'Perempuan',
      no_kk: ' ',
      tanggal_lahir: '2007-01-01',
      status_pernikahan: 'Belum Menikah',
      status_jenjang: 'Remaja',
      is_manual_jenjang: false,
      dapukan_internal: [],
      dapukan_eksternal: [],
      daerah_id: 'd1',
      desa_id: 'ds1',
      kelompok_id: 'k1',
      kelompok_kode: 'K1',
      created_at: '',
      updated_at: '',
    },
    {
      id: '4',
      nij: 'N4',
      nama_lengkap: 'D',
      jenis_kelamin: 'Laki-laki',
      no_kk: 'KK-02',
      tanggal_lahir: '2000-01-01',
      status_pernikahan: 'Belum Menikah',
      status_jenjang: 'Dewasa',
      is_manual_jenjang: true,
      dapukan_internal: [],
      dapukan_eksternal: [],
      daerah_id: 'd1',
      desa_id: 'ds1',
      kelompok_id: 'k1',
      kelompok_kode: 'K1',
      created_at: '',
      updated_at: '',
    },
  ];

  const stats = computeDashboardStats(sample, REF_DATE);
  assert.equal(stats.total_kk, 2);
  assert.equal(stats.total_jiwa, 4);
  assert.equal(stats.total_laki_laki, 2);
  assert.equal(stats.total_perempuan, 2);
  assert.equal(stats.by_jenjang.Dewasa, 2);
  assert.equal(stats.by_jenjang.Batita, 1);
  assert.equal(stats.by_jenjang.Remaja, 1);
  assert.equal(stats.by_jenjang['Pra Nikah'], 0);
});

test('normalizeGenderInput and normalizeDateString work reliably', () => {
  assert.equal(normalizeGenderInput('L'), 'Laki-laki');
  assert.equal(normalizeGenderInput('Laki-laki'), 'Laki-laki');
  assert.equal(normalizeGenderInput('P'), 'Perempuan');
  assert.equal(normalizeGenderInput('Perempuan'), 'Perempuan');
  assert.equal(normalizeGenderInput('Wanita'), 'Perempuan');

  assert.equal(normalizeDateString('1990-05-20'), '1990-05-20');
  assert.equal(normalizeDateString('20/05/1990'), '1990-05-20');
  assert.equal(normalizeDateString('20-05-1990'), '1990-05-20');
  assert.equal(normalizeDateString('invalid-date'), null);
});

test('parseJamaahCsv correctly parses valid CSV text with quotes and dapukan', () => {
  const csv = `NIJ,Nama Lengkap,Jenis Kelamin,No. KK,Tanggal Lahir,Status Pernikahan,Dapukan Internal,Dapukan Eksternal
KLP-101,Ahmad Zaki,Laki-laki,357801,1992-04-10,Sudah Menikah,"Kyai; Mubaligh",Senkom
KLP-102,Nurul Aini,Perempuan,357801,1995-10-15,Sudah Menikah,Seksi,`;

  const parsed = parseJamaahCsv(csv);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.validRecords.length, 2);

  assert.equal(parsed.validRecords[0].nij, 'KLP-101');
  assert.equal(parsed.validRecords[0].nama_lengkap, 'Ahmad Zaki');
  assert.equal(parsed.validRecords[0].jenis_kelamin, 'Laki-laki');
  assert.deepEqual(parsed.validRecords[0].dapukan_internal, [
    'Kyai',
    'Mubaligh',
  ]);
  assert.deepEqual(parsed.validRecords[0].dapukan_eksternal, ['Senkom']);

  assert.equal(parsed.validRecords[1].nij, 'KLP-102');
  assert.equal(parsed.validRecords[1].jenis_kelamin, 'Perempuan');
  assert.deepEqual(parsed.validRecords[1].dapukan_internal, ['Seksi']);
  assert.deepEqual(parsed.validRecords[1].dapukan_eksternal, []);
});

test('generateJamaahTemplateCsv produces header and sample rows', () => {
  const template = generateJamaahTemplateCsv();
  assert.ok(template.includes('NIJ,Nama Lengkap,Jenis Kelamin,No. KK'));
  assert.ok(template.includes('H. Samsul Hadi'));
  assert.ok(template.includes('Hj. Siti Rohmah'));
});

test('generateAllJamaahCsv exports master data properly with Desa and Kelompok columns', () => {
  const sample: JamaahRecord[] = [
    {
      id: 'jm-1',
      nij: 'KLP-001',
      nama_lengkap: 'H. Ahmad Fauzi',
      jenis_kelamin: 'Laki-laki',
      no_kk: '3578011205850001',
      tanggal_lahir: '1985-07-30',
      status_pernikahan: 'Sudah Menikah',
      status_jenjang: 'Dewasa',
      is_manual_jenjang: false,
      dapukan_internal: ['Kyai'],
      dapukan_eksternal: ['Senkom'],
      daerah_id: 'daerah-01',
      desa_id: 'desa-01',
      kelompok_id: 'klp-01',
      kelompok_kode: 'KLP-MLT-01',
      created_at: '',
      updated_at: '',
    },
  ];

  const csv = generateAllJamaahCsv(sample);
  assert.ok(csv.includes('Jenis Kelamin'));
  assert.ok(csv.includes('Desa'));
  assert.ok(csv.includes('Kelompok'));
  assert.ok(csv.includes('H. Ahmad Fauzi'));
  assert.ok(csv.includes('Laki-laki'));
});

test('computeAttendanceReport supports multi-tier scopes and gender filtering', () => {
  const jamaah: JamaahRecord[] = [
    {
      id: 'j1',
      nij: 'MLT1-01',
      nama_lengkap: 'Ahmad',
      jenis_kelamin: 'Laki-laki',
      no_kk: 'KK1',
      tanggal_lahir: '1985-01-01',
      status_pernikahan: 'Sudah Menikah',
      status_jenjang: 'Dewasa',
      is_manual_jenjang: false,
      dapukan_internal: ['Kyai'],
      dapukan_eksternal: ['Senkom'],
      daerah_id: 'daerah-01',
      desa_id: 'desa-01',
      kelompok_id: 'klp-01',
      kelompok_kode: 'K1',
      created_at: '',
      updated_at: '',
    },
    {
      id: 'j2',
      nij: 'MLT2-02',
      nama_lengkap: 'Fatimah',
      jenis_kelamin: 'Perempuan',
      no_kk: 'KK2',
      tanggal_lahir: '1986-01-01',
      status_pernikahan: 'Sudah Menikah',
      status_jenjang: 'Dewasa',
      is_manual_jenjang: false,
      dapukan_internal: [],
      dapukan_eksternal: [],
      daerah_id: 'daerah-01',
      desa_id: 'desa-01',
      kelompok_id: 'klp-02',
      kelompok_kode: 'K2',
      created_at: '',
      updated_at: '',
    },
    {
      id: 'j3',
      nij: 'MWR1-01',
      nama_lengkap: 'Joko',
      jenis_kelamin: 'Laki-laki',
      no_kk: 'KK3',
      tanggal_lahir: '1984-01-01',
      status_pernikahan: 'Sudah Menikah',
      status_jenjang: 'Dewasa',
      is_manual_jenjang: false,
      dapukan_internal: ['Mubaligh'],
      dapukan_eksternal: [],
      daerah_id: 'daerah-01',
      desa_id: 'desa-02',
      kelompok_id: 'klp-03',
      kelompok_kode: 'K3',
      created_at: '',
      updated_at: '',
    },
  ];

  const sessions: AttendanceSession[] = [
    {
      id: 's1',
      tanggal: '2026-12-01',
      kategori: 'Dewasa',
      tingkat_sambung: 'Kelompok',
      target_jamaah_ids: ['j1'],
      present_jamaah_ids: ['j1'],
      daerah_id: 'daerah-01',
      desa_id: 'desa-01',
      kelompok_id: 'klp-01',
      kelompok_kode: 'K1',
      created_at: '',
      updated_at: '',
    },
    {
      id: 's2',
      tanggal: '2026-12-08',
      kategori: 'Dewasa',
      tingkat_sambung: 'Desa',
      target_jamaah_ids: ['j1', 'j2'],
      present_jamaah_ids: ['j1'],
      daerah_id: 'daerah-01',
      desa_id: 'desa-01',
      kelompok_id: undefined,
      kelompok_kode: 'DS-MLT',
      created_at: '',
      updated_at: '',
    },
    {
      id: 's3',
      tanggal: '2026-12-15',
      kategori: 'Dewasa',
      tingkat_sambung: 'Daerah',
      target_jamaah_ids: ['j1', 'j2', 'j3'],
      present_jamaah_ids: ['j1', 'j3'],
      daerah_id: 'daerah-01',
      desa_id: undefined,
      kelompok_id: undefined,
      kelompok_kode: 'DRH-SBY',
      created_at: '',
      updated_at: '',
    },
  ];

  const maleReport = computeAttendanceReport(
    jamaah,
    sessions,
    {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      jenjang: 'Semua',
      tingkatSambung: 'Semua',
      gender: 'Laki-laki',
      desaId: 'desa-01',
    },
    REF_DATE
  );

  assert.equal(maleReport.length, 1);
  assert.equal(maleReport[0].nama_lengkap, 'Ahmad');
  assert.equal(maleReport[0].total_pertemuan, 3);
  assert.equal(maleReport[0].jumlah_hadir, 3);
  assert.equal(maleReport[0].persentase, 100);

  const allDaerahReport = computeAttendanceReport(
    jamaah,
    sessions,
    {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      jenjang: 'Semua',
      tingkatSambung: 'Semua',
    },
    REF_DATE
  );

  const desaEntities: DesaEntity[] = [
    {
      id: 'desa-01',
      daerah_id: 'daerah-01',
      kode: 'DS-MLT',
      nama: 'Desa Melati',
      created_at: '',
      updated_at: '',
    },
    {
      id: 'desa-02',
      daerah_id: 'daerah-01',
      kode: 'DS-MWR',
      nama: 'Desa Mawar',
      created_at: '',
      updated_at: '',
    },
  ];

  const klpEntities: KelompokEntity[] = [
    {
      id: 'klp-01',
      daerah_id: 'daerah-01',
      desa_id: 'desa-01',
      kode: 'K1',
      nama: 'Melati Utara',
      created_at: '',
      updated_at: '',
    },
    {
      id: 'klp-02',
      daerah_id: 'daerah-01',
      desa_id: 'desa-01',
      kode: 'K2',
      nama: 'Melati Selatan',
      created_at: '',
      updated_at: '',
    },
    {
      id: 'klp-03',
      daerah_id: 'daerah-01',
      desa_id: 'desa-02',
      kode: 'K3',
      nama: 'Mawar Timur',
      created_at: '',
      updated_at: '',
    },
  ];

  const klpComparisons = computeKelompokComparisons(
    jamaah,
    klpEntities,
    desaEntities,
    REF_DATE
  );
  assert.equal(klpComparisons[0].stats.total_jiwa, 1);
  assert.equal(klpComparisons[0].dapukan_internal_count, 1);

  const desaComparisons = computeDesaComparisons(
    jamaah,
    desaEntities,
    klpEntities,
    REF_DATE
  );
  assert.equal(desaComparisons[0].sub_count, 2);
  assert.equal(desaComparisons[0].stats.total_jiwa, 2);
  assert.equal(desaComparisons[1].stats.total_jiwa, 1);

  const desaAttendance = computeGroupAttendanceSummaries(
    allDaerahReport,
    desaEntities,
    'desa'
  );
  // Desa Melati: j1 (3/3) + j2 (0/2) => 3/5 = 60%
  assert.equal(desaAttendance[0].total_hadir, 3);
  assert.equal(desaAttendance[0].total_slot, 5);
  assert.equal(desaAttendance[0].persentase_rata_rata, 60);
  // Desa Mawar: j3 (1/1) => 100%
  assert.equal(desaAttendance[1].persentase_rata_rata, 100);
});

test('computeAttendanceAnalytics produces valid metrics across roles', () => {
  const daerahAnalytics = computeAttendanceAnalytics(SEED_JAMAAH, SEED_SESSIONS, {
    activeRole: 'daerah',
    desaList: SEED_DESA,
    kelompokList: SEED_KELOMPOK,
    referenceDate: REF_DATE,
  });

  assert.equal(daerahAnalytics.totalSessions, SEED_SESSIONS.length);
  assert.ok(daerahAnalytics.overallRate > 0);
  assert.equal(daerahAnalytics.byGender.length, 2);
  assert.equal(daerahAnalytics.byTingkatSambung.length, 3);
  assert.equal(daerahAnalytics.groupRates.length, SEED_DESA.length);

  const melatiUtaraMembers = SEED_JAMAAH.filter((j) => j.kelompok_id === '00000000-0000-4000-a000-000000000101');
  const klpAnalytics = computeAttendanceAnalytics(melatiUtaraMembers, SEED_SESSIONS, {
    activeRole: 'kelompok',
    desaList: SEED_DESA,
    kelompokList: SEED_KELOMPOK,
    referenceDate: REF_DATE,
  });

  assert.ok(klpAnalytics.totalSessions >= 3);
  assert.equal(klpAnalytics.groupRates.length, 0);
  assert.ok(klpAnalytics.topJenjang !== null);
});

test('buildAccountCredentials and authenticateRole enforce unique username and password per entity', () => {
  // Simulate 1 Daerah, 5 Desa, 18 Kelompok
  const fiveDesa: DesaEntity[] = Array.from({ length: 5 }, (_, i) => ({
    id: `desa-${i + 1}`,
    daerah_id: 'daerah-01',
    kode: `DS-0${i + 1}`,
    nama: `Desa ${i + 1}`,
    created_at: '',
    updated_at: '',
  }));
  const eighteenKlp: KelompokEntity[] = Array.from({ length: 18 }, (_, i) => ({
    id: `klp-${i + 1}`,
    daerah_id: 'daerah-01',
    desa_id: `desa-${(i % 5) + 1}`,
    kode: `KLP-${String(i + 1).padStart(2, '0')}`,
    nama: `Kelompok ${i + 1}`,
    created_at: '',
    updated_at: '',
  }));

  const accounts = buildAccountCredentials({
    daerahList: SEED_DAERAH,
    desaList: fiveDesa,
    kelompokList: eighteenKlp,
  });

  const klpAccounts = accounts.filter((a) => a.role === 'kelompok');
  const desaAccounts = accounts.filter((a) => a.role === 'desa');
  const daerahAccounts = accounts.filter((a) => a.role === 'daerah');

  assert.equal(klpAccounts.length, 18);
  assert.equal(desaAccounts.length, 5);
  assert.equal(daerahAccounts.length, 1);

  // Every username and every password across all 24 accounts must be unique
  assert.equal(new Set(accounts.map((a) => a.username)).size, 24);
  assert.equal(new Set(accounts.map((a) => a.password)).size, 24);

  // Valid login for Kelompok #2
  const klp2 = klpAccounts[1];
  const klpOk = authenticateRole({
    role: 'kelompok',
    username: klp2.username,
    password: klp2.password,
    accounts,
    daerahList: SEED_DAERAH,
    desaList: fiveDesa,
    kelompokList: eighteenKlp,
  });
  assert.equal(klpOk.ok, true);
  if (klpOk.ok) {
    assert.equal(klpOk.session.role, 'kelompok');
    assert.equal(klpOk.session.assignedKelompokId, klp2.entityId);
  }

  // Kelompok #1's password must NOT work for Kelompok #2
  const klp1 = klpAccounts[0];
  const klpCrossPass = authenticateRole({
    role: 'kelompok',
    username: klp2.username,
    password: klp1.password,
    accounts,
    daerahList: SEED_DAERAH,
    desaList: fiveDesa,
    kelompokList: eighteenKlp,
  });
  assert.equal(klpCrossPass.ok, false);

  // Cross-role login must fail
  const desaAcc = desaAccounts[0];
  const crossRoleFail = authenticateRole({
    role: 'kelompok',
    username: desaAcc.username,
    password: desaAcc.password,
    accounts,
    daerahList: SEED_DAERAH,
    desaList: fiveDesa,
    kelompokList: eighteenKlp,
  });
  assert.equal(crossRoleFail.ok, false);

  // Valid login for Desa #3 and Daerah
  const desa3 = desaAccounts[2];
  const desaOk = authenticateRole({
    role: 'desa',
    username: desa3.username,
    password: desa3.password,
    accounts,
    daerahList: SEED_DAERAH,
    desaList: fiveDesa,
    kelompokList: eighteenKlp,
  });
  assert.equal(desaOk.ok, true);
  if (desaOk.ok) {
    assert.equal(desaOk.session.role, 'desa');
    assert.equal(desaOk.session.assignedDesaId, desa3.entityId);
  }

  const drhOk = authenticateRole({
    role: 'daerah',
    username: daerahAccounts[0].username,
    password: daerahAccounts[0].password,
    accounts,
    daerahList: SEED_DAERAH,
    desaList: fiveDesa,
    kelompokList: eighteenKlp,
  });
  assert.equal(drhOk.ok, true);
});

test('filterPengajianParticipants filters visible list by Gender and Wilayah cleanly', () => {
  const dewasaSeed = SEED_JAMAAH.filter((j) => j.status_jenjang === 'Dewasa');
  const allKelompok = filterPengajianParticipants(dewasaSeed, {
    activeRole: 'kelompok',
    filterGender: 'Semua',
  });
  assert.equal(allKelompok.length, dewasaSeed.length);

  const maleOnly = filterPengajianParticipants(dewasaSeed, {
    activeRole: 'kelompok',
    filterGender: 'Laki-laki',
  });
  const femaleOnly = filterPengajianParticipants(dewasaSeed, {
    activeRole: 'kelompok',
    filterGender: 'Perempuan',
  });
  assert.ok(maleOnly.every((j) => j.jenis_kelamin === 'Laki-laki'));
  assert.ok(femaleOnly.every((j) => j.jenis_kelamin === 'Perempuan'));
  assert.equal(maleOnly.length + femaleOnly.length, dewasaSeed.length);

  const desaMelatiFemale = filterPengajianParticipants(dewasaSeed, {
    activeRole: 'daerah',
    filterDesaId: '00000000-0000-4000-a000-000000000011',
    filterGender: 'Perempuan',
  });
  assert.ok(
    desaMelatiFemale.every(
      (j) => j.desa_id === '00000000-0000-4000-a000-000000000011' && j.jenis_kelamin === 'Perempuan'
    )
  );
  assert.ok(desaMelatiFemale.length > 0);
});

test('SEED_DAERAH and SEED_SESSIONS use Daerah Surabaya Utara naming', () => {
  assert.equal(SEED_DAERAH[0].nama, 'Daerah Surabaya Utara');
  const serialized = JSON.stringify({ SEED_DAERAH, SEED_SESSIONS });
  assert.equal(serialized.includes('Daerah Surabaya Timur'), false);
});


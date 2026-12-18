import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AttendanceAnalytics,
  AttendanceReportRow,
  AttendanceSession,
  DesaEntity,
  Gender,
  GroupAttendanceSummary,
  KelompokEntity,
  PengajianCategory,
  RoleLevel,
  TingkatSambung,
} from '../types/jamaah';
import {
  formatTanggalIndonesia,
  getSessionAttendanceStatus,
} from './jamaahLogic';

export interface ExportAttendancePdfParams {
  pageHeading: string;
  scopeTitle: string;
  activeRole: RoleLevel;
  startDate: string;
  endDate: string;
  jenjang: 'Semua' | PengajianCategory;
  gender: 'Semua' | Gender;
  tingkatSambung: 'Semua' | TingkatSambung;
  desaFilterLabel?: string;
  kelompokFilterLabel?: string;
  matchingSessionCount: number;
  averagePct: number;
  reportAnalytics: AttendanceAnalytics;
  desaSummaries: GroupAttendanceSummary[];
  kelompokSummaries: GroupAttendanceSummary[];
  reportRows: AttendanceReportRow[];
  filteredSessions?: AttendanceSession[];
  desaMap: Map<string, DesaEntity>;
  kelompokMap: Map<string, KelompokEntity>;
}

interface JsPdfWithAutoTable extends jsPDF {
  lastAutoTable?: {
    finalY?: number;
  };
}

export function exportAttendancePdf(params: ExportAttendancePdfParams): string {
  const {
    pageHeading,
    scopeTitle,
    activeRole,
    startDate,
    endDate,
    jenjang,
    gender,
    tingkatSambung,
    desaFilterLabel,
    kelompokFilterLabel,
    matchingSessionCount,
    averagePct,
    reportAnalytics,
    desaSummaries,
    kelompokSummaries,
    reportRows,
    filteredSessions = [],
    desaMap,
    kelompokMap,
  } = params;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  }) as JsPdfWithAutoTable;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;

  // Header band
  doc.setFillColor(20, 83, 61);
  doc.rect(0, 0, pageWidth, 27, 'F');

  doc.setTextColor(216, 238, 226);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('SATUDATA SURABAYA UTARA · LAPORAN & ANALISIS KEHADIRAN', marginX, 9);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(pageHeading, marginX, 16.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(scopeTitle, marginX, 22.5);

  // Filter & summary card
  let cursorY = 33;
  doc.setFillColor(246, 248, 247);
  doc.setDrawColor(220, 229, 224);
  doc.roundedRect(marginX, cursorY, contentWidth, 30, 2, 2, 'FD');

  const periodeText = `${formatTanggalIndonesia(startDate)} s/d ${formatTanggalIndonesia(
    endDate
  )}`;
  const genderLaki = reportAnalytics.byGender.find(
    (g) => g.gender === 'Laki-laki'
  );
  const genderPerempuan = reportAnalytics.byGender.find(
    (g) => g.gender === 'Perempuan'
  );

  doc.setTextColor(17, 34, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`Periode: ${periodeText}`, marginX + 4, cursorY + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(82, 102, 94);

  const filterParts = [
    `Jenjang: ${jenjang}`,
    `Gender: ${gender}`,
    `Tingkat: ${tingkatSambung}`,
  ];
  if (activeRole === 'daerah' && desaFilterLabel) {
    filterParts.push(`Desa: ${desaFilterLabel}`);
  }
  if (activeRole !== 'kelompok' && kelompokFilterLabel) {
    filterParts.push(`Kelompok: ${kelompokFilterLabel}`);
  }
  doc.text(filterParts.join('  ·  '), marginX + 4, cursorY + 12.2, {
    maxWidth: contentWidth - 8,
  });

  doc.setTextColor(15, 61, 46);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.3);
  const summaryParts = [
    `Pertemuan: ${matchingSessionCount} sesi`,
    `Rata-rata Hadir: ${averagePct}% (${reportAnalytics.totalHadirSlots}/${reportAnalytics.totalTargetSlots})`,
    `Peserta: ${reportRows.length} jama'ah`,
    `L: ${genderLaki?.persentase ?? 0}% | P: ${genderPerempuan?.persentase ?? 0}%`,
  ];
  doc.text(summaryParts.join('   |   '), marginX + 4, cursorY + 18.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(82, 102, 94);
  doc.text(
    `Ketidakhadiran -> Sakit: ${reportAnalytics.totalSakitSlots} · Ijin: ${reportAnalytics.totalIjinSlots} · Alfa: ${reportAnalytics.totalAlfaSlots}   |   Keaktifan -> Aktif >=80%: ${reportAnalytics.activityTiers.aktifRutin} · Cukup 50-79%: ${reportAnalytics.activityTiers.cukupAktif} · Perlu Pembinaan <50%: ${reportAnalytics.activityTiers.perluPembinaan}`,
    marginX + 4,
    cursorY + 24.5,
    { maxWidth: contentWidth - 8 }
  );

  cursorY += 36;

  // Analysis Table A: Per Tingkat Sambung (Kelompok / Desa / Daerah)
  if (reportAnalytics.byTingkatSambung.some((s) => s.total > 0)) {
    doc.setTextColor(17, 34, 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Analisis Kehadiran per Tingkat Sambung', marginX, cursorY);

    autoTable(doc, {
      startY: cursorY + 2.5,
      margin: { left: marginX, right: marginX, bottom: 16 },
      head: [['Tingkat Sambung', 'Jumlah Sesi', 'Hadir / Target Slot', 'Persentase']],
      body: reportAnalytics.byTingkatSambung.map((s) => [
        `Sambung ${s.tingkat}`,
        String(s.sessionCount),
        s.total > 0 ? `${s.hadir} / ${s.total}` : '-',
        s.total > 0 ? `${s.persentase}%` : 'Belum ada sesi',
      ]),
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 2,
        textColor: [17, 34, 27],
        lineColor: [220, 229, 224],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [240, 245, 242],
        textColor: [15, 61, 46],
        fontStyle: 'bold',
      },
      columnStyles: {
        1: { halign: 'right' },
        2: { halign: 'right' },
        3: { halign: 'right', fontStyle: 'bold' },
      },
    });

    cursorY = (doc.lastAutoTable?.finalY ?? cursorY) + 7;
  }

  // Analysis Table B: Per Jenjang Pengajian
  const activeJenjang = reportAnalytics.byJenjang.filter((j) => j.total > 0);
  if (activeJenjang.length > 0) {
    if (cursorY > pageHeight - 40) {
      doc.addPage();
      cursorY = 16;
    }

    doc.setTextColor(17, 34, 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Analisis Kehadiran per Jenjang Pengajian', marginX, cursorY);

    autoTable(doc, {
      startY: cursorY + 2.5,
      margin: { left: marginX, right: marginX, bottom: 16 },
      head: [['Jenjang Pengajian', 'Jumlah Sesi', 'Hadir / Target Slot', 'Persentase']],
      body: activeJenjang.map((j) => [
        j.jenjang,
        String(j.sessionCount),
        `${j.hadir} / ${j.total}`,
        `${j.persentase}%`,
      ]),
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 2,
        textColor: [17, 34, 27],
        lineColor: [220, 229, 224],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [240, 245, 242],
        textColor: [15, 61, 46],
        fontStyle: 'bold',
      },
      columnStyles: {
        1: { halign: 'right' },
        2: { halign: 'right' },
        3: { halign: 'right', fontStyle: 'bold' },
      },
    });

    cursorY = (doc.lastAutoTable?.finalY ?? cursorY) + 7;
  }

  // Table 1: Desa comparison (Daerah role only)
  if (activeRole === 'daerah' && desaSummaries.length > 0) {
    if (cursorY > pageHeight - 40) {
      doc.addPage();
      cursorY = 16;
    }

    doc.setTextColor(17, 34, 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Perbandingan Keaktifan antar Desa', marginX, cursorY);

    autoTable(doc, {
      startY: cursorY + 2.5,
      margin: { left: marginX, right: marginX, bottom: 16 },
      head: [['Desa', 'Kode', 'Peserta Wajib', 'Hadir / Slot', 'Rata-rata (%)']],
      body: desaSummaries.map((item) => [
        item.nama,
        item.kode,
        String(item.total_jamaah),
        `${item.total_hadir} / ${item.total_slot}`,
        `${item.persentase_rata_rata}%`,
      ]),
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 2.2,
        textColor: [17, 34, 27],
        lineColor: [220, 229, 224],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [240, 245, 242],
        textColor: [15, 61, 46],
        fontStyle: 'bold',
      },
      columnStyles: {
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right', fontStyle: 'bold' },
      },
    });

    cursorY = (doc.lastAutoTable?.finalY ?? cursorY) + 7;
  }

  // Table 2: Kelompok comparison (Desa & Daerah roles)
  if (activeRole !== 'kelompok' && kelompokSummaries.length > 0) {
    if (cursorY > pageHeight - 40) {
      doc.addPage();
      cursorY = 16;
    }

    doc.setTextColor(17, 34, 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Rekap Persentase Kehadiran per Kelompok', marginX, cursorY);

    const klpHead =
      activeRole === 'daerah'
        ? [['Kelompok', 'Desa', 'Peserta', 'Hadir / Slot', 'Rata-rata (%)']]
        : [['Kelompok', 'Kode', 'Peserta', 'Hadir / Slot', 'Rata-rata (%)']];

    const klpBody = kelompokSummaries.map((row) =>
      activeRole === 'daerah'
        ? [
            `${row.nama} (${row.kode})`,
            row.parent_nama || '-',
            String(row.total_jamaah),
            `${row.total_hadir} / ${row.total_slot}`,
            `${row.persentase_rata_rata}%`,
          ]
        : [
            row.nama,
            row.kode,
            String(row.total_jamaah),
            `${row.total_hadir} / ${row.total_slot}`,
            `${row.persentase_rata_rata}%`,
          ]
    );

    autoTable(doc, {
      startY: cursorY + 2.5,
      margin: { left: marginX, right: marginX, bottom: 16 },
      head: klpHead,
      body: klpBody,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 2.2,
        textColor: [17, 34, 27],
        lineColor: [220, 229, 224],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [240, 245, 242],
        textColor: [15, 61, 46],
        fontStyle: 'bold',
      },
      columnStyles: {
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right', fontStyle: 'bold' },
      },
    });

    cursorY = (doc.lastAutoTable?.finalY ?? cursorY) + 7;
  }

  // Table 3: Recorded Pengajian Sessions (Kelompok / Desa / Daerah)
  if (filteredSessions.length > 0) {
    if (cursorY > pageHeight - 40) {
      doc.addPage();
      cursorY = 16;
    }

    doc.setTextColor(17, 34, 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Daftar Sesi Pengajian Tercatat', marginX, cursorY);

    const sessionBody = filteredSessions.map((sess) => {
      const klpObj = sess.kelompok_id
        ? kelompokMap.get(sess.kelompok_id)
        : undefined;
      const desaObj = sess.desa_id
        ? desaMap.get(sess.desa_id)
        : klpObj?.desa_id
        ? desaMap.get(klpObj.desa_id)
        : undefined;
      const wilayahLabel =
        sess.tingkat_sambung === 'Kelompok'
          ? `${klpObj?.nama || sess.kelompok_kode}${
              desaObj ? ` (${desaObj.nama})` : ''
            }`
          : sess.tingkat_sambung === 'Desa'
          ? desaObj?.nama || sess.kelompok_kode
          : 'Daerah';

      let hadir = 0;
      let sakit = 0;
      let ijin = 0;
      let alfa = 0;
      for (const jid of sess.target_jamaah_ids) {
        const st = getSessionAttendanceStatus(sess, jid);
        if (st === 'Hadir') hadir++;
        else if (st === 'Sakit') sakit++;
        else if (st === 'Ijin') ijin++;
        else alfa++;
      }
      const total = sess.target_jamaah_ids.length;
      const pct = total > 0 ? Math.round((hadir / total) * 100) : 0;

      return [
        formatTanggalIndonesia(sess.tanggal),
        sess.kategori,
        sess.tingkat_sambung,
        wilayahLabel,
        String(hadir),
        String(sakit),
        String(ijin),
        String(alfa),
        `${pct}%`,
      ];
    });

    autoTable(doc, {
      startY: cursorY + 2.5,
      margin: { left: marginX, right: marginX, bottom: 16 },
      head: [
        [
          'Tanggal',
          'Kategori',
          'Sambung',
          'Wilayah',
          'Hadir',
          'Sakit',
          'Ijin',
          'Alfa',
          '%',
        ],
      ],
      body: sessionBody,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 7.4,
        cellPadding: 1.9,
        textColor: [17, 34, 27],
        lineColor: [220, 229, 224],
        lineWidth: 0.15,
      },
      headStyles: {
        fillColor: [240, 245, 242],
        textColor: [15, 61, 46],
        fontStyle: 'bold',
      },
      columnStyles: {
        4: { halign: 'right' },
        5: { halign: 'right' },
        6: { halign: 'right' },
        7: { halign: 'right' },
        8: { halign: 'right', fontStyle: 'bold' },
      },
    });

    cursorY = (doc.lastAutoTable?.finalY ?? cursorY) + 7;
  }

  // Table 4: Detailed Jama'ah table
  if (cursorY > pageHeight - 40) {
    doc.addPage();
    cursorY = 16;
  }

  doc.setTextColor(17, 34, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text("Rincian Kehadiran per Jama'ah", marginX, cursorY);

  const includeRegionCol = activeRole !== 'kelompok';
  const detailHead = includeRegionCol
    ? [
        [
          'No',
          "Nama Jama'ah",
          'NIJ',
          activeRole === 'daerah' ? 'Desa / Kelompok' : 'Kelompok',
          'Gender',
          'Status',
          'Sesi',
          'Hadir',
          'Sakit',
          'Ijin',
          'Alfa',
          '%',
        ],
      ]
    : [
        [
          'No',
          "Nama Jama'ah",
          'NIJ',
          'Gender',
          'Status',
          'Sesi',
          'Hadir',
          'Sakit',
          'Ijin',
          'Alfa',
          '%',
        ],
      ];

  const detailBody =
    reportRows.length === 0
      ? [
          [
            {
              content: 'Belum ada data peserta untuk filter yang dipilih.',
              colSpan: includeRegionCol ? 12 : 11,
              styles: {
                halign: 'center' as const,
                textColor: [107, 126, 118] as [number, number, number],
              },
            },
          ],
        ]
      : reportRows.map((row, idx) => {
          const klpName =
            kelompokMap.get(row.kelompok_id)?.nama || row.kelompok_kode || '-';
          const desaName = desaMap.get(row.desa_id)?.nama || '-';
          const regionText =
            activeRole === 'daerah' ? `${desaName} / ${klpName}` : klpName;

          if (includeRegionCol) {
            return [
              String(idx + 1),
              row.nama_lengkap,
              row.nij,
              regionText,
              row.jenis_kelamin,
              row.status_jenjang,
              String(row.total_pertemuan),
              String(row.jumlah_hadir),
              String(row.jumlah_sakit),
              String(row.jumlah_ijin),
              String(row.jumlah_alfa),
              `${row.persentase}%`,
            ];
          }
          return [
            String(idx + 1),
            row.nama_lengkap,
            row.nij,
            row.jenis_kelamin,
            row.status_jenjang,
            String(row.total_pertemuan),
            String(row.jumlah_hadir),
            String(row.jumlah_sakit),
            String(row.jumlah_ijin),
            String(row.jumlah_alfa),
            `${row.persentase}%`,
          ];
        });

  const numericStartCol = includeRegionCol ? 6 : 5;
  autoTable(doc, {
    startY: cursorY + 2.5,
    margin: { left: marginX, right: marginX, bottom: 16 },
    head: detailHead,
    body: detailBody,
    theme: 'striped',
    styles: {
      font: 'helvetica',
      fontSize: 7.2,
      cellPadding: 1.8,
      textColor: [17, 34, 27],
      lineColor: [225, 233, 229],
      lineWidth: 0.15,
    },
    headStyles: {
      fillColor: [20, 83, 61],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 249],
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 7 },
      [numericStartCol]: { halign: 'right', cellWidth: 9 },
      [numericStartCol + 1]: { halign: 'right', cellWidth: 10 },
      [numericStartCol + 2]: { halign: 'right', cellWidth: 9 },
      [numericStartCol + 3]: { halign: 'right', cellWidth: 8 },
      [numericStartCol + 4]: { halign: 'right', cellWidth: 8 },
      [numericStartCol + 5]: {
        halign: 'right',
        cellWidth: 11,
        fontStyle: 'bold',
      },
    },
  });

  // Footer with page numbers across all pages
  const totalPages = doc.getNumberOfPages();
  const printedStamp = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(220, 229, 224);
    doc.line(marginX, pageHeight - 11, pageWidth - marginX, pageHeight - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 126, 118);
    doc.text(
      `SatuData Surabaya Utara · ${scopeTitle} · Dicetak ${printedStamp}`,
      marginX,
      pageHeight - 7
    );
    doc.text(
      `Halaman ${i} dari ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 7,
      { align: 'right' }
    );
  }

  const filename = `laporan-kehadiran-${activeRole}-${startDate || 'awal'}-sd-${
    endDate || 'akhir'
  }.pdf`;
  doc.save(filename);
  return filename;
}

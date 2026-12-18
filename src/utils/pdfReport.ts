import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AttendanceAnalytics,
  AttendanceReportRow,
  DesaEntity,
  Gender,
  GroupAttendanceSummary,
  KelompokEntity,
  PengajianCategory,
  RoleLevel,
  TingkatSambung,
} from '../types/jamaah';
import { formatTanggalIndonesia } from './jamaahLogic';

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
  doc.text('SATUDATA SURABAYA UTARA · REKAPITULASI KEHADIRAN', marginX, 9);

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
  doc.roundedRect(marginX, cursorY, contentWidth, 24, 2, 2, 'FD');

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
  doc.text(filterParts.join('  ·  '), marginX + 4, cursorY + 12.5, {
    maxWidth: contentWidth - 8,
  });

  doc.setTextColor(15, 61, 46);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  const summaryParts = [
    `Pertemuan: ${matchingSessionCount} sesi`,
    `Rata-rata Hadir: ${averagePct}%`,
    `Peserta: ${reportRows.length} jama'ah`,
    `Laki-laki: ${genderLaki?.persentase ?? 0}%`,
    `Perempuan: ${genderPerempuan?.persentase ?? 0}%`,
  ];
  doc.text(summaryParts.join('   |   '), marginX + 4, cursorY + 19);

  cursorY += 30;

  // Table 1: Desa comparison (Daerah role only)
  if (activeRole === 'daerah' && desaSummaries.length > 0) {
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

  // Table 3: Detailed Jama'ah table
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
          'Absen',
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
          'Absen',
          '%',
        ],
      ];

  const detailBody =
    reportRows.length === 0
      ? [
          [
            {
              content: 'Belum ada data peserta untuk filter yang dipilih.',
              colSpan: includeRegionCol ? 10 : 9,
              styles: { halign: 'center' as const, textColor: [107, 126, 118] as [number, number, number] },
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
              String(row.tidak_hadir),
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
            String(row.tidak_hadir),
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
      fontSize: 7.5,
      cellPadding: 2,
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
      0: { halign: 'center', cellWidth: 8 },
      [numericStartCol]: { halign: 'right', cellWidth: 10 },
      [numericStartCol + 1]: { halign: 'right', cellWidth: 11 },
      [numericStartCol + 2]: { halign: 'right', cellWidth: 11 },
      [numericStartCol + 3]: {
        halign: 'right',
        cellWidth: 12,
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

import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  FileBarChart2,
  FileDown,
  Printer,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AttendanceAnalytics, RoleLevel } from '../types/jamaah';
import { formatTanggalIndonesia } from '../utils/jamaahLogic';

interface AttendanceAnalyticsSectionProps {
  analytics: AttendanceAnalytics;
  activeRole: RoleLevel;
  title?: string;
  subtitle?: string;
  onActionPengajian?: () => void;
  onPrintReport?: () => void;
  onExportPdf?: () => void;
  onOpenLaporan?: () => void;
}

function getStatusLabel(pct: number, totalSlots: number): {
  label: string;
  textClass: string;
  barClass: string;
} {
  if (totalSlots === 0) {
    return {
      label: 'Belum Ada Sesi',
      textClass: 'text-[#6B7E76]',
      barClass: 'bg-[#CBD8D1]',
    };
  }
  if (pct >= 80) {
    return {
      label: 'Sangat Baik',
      textClass: 'text-[#14533D]',
      barClass: 'bg-[#14533D]',
    };
  }
  if (pct >= 60) {
    return {
      label: 'Cukup Baik',
      textClass: 'text-[#D97706]',
      barClass: 'bg-[#D97706]',
    };
  }
  return {
    label: 'Perlu Pembinaan',
    textClass: 'text-red-700',
    barClass: 'bg-red-600',
  };
}

export const AttendanceAnalyticsSection: React.FC<
  AttendanceAnalyticsSectionProps
> = ({
  analytics,
  activeRole,
  title = 'Analisis Kehadiran Pengajian',
  subtitle = 'Grafik tren sesi, capaian per jenjang, tingkat sambung, partisipasi gender, dan sebaran keaktifan',
  onActionPengajian,
  onPrintReport,
  onExportPdf,
  onOpenLaporan,
}) => {
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(
    null
  );

  const activePoint = useMemo(() => {
    if (analytics.trendPoints.length === 0) return null;
    if (
      selectedPointIndex !== null &&
      analytics.trendPoints[selectedPointIndex]
    ) {
      return analytics.trendPoints[selectedPointIndex];
    }
    return analytics.trendPoints[analytics.trendPoints.length - 1];
  }, [analytics.trendPoints, selectedPointIndex]);

  const statusMeta = getStatusLabel(
    analytics.overallRate,
    analytics.totalTargetSlots
  );

  const totalEvaluatedParticipants =
    analytics.activityTiers.aktifRutin +
    analytics.activityTiers.cukupAktif +
    analytics.activityTiers.perluPembinaan;

  // SVG chart coordinate math
  const chartWidth = 640;
  const chartHeight = 200;
  const padLeft = 38;
  const padRight = 22;
  const padTop = 18;
  const padBottom = 34;
  const plotWidth = chartWidth - padLeft - padRight;
  const plotHeight = chartHeight - padTop - padBottom;

  const pointsWithCoords = useMemo(() => {
    const pts = analytics.trendPoints;
    if (pts.length === 0) return [];
    return pts.map((pt, idx) => {
      const x =
        pts.length === 1
          ? padLeft + plotWidth / 2
          : padLeft + (idx / (pts.length - 1)) * plotWidth;
      const y = padTop + plotHeight - (pt.persentase / 100) * plotHeight;
      return { ...pt, x, y, idx };
    });
  }, [analytics.trendPoints, padLeft, padTop, plotHeight, plotWidth]);

  const polylinePoints = pointsWithCoords
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    pointsWithCoords.length >= 2
      ? `M ${pointsWithCoords[0].x.toFixed(1)},${(
          padTop + plotHeight
        ).toFixed(1)} ` +
        pointsWithCoords
          .map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' ') +
        ` L ${pointsWithCoords[pointsWithCoords.length - 1].x.toFixed(1)},${(
          padTop + plotHeight
        ).toFixed(1)} Z`
      : '';

  const target75Y = padTop + plotHeight - 0.75 * plotHeight;

  return (
    <section
      aria-label="Analisis Kehadiran Pengajian"
      className="bg-white border border-[#DCE5E0] rounded-xl p-5 sm:p-6 space-y-6 print-container"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EBF0ED]">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#E8F5EE] text-[#14533D] flex items-center justify-center shrink-0 mt-0.5">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-[#11221B]">
              {title}
            </h2>
            <p className="text-xs text-[#52665E] mt-0.5">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums shrink-0">
          {(onPrintReport || onExportPdf || onOpenLaporan) && (
            <div className="flex flex-wrap items-center gap-2 font-sans no-print">
              {onOpenLaporan && (
                <button
                  type="button"
                  onClick={onOpenLaporan}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#DCE5E0] bg-white hover:bg-[#F6F8F7] text-xs font-medium text-[#11221B] cursor-pointer whitespace-nowrap"
                >
                  <FileBarChart2 className="w-3.5 h-3.5 text-[#14533D]" />
                  <span>Laporan Lengkap</span>
                </button>
              )}
              {onPrintReport && (
                <button
                  type="button"
                  onClick={onPrintReport}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#DCE5E0] bg-white hover:bg-[#F6F8F7] text-xs font-medium text-[#11221B] cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5 text-[#14533D]" />
                  <span>Cetak Analisis</span>
                </button>
              )}
              {onExportPdf && (
                <button
                  type="button"
                  onClick={onExportPdf}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#14533D] hover:bg-[#0F3D2E] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Simpan PDF</span>
                </button>
              )}
            </div>
          )}
          <div className="text-right">
            <div className="text-[#52665E] font-sans">Rata-rata Hadir</div>
            <div className={`text-base font-bold ${statusMeta.textClass}`}>
              {analytics.overallRate}% · {statusMeta.label}
            </div>
          </div>
        </div>
      </div>

      {analytics.totalSessions === 0 ? (
        <div className="py-10 px-4 text-center bg-[#F6F8F7] border border-[#EBF0ED] rounded-lg space-y-3">
          <p className="text-sm text-[#52665E]">
            Belum ada sesi presensi pengajian yang cocok untuk dianalisis pada
            lingkup atau filter ini.
          </p>
          {onActionPengajian && (
            <button
              type="button"
              onClick={onActionPengajian}
              className="px-4 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Catat Presensi Pertama
            </button>
          )}
        </div>
      ) : (
        <>
          {/* 4 Insight Summary Cells (Flat hairline grid, no nested cards-in-cards shadows) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED]">
              <div className="text-xs text-[#52665E]">
                Realisasi Kehadiran Total
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-mono text-xl font-bold text-[#0F3D2E] tabular-nums">
                  {analytics.totalHadirSlots}/{analytics.totalTargetSlots}
                </span>
                <span className="text-xs font-mono text-[#52665E] tabular-nums">
                  {analytics.totalSessions} sesi
                </span>
              </div>
              <div className="mt-1 text-[11px] font-mono text-[#52665E] tabular-nums">
                Sakit: {analytics.totalSakitSlots} · Ijin:{' '}
                {analytics.totalIjinSlots} · Alfa: {analytics.totalAlfaSlots}
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED]">
              <div className="text-xs text-[#52665E]">Jenjang Paling Aktif</div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-[#11221B] truncate">
                  {analytics.topJenjang ? analytics.topJenjang.jenjang : '-'}
                </span>
                <span className="font-mono text-base font-bold text-[#14533D] tabular-nums shrink-0">
                  {analytics.topJenjang
                    ? `${analytics.topJenjang.persentase}%`
                    : '0%'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED]">
              <div className="text-xs text-[#52665E]">Partisipasi Gender</div>
              <div className="mt-1 flex items-baseline justify-between gap-2 font-mono text-xs sm:text-sm tabular-nums">
                <span className="text-[#0F3D2E] font-semibold">
                  L: {analytics.byGender[0]?.persentase ?? 0}%
                </span>
                <span className="text-[#6B7E76]">/</span>
                <span className="text-rose-700 font-semibold">
                  P: {analytics.byGender[1]?.persentase ?? 0}%
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED]">
              <div className="text-xs text-[#52665E]">
                Aktif Rutin (&ge; 80%)
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-mono text-xl font-bold text-[#0F3D2E] tabular-nums">
                  {analytics.activityTiers.aktifRutin}
                </span>
                <span className="text-xs font-mono text-[#52665E] tabular-nums">
                  dari {totalEvaluatedParticipants} peserta aktif
                </span>
              </div>
            </div>
          </div>

          {/* Trend Chart + Jenjang Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Trend Line SVG Chart */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#14533D]" />
                  <h3 className="text-sm font-semibold text-[#11221B]">
                    Grafik Tren Kehadiran per Sesi
                  </h3>
                </div>
                <span className="text-[11px] text-[#6B7E76]">
                  Garis putus-putus = target minimal 75% · Klik titik untuk
                  detail
                </span>
              </div>

              <div className="rounded-lg border border-[#EBF0ED] bg-[#FAFCFB] p-3">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="w-full h-48 sm:h-52 overflow-visible"
                  role="img"
                  aria-label="Grafik tren persentase kehadiran per sesi pengajian"
                >
                  <defs>
                    <linearGradient
                      id="attendanceAreaGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#14533D" stopOpacity="0.22" />
                      <stop
                        offset="100%"
                        stopColor="#14533D"
                        stopOpacity="0.01"
                      />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Gridlines */}
                  {[0, 25, 50, 75, 100].map((tick) => {
                    const y =
                      padTop + plotHeight - (tick / 100) * plotHeight;
                    const isTarget = tick === 75;
                    return (
                      <g key={tick}>
                        <line
                          x1={padLeft}
                          y1={y}
                          x2={chartWidth - padRight}
                          y2={y}
                          stroke={isTarget ? '#D97706' : '#DCE5E0'}
                          strokeWidth={isTarget ? '1.25' : '1'}
                          strokeDasharray={isTarget ? '4 4' : undefined}
                        />
                        <text
                          x={padLeft - 6}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#6B7E76] text-[10px] font-mono"
                        >
                          {tick}%
                        </text>
                      </g>
                    );
                  })}

                  {/* Area Fill */}
                  {areaPath && (
                    <path d={areaPath} fill="url(#attendanceAreaGrad)" />
                  )}

                  {/* Connecting Line */}
                  {pointsWithCoords.length >= 2 && (
                    <polyline
                      fill="none"
                      stroke="#14533D"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polylinePoints}
                    />
                  )}

                  {/* Vertical Benchmark Bar if Single Session */}
                  {pointsWithCoords.length === 1 && (
                    <rect
                      x={pointsWithCoords[0].x - 18}
                      y={pointsWithCoords[0].y}
                      width={36}
                      height={padTop + plotHeight - pointsWithCoords[0].y}
                      rx={4}
                      fill="#14533D"
                      fillOpacity={0.2}
                    />
                  )}

                  {/* Data Nodes & X Labels */}
                  {pointsWithCoords.map((pt) => {
                    const isSelected = activePoint?.id === pt.id;
                    const nodeFill =
                      pt.persentase >= 75
                        ? '#14533D'
                        : pt.persentase >= 50
                        ? '#D97706'
                        : '#DC2626';
                    return (
                      <g
                        key={pt.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedPointIndex(pt.idx)}
                        onMouseEnter={() => setSelectedPointIndex(pt.idx)}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelected ? 7 : 5}
                          fill={nodeFill}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={pt.x}
                          y={pt.y - 10}
                          textAnchor="middle"
                          className="fill-[#0F3D2E] text-[10px] font-mono font-semibold"
                        >
                          {pt.persentase}%
                        </text>
                        <text
                          x={pt.x}
                          y={chartHeight - 10}
                          textAnchor="middle"
                          className="fill-[#52665E] text-[10px] font-mono"
                        >
                          {pt.shortDate}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {activePoint && (
                  <div className="mt-2 pt-2.5 border-t border-[#E6EEE9] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                    <div className="text-[#11221B] font-medium">
                      {formatTanggalIndonesia(activePoint.tanggal)} ·{' '}
                      <span className="font-semibold text-[#0F3D2E]">
                        {activePoint.kategori}
                      </span>{' '}
                      · Sambung {activePoint.tingkat_sambung}
                      {activePoint.catatan ? ` — ${activePoint.catatan}` : ''}
                    </div>
                    <div className="font-mono font-semibold text-[#14533D] tabular-nums shrink-0">
                      {activePoint.hadir}/{activePoint.total} hadir (
                      {activePoint.persentase}%)
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Kehadiran per Jenjang Bar Chart */}
            <div className="lg:col-span-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#11221B]">
                Kehadiran per Jenjang Pengajian
              </h3>
              <div className="space-y-3 rounded-lg border border-[#EBF0ED] bg-[#FAFCFB] p-4">
                {analytics.byJenjang.map((row) => {
                  const meta = getStatusLabel(row.persentase, row.total);
                  return (
                    <div key={row.jenjang} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-[#11221B]">
                          {row.jenjang}
                          {row.sessionCount > 0 ? (
                            <span className="text-[#6B7E76] font-normal ml-1.5">
                              ({row.sessionCount} sesi)
                            </span>
                          ) : null}
                        </span>
                        <span
                          className={`font-mono font-semibold tabular-nums ${meta.textClass}`}
                        >
                          {row.total > 0
                            ? `${row.hadir}/${row.total} (${row.persentase}%)`
                            : 'Belum ada sesi'}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#E6EEE9] rounded-sm overflow-hidden">
                        <div
                          className={`h-full rounded-sm transition-all duration-300 ${meta.barClass}`}
                          style={{
                            width: `${row.total > 0 ? Math.max(4, row.persentase) : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Secondary Breakdown Row: Tingkat Sambung + Gender + Keaktifan */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#EBF0ED]">
            {/* Per Tingkat Sambung */}
            <div className="p-4 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED] space-y-3">
              <h3 className="text-xs font-semibold text-[#11221B]">
                Kehadiran per Tingkat Sambung
              </h3>
              <div className="space-y-2.5">
                {analytics.byTingkatSambung.map((s) => {
                  const meta = getStatusLabel(s.persentase, s.total);
                  return (
                    <div key={s.tingkat} className="space-y-1">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="text-[#3E524A] font-medium">
                          Sambung {s.tingkat}
                        </span>
                        <span className="font-mono font-semibold text-[#0F3D2E] tabular-nums">
                          {s.total > 0
                            ? `${s.persentase}% (${s.sessionCount} sesi)`
                            : '-'}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#E2EAE5] rounded-sm overflow-hidden">
                        <div
                          className={`h-full rounded-sm ${meta.barClass}`}
                          style={{ width: `${s.total > 0 ? s.persentase : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Partisipasi Gender */}
            <div className="p-4 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED] space-y-3">
              <h3 className="text-xs font-semibold text-[#11221B]">
                Partisipasi Berdasarkan Gender
              </h3>
              <div className="space-y-2.5">
                {analytics.byGender.map((g) => (
                  <div key={g.gender} className="space-y-1">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-[#3E524A] font-medium">
                        {g.gender} ({g.pesertaCount} warga)
                      </span>
                      <span className="font-mono font-semibold text-[#0F3D2E] tabular-nums">
                        {g.total > 0
                          ? `${g.hadir}/${g.total} (${g.persentase}%)`
                          : '-'}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#E2EAE5] rounded-sm overflow-hidden">
                      <div
                        className={`h-full rounded-sm ${
                          g.gender === 'Perempuan'
                            ? 'bg-rose-600'
                            : 'bg-[#14533D]'
                        }`}
                        style={{ width: `${g.total > 0 ? g.persentase : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sebaran Keaktifan Jama'ah */}
            <div className="p-4 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED] space-y-3">
              <h3 className="text-xs font-semibold text-[#11221B]">
                Distribusi Keaktifan Peserta
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#14533D] font-medium">
                    Aktif Rutin (&ge; 80%)
                  </span>
                  <span className="font-mono font-semibold text-[#0F3D2E] tabular-nums">
                    {analytics.activityTiers.aktifRutin} warga
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#D97706] font-medium">
                    Cukup Aktif (50% – 79%)
                  </span>
                  <span className="font-mono font-semibold text-[#B45309] tabular-nums">
                    {analytics.activityTiers.cukupAktif} warga
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-red-700 font-medium">
                    Perlu Pembinaan (&lt; 50%)
                  </span>
                  <span className="font-mono font-semibold text-red-700 tabular-nums">
                    {analytics.activityTiers.perluPembinaan} warga
                  </span>
                </div>
                {totalEvaluatedParticipants > 0 && (
                  <div className="w-full h-2.5 bg-[#E2EAE5] rounded-sm overflow-hidden flex mt-2">
                    <div
                      className="h-full bg-[#14533D]"
                      style={{
                        width: `${
                          (analytics.activityTiers.aktifRutin /
                            totalEvaluatedParticipants) *
                          100
                        }%`,
                      }}
                    />
                    <div
                      className="h-full bg-[#D97706]"
                      style={{
                        width: `${
                          (analytics.activityTiers.cukupAktif /
                            totalEvaluatedParticipants) *
                          100
                        }%`,
                      }}
                    />
                    <div
                      className="h-full bg-red-600"
                      style={{
                        width: `${
                          (analytics.activityTiers.perluPembinaan /
                            totalEvaluatedParticipants) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Role-Specific Highlights: Wilayah Comparison (Desa/Daerah) & Attention List */}
          {(analytics.groupRates.length > 0 ||
            analytics.attentionParticipants.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-[#EBF0ED]">
              {activeRole !== 'kelompok' && analytics.groupRates.length > 0 && (
                <div className="p-4 rounded-lg border border-[#EBF0ED] bg-[#FAFCFB] space-y-3">
                  <h3 className="text-xs font-semibold text-[#11221B]">
                    {activeRole === 'desa'
                      ? 'Perbandingan Tingkat Kehadiran antar Kelompok'
                      : 'Perbandingan Tingkat Kehadiran antar Desa'}
                  </h3>
                  <div className="space-y-2.5">
                    {analytics.groupRates.map((grp) => {
                      const meta = getStatusLabel(
                        grp.persentase_rata_rata,
                        grp.total_slot
                      );
                      return (
                        <div key={grp.group_id} className="space-y-1">
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="font-medium text-[#11221B] truncate">
                              {grp.nama}{' '}
                              <span className="font-mono text-[11px] text-[#6B7E76]">
                                ({grp.kode})
                              </span>
                            </span>
                            <span
                              className={`font-mono font-semibold tabular-nums shrink-0 ${meta.textClass}`}
                            >
                              {grp.total_slot > 0
                                ? `${grp.persentase_rata_rata}% (${grp.total_hadir}/${grp.total_slot})`
                                : 'Belum ada sesi'}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-[#E6EEE9] rounded-sm overflow-hidden">
                            <div
                              className={`h-full rounded-sm ${meta.barClass}`}
                              style={{
                                width: `${
                                  grp.total_slot > 0
                                    ? Math.max(4, grp.persentase_rata_rata)
                                    : 0
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div
                className={`p-4 rounded-lg border border-[#EBF0ED] bg-[#FAFCFB] space-y-3 ${
                  activeRole === 'kelompok' ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#D97706]" />
                  <h3 className="text-xs font-semibold text-[#11221B]">
                    Sorotan Peserta Perlu Pendampingan (&lt; 75% Kehadiran)
                  </h3>
                </div>
                {analytics.attentionParticipants.length === 0 ? (
                  <p className="text-xs text-[#14533D] font-medium">
                    Semua peserta yang memiliki jadwal pengajian mencapai
                    kehadiran minimal 75%.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EBF0ED]">
                    {analytics.attentionParticipants.map((p) => (
                      <div
                        key={p.jamaah_id}
                        className="py-2 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-[#11221B] truncate">
                            {p.nama_lengkap}
                          </div>
                          <div className="text-[11px] text-[#52665E] font-mono tabular-nums truncate">
                            {p.nij} · {p.jenjang}
                            {activeRole !== 'kelompok'
                              ? ` · ${p.kelompok_nama}`
                              : ''}
                          </div>
                        </div>
                        <div className="font-mono font-semibold text-[#B45309] tabular-nums shrink-0">
                          {p.hadir}/{p.total} ({p.persentase}%)
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};

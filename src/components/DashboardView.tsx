import React from 'react';
import { ArrowRight, CheckSquare, Plus } from 'lucide-react';
import {
  ALL_JENJANG,
  AttendanceAnalytics,
  AttendanceSession,
  DashboardStats,
  DesaEntity,
  GroupComparisonRow,
  JenjangStatus,
  KelompokEntity,
  MenuId,
  RoleLevel,
} from '../types/jamaah';
import { formatTanggalIndonesia } from '../utils/jamaahLogic';
import { AttendanceAnalyticsSection } from './AttendanceAnalyticsSection';

interface DashboardViewProps {
  activeRole: RoleLevel;
  scopeTitle: string;
  stats: DashboardStats;
  sessions: AttendanceSession[];
  analytics: AttendanceAnalytics;
  desaList: DesaEntity[];
  kelompokList: KelompokEntity[];
  activeDesaId: string;
  activeKelompokId: string;
  onChangeDesa: (desaId: string) => void;
  onChangeKelompok: (kelompokId: string) => void;
  comparisonRows: GroupComparisonRow[];
  onNavigate: (
    menu: MenuId,
    jenjangFilter?: JenjangStatus,
    groupFilter?: { desaId?: string; kelompokId?: string }
  ) => void;
  onQuickAddJamaah: () => void;
}

const JENJANG_AGE_GUIDE: Record<JenjangStatus, string> = {
  Batita: 'Usia < 3 tahun',
  PAUD: 'Usia 3 – 5 tahun',
  'Caberawit Kelas 1': 'Usia 6 – 7 tahun',
  'Caberawit Kelas 2': 'Usia 8 tahun',
  'Caberawit Kelas 3': 'Usia 9 tahun',
  'Caberawit Kelas 4': 'Usia 10 tahun',
  'Caberawit Kelas 5': 'Usia 11 tahun',
  'Caberawit Kelas 6': 'Usia 12 tahun',
  'Pra Remaja': 'Usia > 12 – 15 tahun',
  Remaja: 'Usia 16 – 22 tahun · Belum menikah',
  'Pra Nikah': 'Usia > 22 tahun · Belum menikah',
  Dewasa: 'Usia > 22 tahun atau sudah menikah',
};

const JENJANG_BAR_COLORS: Record<JenjangStatus, string> = {
  Batita: 'bg-[#74A892]',
  PAUD: 'bg-[#529478]',
  'Caberawit Kelas 1': 'bg-[#468E6F]',
  'Caberawit Kelas 2': 'bg-[#3D8666]',
  'Caberawit Kelas 3': 'bg-[#367E60]',
  'Caberawit Kelas 4': 'bg-[#2E7658]',
  'Caberawit Kelas 5': 'bg-[#276F51]',
  'Caberawit Kelas 6': 'bg-[#226A4C]',
  'Pra Remaja': 'bg-[#1D6346]',
  Remaja: 'bg-[#14533D]',
  'Pra Nikah': 'bg-[#D97706]',
  Dewasa: 'bg-[#0F3D2E]',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  activeRole,
  scopeTitle,
  stats,
  sessions,
  analytics,
  desaList,
  kelompokList,
  activeDesaId,
  activeKelompokId,
  onChangeDesa,
  onChangeKelompok,
  comparisonRows,
  onNavigate,
  onQuickAddJamaah,
}) => {
  const maxJenjangCount = Math.max(
    1,
    ...ALL_JENJANG.map((j) => stats.by_jenjang[j] ?? 0)
  );

  const maxComparisonJiwa = Math.max(
    1,
    ...comparisonRows.map((r) => r.stats.total_jiwa)
  );

  const recentSessions = [...sessions]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .slice(0, 4);

  const avgAttendance = (() => {
    const valid = sessions.filter((s) => s.target_jamaah_ids.length > 0);
    if (valid.length === 0) return 0;
    const sumPct = valid.reduce((acc, s) => {
      return (
        acc + (s.present_jamaah_ids.length / s.target_jamaah_ids.length) * 100
      );
    }, 0);
    return Math.round(sumPct / valid.length);
  })();

  const headingTitle =
    activeRole === 'desa'
      ? 'Dashboard Desa'
      : activeRole === 'daerah'
      ? 'Dashboard Daerah'
      : "Dashboard Data Jama'ah";

  const activeDesaKelompokCount = kelompokList.filter(
    (k) => k.desa_id === activeDesaId
  ).length;

  const sambungBreakdown =
    activeRole === 'daerah'
      ? analytics.byTingkatSambung
      : activeRole === 'desa'
      ? analytics.byTingkatSambung.filter(
          (item) => item.tingkat === 'Desa' || item.tingkat === 'Kelompok'
        )
      : [];

  const getRowSambungSummary = (rowId: string) => {
    if (activeRole === 'desa') {
      const klpSessions = sessions.filter(
        (s) => s.tingkat_sambung === 'Kelompok' && s.kelompok_id === rowId
      );
      const klpTarget = klpSessions.reduce(
        (sum, s) => sum + s.target_jamaah_ids.length,
        0
      );
      const klpHadir = klpSessions.reduce(
        (sum, s) => sum + s.present_jamaah_ids.length,
        0
      );
      const klpPct =
        klpTarget > 0 ? Math.round((klpHadir / klpTarget) * 100) : 0;
      const desaSessionCount = sessions.filter(
        (s) => s.tingkat_sambung === 'Desa' && s.desa_id === activeDesaId
      ).length;
      return {
        primary: `${klpSessions.length} Klp${klpTarget > 0 ? ` (${klpPct}%)` : ''}`,
        secondary: `${desaSessionCount} Sambung Desa`,
      };
    }

    const desaSessions = sessions.filter(
      (s) => s.tingkat_sambung === 'Desa' && s.desa_id === rowId
    );
    const klpSessions = sessions.filter(
      (s) => s.tingkat_sambung === 'Kelompok' && s.desa_id === rowId
    );
    const allDesaTarget = [...desaSessions, ...klpSessions].reduce(
      (sum, s) => sum + s.target_jamaah_ids.length,
      0
    );
    const allDesaHadir = [...desaSessions, ...klpSessions].reduce(
      (sum, s) => sum + s.present_jamaah_ids.length,
      0
    );
    const pct =
      allDesaTarget > 0 ? Math.round((allDesaHadir / allDesaTarget) * 100) : 0;
    return {
      primary: `${desaSessions.length} Desa · ${klpSessions.length} Klp`,
      secondary: allDesaTarget > 0 ? `${pct}% hadir` : 'Belum ada sesi',
    };
  };

  return (
    <div className="space-y-8">
      {/* Page Header & Active Scope Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14533D] mb-1">
            Ringkasan Real-Time · {scopeTitle}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#11221B] text-balance">
            {headingTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('pengajian')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#DCE5E0] bg-white hover:bg-[#F6F8F7] text-sm font-medium text-[#11221B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <CheckSquare className="w-4 h-4 text-[#14533D]" />
            <span>
              {activeRole === 'kelompok'
                ? 'Input Presensi'
                : activeRole === 'desa'
                ? 'Sambung Desa'
                : 'Sambung Daerah'}
            </span>
          </button>

          <button
            type="button"
            onClick={onQuickAddJamaah}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Jama&apos;ah</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Summary Strip */}
      <section
        aria-label="Statistik Utama"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div
          data-testid="kpi-total-kk"
          className="bg-white border border-[#DCE5E0] rounded-xl p-5"
        >
          <p className="text-xs font-medium text-[#52665E]">
            Total Kepala Keluarga (KK)
          </p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-semibold text-[#0F3D2E] tabular-nums">
              {stats.total_kk}
            </span>
            <span className="text-xs text-[#52665E]">KK unik terdaftar</span>
          </div>
        </div>

        <div
          data-testid="kpi-total-jiwa"
          className="bg-white border border-[#DCE5E0] rounded-xl p-5"
        >
          <p className="text-xs font-medium text-[#52665E]">Total Jiwa</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-semibold text-[#0F3D2E] tabular-nums">
              {stats.total_jiwa}
            </span>
            <span className="text-xs text-[#52665E]">Warga terdaftar</span>
          </div>
        </div>

        <div
          data-testid="kpi-gender-ratio"
          className="bg-white border border-[#DCE5E0] rounded-xl p-5"
        >
          <p className="text-xs font-medium text-[#52665E]">Komposisi Gender</p>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2 font-mono text-xl sm:text-2xl font-semibold tabular-nums">
              <span className="text-[#0F3D2E]" title="Laki-laki">
                {stats.total_laki_laki}{' '}
                <span className="text-xs font-normal text-[#52665E]">L</span>
              </span>
              <span className="text-[#6B7E76] font-normal">/</span>
              <span className="text-[#0F3D2E]" title="Perempuan">
                {stats.total_perempuan}{' '}
                <span className="text-xs font-normal text-[#52665E]">P</span>
              </span>
            </div>
            <span className="text-xs text-[#52665E] font-mono tabular-nums">
              {stats.total_jiwa > 0
                ? Math.round((stats.total_laki_laki / stats.total_jiwa) * 100)
                : 0}
              % L
            </span>
          </div>
        </div>

        {activeRole === 'kelompok' ? (
          <div
            data-testid="kpi-sesi-presensi"
            className="bg-white border border-[#DCE5E0] rounded-xl p-5"
          >
            <p className="text-xs font-medium text-[#52665E]">
              Sesi Pengajian Tercatat
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-mono text-3xl font-semibold text-[#0F3D2E] tabular-nums">
                {sessions.length}
              </span>
              <span className="text-xs text-[#52665E] tabular-nums">
                Rata-rata hadir {avgAttendance}%
              </span>
            </div>
          </div>
        ) : activeRole === 'desa' ? (
          <div
            data-testid="kpi-wilayah-desa"
            className="bg-white border border-[#DCE5E0] rounded-xl p-5"
          >
            <p className="text-xs font-medium text-[#52665E]">
              Kelompok &amp; Presensi
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-mono text-3xl font-semibold text-[#0F3D2E] tabular-nums">
                {activeDesaKelompokCount}
              </span>
              <span className="text-xs text-[#52665E] tabular-nums">
                Kelompok · {sessions.length} sesi ({avgAttendance}%)
              </span>
            </div>
          </div>
        ) : (
          <div
            data-testid="kpi-wilayah-daerah"
            className="bg-white border border-[#DCE5E0] rounded-xl p-5"
          >
            <p className="text-xs font-medium text-[#52665E]">
              Cakupan Wilayah Daerah
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F3D2E] tabular-nums">
                {desaList.length}{' '}
                <span className="text-xs font-sans font-normal text-[#52665E]">
                  Desa
                </span>{' '}
                / {kelompokList.length}{' '}
                <span className="text-xs font-sans font-normal text-[#52665E]">
                  Klp
                </span>
              </span>
              <span className="text-xs text-[#52665E] font-mono tabular-nums">
                {avgAttendance}% hadir
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Group Comparison Section for Desa & Daerah */}
      {activeRole !== 'kelompok' && (
        <section
          aria-label={
            activeRole === 'desa'
              ? 'Perbandingan Jumlah Jamaah antar Kelompok'
              : 'Perbandingan Jumlah Jamaah dan Statistik Dapukan antar Desa'
          }
          className="bg-white border border-[#DCE5E0] rounded-xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EBF0ED]">
            <div>
              <h2 className="text-base font-semibold text-[#11221B]">
                {activeRole === 'desa'
                  ? 'Perbandingan Jumlah Jama\u2019ah antar Kelompok'
                  : 'Perbandingan Jumlah Jama\u2019ah & Statistik Dapukan antar Desa'}
              </h2>
              <p className="text-xs text-[#52665E] mt-0.5">
                {activeRole === 'desa'
                  ? 'Klik nama kelompok untuk melihat daftar jama\u2019ah kelompok tersebut'
                  : 'Agregasi data warga, sebaran jenjang, serta statistik pengemban dapukan tiap Desa'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  activeRole === 'desa' ? 'kelola-kelompok' : 'kelola-wilayah'
                )
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#14533D] hover:text-[#0F3D2E] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>
                {activeRole === 'desa'
                  ? 'Kelola Kelompok'
                  : 'Kelola Desa & Kelompok'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {comparisonRows.length === 0 ? (
            <p className="text-sm text-[#52665E] py-4">
              Belum ada data wilayah untuk dibandingkan.
            </p>
          ) : (
            <>
              {/* Visual Bar Chart Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {comparisonRows.map((row) => {
                  const pctWidth =
                    row.stats.total_jiwa > 0
                      ? Math.max(
                          8,
                          Math.round(
                            (row.stats.total_jiwa / maxComparisonJiwa) * 100
                          )
                        )
                      : 0;
                  return (
                    <div
                      key={row.id}
                      className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED] space-y-2"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate(
                              'master-jamaah',
                              undefined,
                              activeRole === 'desa'
                                ? { kelompokId: row.id }
                                : { desaId: row.id }
                            )
                          }
                          className="text-sm font-semibold text-[#11221B] hover:text-[#14533D] hover:underline text-left cursor-pointer truncate"
                        >
                          {row.nama}
                        </button>
                        <span className="font-mono text-xs font-semibold text-[#0F3D2E] tabular-nums shrink-0">
                          {row.stats.total_jiwa} jiwa · {row.stats.total_kk} KK
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-[#E2EAE5] rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-[#14533D] rounded-sm transition-all duration-300"
                          style={{ width: `${pctWidth}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#52665E] font-mono tabular-nums">
                        <span>
                          {row.stats.total_laki_laki}L /{' '}
                          {row.stats.total_perempuan}P
                          {row.sub_count !== undefined
                            ? ` · ${row.sub_count} Kelompok`
                            : ''}
                        </span>
                        <span>
                          Dapukan Int: {row.dapukan_internal_count} · Eks:{' '}
                          {row.dapukan_eksternal_count}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Detailed Comparison Table */}
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#DCE5E0] bg-[#F6F8F7] text-xs font-semibold text-[#52665E]">
                      <th className="py-2.5 px-3">
                        {activeRole === 'desa' ? 'Kelompok' : 'Desa'}
                      </th>
                      {activeRole === 'daerah' && (
                        <th className="py-2.5 px-3 text-right">Kelompok</th>
                      )}
                      <th className="py-2.5 px-3 text-right">Total KK</th>
                      <th className="py-2.5 px-3 text-right">Total Jiwa</th>
                      <th className="py-2.5 px-3 text-right">L / P</th>
                      <th className="py-2.5 px-3 text-right">
                        Batita–Pra Remaja
                      </th>
                      <th className="py-2.5 px-3 text-right">Remaja–Dewasa</th>
                      <th className="py-2.5 px-3">Tingkat Sambung</th>
                      <th className="py-2.5 px-3">Statistik Dapukan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF3F0]">
                    {comparisonRows.map((row) => {
                      const sambungInfo = getRowSambungSummary(row.id);
                      const penerus =
                        (row.stats.by_jenjang.Batita ?? 0) +
                        (row.stats.by_jenjang.PAUD ?? 0) +
                        (row.stats.by_jenjang['Caberawit Kelas 1'] ?? 0) +
                        (row.stats.by_jenjang['Caberawit Kelas 2'] ?? 0) +
                        (row.stats.by_jenjang['Caberawit Kelas 3'] ?? 0) +
                        (row.stats.by_jenjang['Caberawit Kelas 4'] ?? 0) +
                        (row.stats.by_jenjang['Caberawit Kelas 5'] ?? 0) +
                        (row.stats.by_jenjang['Caberawit Kelas 6'] ?? 0) +
                        (row.stats.by_jenjang['Pra Remaja'] ?? 0);
                      const mudaDewasa =
                        (row.stats.by_jenjang.Remaja ?? 0) +
                        (row.stats.by_jenjang['Pra Nikah'] ?? 0) +
                        (row.stats.by_jenjang.Dewasa ?? 0);
                      return (
                        <tr key={row.id} className="hover:bg-[#F9FBFA]">
                          <td className="py-3 px-3">
                            <button
                              type="button"
                              onClick={() =>
                                onNavigate(
                                  'master-jamaah',
                                  undefined,
                                  activeRole === 'desa'
                                    ? { kelompokId: row.id }
                                    : { desaId: row.id }
                                )
                              }
                              className="font-semibold text-[#0F3D2E] hover:underline text-left cursor-pointer"
                            >
                              {row.nama}
                            </button>
                            <div className="font-mono text-[11px] text-[#6B7E76]">
                              {row.kode}
                            </div>
                          </td>
                          {activeRole === 'daerah' && (
                            <td className="py-3 px-3 text-right font-mono tabular-nums">
                              {row.sub_count ?? 0}
                            </td>
                          )}
                          <td className="py-3 px-3 text-right font-mono tabular-nums">
                            {row.stats.total_kk}
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-semibold text-[#0F3D2E] tabular-nums">
                            {row.stats.total_jiwa}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs text-[#52665E] tabular-nums">
                            {row.stats.total_laki_laki}/
                            {row.stats.total_perempuan}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs tabular-nums">
                            {penerus}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs tabular-nums">
                            {mudaDewasa}
                          </td>
                          <td className="py-3 px-3 text-xs">
                            <div className="font-mono font-semibold text-[#0F3D2E] tabular-nums">
                              {sambungInfo.primary}
                            </div>
                            <div className="text-[11px] text-[#6B7E76]">
                              {sambungInfo.secondary}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-xs text-[#3E524A]">
                            <div className="font-mono text-[11px] text-[#14533D]">
                              {row.dapukan_internal_count} Internal ·{' '}
                              {row.dapukan_eksternal_count} Eksternal
                            </div>
                            <div className="text-[11px] text-[#6B7E76] mt-0.5">
                              {row.top_dapukan_summary}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}

      {/* Breakdown & Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 7 Jenjang Unified Chart & Breakdown */}
        <section
          aria-label="Distribusi Status Usia dan Jenjang"
          className="lg:col-span-7 bg-white border border-[#DCE5E0] rounded-xl p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EBF0ED]">
            <div>
              <h2 className="text-base font-semibold text-[#11221B]">
                Rincian &amp; Grafik Status Usia / Jenjang
              </h2>
              <p className="text-xs text-[#52665E] mt-0.5">
                Dihitung otomatis dari tanggal lahir dan status pernikahan
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('master-jamaah')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#14533D] hover:text-[#0F3D2E] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Kelola Data</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {ALL_JENJANG.map((jenjang) => {
              const count = stats.by_jenjang[jenjang] ?? 0;
              const pctOfTotal =
                stats.total_jiwa > 0
                  ? Math.round((count / stats.total_jiwa) * 100)
                  : 0;
              const barWidth =
                count > 0
                  ? Math.max(6, Math.round((count / maxJenjangCount) * 100))
                  : 0;

              return (
                <div
                  key={jenjang}
                  data-testid={`jenjang-count-${jenjang}`}
                  className="group"
                >
                  <div className="flex items-baseline justify-between gap-2 text-sm mb-1.5">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => onNavigate('master-jamaah', jenjang)}
                        className="font-semibold text-[#11221B] hover:text-[#14533D] hover:underline text-left cursor-pointer whitespace-nowrap"
                      >
                        {jenjang}
                      </button>
                      <span className="text-xs text-[#6B7E76] truncate">
                        {JENJANG_AGE_GUIDE[jenjang]}
                      </span>
                    </div>
                    <div className="font-mono text-xs sm:text-sm font-semibold text-[#0F3D2E] tabular-nums shrink-0">
                      {count} jiwa{' '}
                      <span className="text-[#6B7E76] font-normal">
                        ({pctOfTotal}%)
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2.5 bg-[#EEF3F0] rounded-sm overflow-hidden">
                    <div
                      className={`h-full rounded-sm transition-all duration-300 ${JENJANG_BAR_COLORS[jenjang]}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Recent Sessions + Quick Actions */}
        <div className="lg:col-span-5 space-y-6">
          <section
            aria-label="Presensi Pengajian Terbaru"
            className="bg-white border border-[#DCE5E0] rounded-xl p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EBF0ED]">
              <h2 className="text-base font-semibold text-[#11221B]">
                Presensi Terbaru
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('laporan')}
                className="text-xs font-semibold text-[#14533D] hover:text-[#0F3D2E] cursor-pointer whitespace-nowrap"
              >
                Lihat Laporan
              </button>
            </div>

            {sambungBreakdown.length > 0 && (
              <div
                className={`grid gap-2 mt-3 ${
                  sambungBreakdown.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                }`}
              >
                {sambungBreakdown.map((item) => (
                  <div
                    key={item.tingkat}
                    className="p-2.5 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED]"
                  >
                    <div className="text-[11px] font-medium text-[#52665E]">
                      Sambung {item.tingkat}
                    </div>
                    <div className="mt-0.5 font-mono text-xs font-bold text-[#0F3D2E] tabular-nums">
                      {item.sessionCount} sesi
                      {item.total > 0 ? ` · ${item.persentase}%` : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {recentSessions.length === 0 ? (
              <p className="text-sm text-[#52665E] py-4">
                Belum ada catatan presensi pengajian.
              </p>
            ) : (
              <div className="divide-y divide-[#EEF3F0] mt-1">
                {recentSessions.map((session) => {
                  const total = session.target_jamaah_ids.length;
                  const present = session.present_jamaah_ids.length;
                  const pct =
                    total > 0 ? Math.round((present / total) * 100) : 0;

                  return (
                    <div
                      key={session.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#11221B] truncate">
                          {session.kategori} · Sambung {session.tingkat_sambung}
                        </div>
                        <div className="text-xs text-[#6B7E76] tabular-nums mt-0.5">
                          {formatTanggalIndonesia(session.tanggal)} ·{' '}
                          <span className="font-mono">{session.kelompok_kode}</span>
                        </div>
                      </div>
                      <div className="text-right font-mono text-xs font-semibold text-[#0F3D2E] tabular-nums shrink-0">
                        {present}/{total} hadir ({pct}%)
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section
            aria-label="Ringkasan Kelompok Pembinaan"
            className="bg-white border border-[#DCE5E0] rounded-xl p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[#11221B] pb-3 border-b border-[#EBF0ED]">
              Kelompok Pembinaan Usia
            </h2>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED]">
                <div className="text-xs text-[#52665E]">Generasi Penerus</div>
                <div className="text-xs text-[#6B7E76]">
                  Batita – Pra Remaja
                </div>
                <div className="mt-1.5 font-mono text-xl font-semibold text-[#0F3D2E] tabular-nums">
                  {(stats.by_jenjang.Batita ?? 0) +
                    (stats.by_jenjang.PAUD ?? 0) +
                    (stats.by_jenjang['Caberawit Kelas 1'] ?? 0) +
                    (stats.by_jenjang['Caberawit Kelas 2'] ?? 0) +
                    (stats.by_jenjang['Caberawit Kelas 3'] ?? 0) +
                    (stats.by_jenjang['Caberawit Kelas 4'] ?? 0) +
                    (stats.by_jenjang['Caberawit Kelas 5'] ?? 0) +
                    (stats.by_jenjang['Caberawit Kelas 6'] ?? 0) +
                    (stats.by_jenjang['Pra Remaja'] ?? 0)}{' '}
                  <span className="text-xs font-normal text-[#52665E]">
                    jiwa
                  </span>
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED]">
                <div className="text-xs text-[#52665E]">
                  Muda-Mudi &amp; Dewasa
                </div>
                <div className="text-xs text-[#6B7E76]">Remaja – Dewasa</div>
                <div className="mt-1.5 font-mono text-xl font-semibold text-[#0F3D2E] tabular-nums">
                  {(stats.by_jenjang.Remaja ?? 0) +
                    (stats.by_jenjang['Pra Nikah'] ?? 0) +
                    (stats.by_jenjang.Dewasa ?? 0)}{' '}
                  <span className="text-xs font-normal text-[#52665E]">
                    jiwa
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Analisis Kehadiran Pengajian untuk Setiap Peran */}
      <AttendanceAnalyticsSection
        analytics={analytics}
        activeRole={activeRole}
        title={
          activeRole === 'kelompok'
            ? 'Analisis Kehadiran Pengajian Kelompok'
            : activeRole === 'desa'
            ? 'Analisis Kehadiran Pengajian Desa'
            : 'Analisis Kehadiran Pengajian Daerah'
        }
        onActionPengajian={() => onNavigate('pengajian')}
        onPrintReport={() => window.print()}
        onOpenLaporan={() => onNavigate('laporan')}
      />
    </div>
  );
};

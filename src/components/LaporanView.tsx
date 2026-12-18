import React, { useMemo, useState } from 'react';
import { Download, FileDown, Printer } from 'lucide-react';
import {
  AttendanceSession,
  DesaEntity,
  Gender,
  JamaahRecord,
  KelompokEntity,
  PENGAJIAN_CATEGORIES,
  PengajianCategory,
  RoleLevel,
  TINGKAT_SAMBUNG_OPTIONS,
  TingkatSambung,
} from '../types/jamaah';
import {
  computeAttendanceAnalytics,
  computeAttendanceReport,
  computeGroupAttendanceSummaries,
  formatTanggalIndonesia,
  generateAttendanceCsv,
  getSessionAttendanceStatus,
} from '../utils/jamaahLogic';
import { exportAttendancePdf } from '../utils/pdfReport';
import { AttendanceAnalyticsSection } from './AttendanceAnalyticsSection';

interface LaporanViewProps {
  activeRole: RoleLevel;
  scopeTitle: string;
  jamaahList: JamaahRecord[];
  sessions: AttendanceSession[];
  desaList: DesaEntity[];
  kelompokList: KelompokEntity[];
  activeDesaId: string;
}

export const LaporanView: React.FC<LaporanViewProps> = ({
  activeRole,
  scopeTitle,
  jamaahList,
  sessions,
  desaList,
  kelompokList,
  activeDesaId,
}) => {
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [jenjang, setJenjang] = useState<'Semua' | PengajianCategory>('Semua');
  const [tingkatSambung, setTingkatSambung] = useState<
    'Semua' | TingkatSambung
  >('Semua');
  const [gender, setGender] = useState<'Semua' | Gender>('Semua');
  const [desaId, setDesaId] = useState<string>('Semua');
  const [kelompokId, setKelompokId] = useState<string>('Semua');

  const desaMap = useMemo(
    () => new Map(desaList.map((d) => [d.id, d])),
    [desaList]
  );
  const kelompokMap = useMemo(
    () => new Map(kelompokList.map((k) => [k.id, k])),
    [kelompokList]
  );

  const scopedKelompokList = useMemo(() => {
    if (activeRole === 'desa') {
      return kelompokList.filter((k) => k.desa_id === activeDesaId);
    }
    if (activeRole === 'daerah' && desaId !== 'Semua') {
      return kelompokList.filter((k) => k.desa_id === desaId);
    }
    return kelompokList;
  }, [activeRole, activeDesaId, desaId, kelompokList]);

  const handleDesaChange = (nextDesaId: string) => {
    setDesaId(nextDesaId);
    if (
      nextDesaId !== 'Semua' &&
      kelompokId !== 'Semua' &&
      kelompokMap.get(kelompokId)?.desa_id !== nextDesaId
    ) {
      setKelompokId('Semua');
    }
  };

  const reportRows = useMemo(() => {
    return computeAttendanceReport(jamaahList, sessions, {
      startDate,
      endDate,
      jenjang,
      tingkatSambung,
      gender,
      desaId: activeRole === 'daerah' ? desaId : undefined,
      kelompokId: activeRole !== 'kelompok' ? kelompokId : undefined,
    });
  }, [
    jamaahList,
    sessions,
    startDate,
    endDate,
    jenjang,
    tingkatSambung,
    gender,
    activeRole,
    desaId,
    kelompokId,
  ]);

  const reportAnalytics = useMemo(() => {
    return computeAttendanceAnalytics(jamaahList, sessions, {
      activeRole,
      desaList,
      kelompokList,
      activeDesaId,
      filter: {
        startDate,
        endDate,
        jenjang,
        tingkatSambung,
        gender,
        desaId: activeRole === 'daerah' ? desaId : undefined,
        kelompokId: activeRole !== 'kelompok' ? kelompokId : undefined,
      },
    });
  }, [
    jamaahList,
    sessions,
    activeRole,
    desaList,
    kelompokList,
    activeDesaId,
    startDate,
    endDate,
    jenjang,
    tingkatSambung,
    gender,
    desaId,
    kelompokId,
  ]);

  const kelompokSummaries = useMemo(() => {
    if (activeRole === 'kelompok') return [];
    const targetGroups =
      kelompokId !== 'Semua'
        ? scopedKelompokList.filter((k) => k.id === kelompokId)
        : scopedKelompokList;
    return computeGroupAttendanceSummaries(
      reportRows,
      targetGroups.map((k) => ({
        id: k.id,
        kode: k.kode,
        nama: k.nama,
        parent_nama: desaMap.get(k.desa_id)?.nama,
      })),
      'kelompok'
    );
  }, [activeRole, kelompokId, scopedKelompokList, reportRows, desaMap]);

  const desaSummaries = useMemo(() => {
    if (activeRole !== 'daerah') return [];
    const targetDesa =
      desaId !== 'Semua' ? desaList.filter((d) => d.id === desaId) : desaList;
    return computeGroupAttendanceSummaries(
      reportRows,
      targetDesa.map((d) => ({ id: d.id, kode: d.kode, nama: d.nama })),
      'desa'
    );
  }, [activeRole, desaId, desaList, reportRows]);

  const filteredSessions = useMemo(() => {
    const selectedKlpDesaId =
      kelompokId !== 'Semua' ? kelompokMap.get(kelompokId)?.desa_id : undefined;

    return sessions
      .filter((s) => {
        if (startDate && s.tanggal < startDate) return false;
        if (endDate && s.tanggal > endDate) return false;
        if (jenjang !== 'Semua' && s.kategori !== jenjang) return false;
        if (
          tingkatSambung !== 'Semua' &&
          s.tingkat_sambung !== tingkatSambung
        ) {
          return false;
        }
        if (activeRole === 'daerah' && desaId !== 'Semua') {
          if (
            (s.tingkat_sambung === 'Kelompok' || s.tingkat_sambung === 'Desa') &&
            s.desa_id !== desaId
          ) {
            return false;
          }
        }
        if (activeRole !== 'kelompok' && kelompokId !== 'Semua') {
          if (
            s.tingkat_sambung === 'Kelompok' &&
            s.kelompok_id !== kelompokId
          ) {
            return false;
          }
          if (
            s.tingkat_sambung === 'Desa' &&
            selectedKlpDesaId &&
            s.desa_id !== selectedKlpDesaId
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [
    sessions,
    startDate,
    endDate,
    jenjang,
    tingkatSambung,
    activeRole,
    desaId,
    kelompokId,
    kelompokMap,
  ]);

  const matchingSessionCount = filteredSessions.length;

  const kelompokSambungStatsMap = useMemo(() => {
    const map = new Map<
      string,
      { klpCount: number; klpRate: number; desaCount: number; desaRate: number }
    >();
    if (activeRole === 'kelompok') return map;

    for (const klp of scopedKelompokList) {
      const memberIds = new Set(
        jamaahList.filter((j) => j.kelompok_id === klp.id).map((j) => j.id)
      );
      const klpSessions = filteredSessions.filter(
        (s) => s.tingkat_sambung === 'Kelompok' && s.kelompok_id === klp.id
      );
      const klpTarget = klpSessions.reduce(
        (sum, s) => sum + s.target_jamaah_ids.length,
        0
      );
      const klpHadir = klpSessions.reduce(
        (sum, s) => sum + s.present_jamaah_ids.length,
        0
      );
      const klpRate =
        klpTarget > 0 ? Math.round((klpHadir / klpTarget) * 100) : 0;

      const desaSessions = filteredSessions.filter(
        (s) => s.tingkat_sambung === 'Desa' && s.desa_id === klp.desa_id
      );
      let desaTarget = 0;
      let desaHadir = 0;
      for (const s of desaSessions) {
        for (const id of s.target_jamaah_ids) {
          if (memberIds.has(id)) {
            desaTarget += 1;
            if (s.present_jamaah_ids.includes(id)) desaHadir += 1;
          }
        }
      }
      const desaRate =
        desaTarget > 0 ? Math.round((desaHadir / desaTarget) * 100) : 0;

      map.set(klp.id, {
        klpCount: klpSessions.length,
        klpRate,
        desaCount: desaSessions.length,
        desaRate,
      });
    }
    return map;
  }, [activeRole, scopedKelompokList, jamaahList, filteredSessions]);

  const averagePct = useMemo(() => {
    const activeRows = reportRows.filter((r) => r.total_pertemuan > 0);
    if (activeRows.length === 0) return 0;
    const sum = activeRows.reduce((acc, r) => acc + r.persentase, 0);
    return Math.round(sum / activeRows.length);
  }, [reportRows]);

  const handleExportCsv = () => {
    const klpNameMap = new Map(kelompokList.map((k) => [k.id, k.nama]));
    const csv = generateAttendanceCsv(reportRows, klpNameMap);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rekap-kehadiran-${activeRole}-${startDate || 'awal'}-sd-${
      endDate || 'akhir'
    }.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const pageHeading =
    activeRole === 'desa'
      ? 'Laporan Kehadiran Desa'
      : activeRole === 'daerah'
      ? 'Laporan Kehadiran Daerah'
      : 'Laporan Rekapitulasi Kehadiran';

  const handleExportPdf = () => {
    const selectedDesaNama =
      desaId === 'Semua' ? 'Semua Desa' : desaMap.get(desaId)?.nama || desaId;
    const selectedKlpNama =
      kelompokId === 'Semua'
        ? 'Semua Kelompok'
        : kelompokMap.get(kelompokId)?.nama || kelompokId;

    exportAttendancePdf({
      pageHeading,
      scopeTitle,
      activeRole,
      startDate,
      endDate,
      jenjang,
      gender,
      tingkatSambung,
      desaFilterLabel: selectedDesaNama,
      kelompokFilterLabel: selectedKlpNama,
      matchingSessionCount,
      averagePct,
      reportAnalytics,
      desaSummaries,
      kelompokSummaries,
      reportRows,
      filteredSessions,
      desaMap,
      kelompokMap,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-medium text-[#14533D] mb-1">
            Evaluasi Kehadiran · {scopeTitle}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#11221B]">
            {pageHeading}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DCE5E0] bg-white hover:bg-[#F6F8F7] text-sm font-medium text-[#11221B] cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-[#14533D]" />
            <span>Cetak PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#14533D] hover:bg-[#0F3D2E] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" />
            <span>Simpan PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <section
        aria-label="Filter Laporan"
        className="bg-white border border-[#DCE5E0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4 no-print"
      >
        <div>
          <label
            htmlFor="laporan-start"
            className="block text-xs font-semibold text-[#11221B] mb-1.5"
          >
            Tanggal Mulai
          </label>
          <input
            id="laporan-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
          />
        </div>

        <div>
          <label
            htmlFor="laporan-end"
            className="block text-xs font-semibold text-[#11221B] mb-1.5"
          >
            Tanggal Selesai
          </label>
          <input
            id="laporan-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
          />
        </div>

        {activeRole === 'daerah' && (
          <div>
            <label
              htmlFor="laporan-desa"
              className="block text-xs font-semibold text-[#11221B] mb-1.5"
            >
              Desa
            </label>
            <select
              id="laporan-desa"
              value={desaId}
              onChange={(e) => handleDesaChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
            >
              <option value="Semua">Semua Desa</option>
              {desaList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama}
                </option>
              ))}
            </select>
          </div>
        )}

        {activeRole !== 'kelompok' && (
          <div>
            <label
              htmlFor="laporan-kelompok"
              className="block text-xs font-semibold text-[#11221B] mb-1.5"
            >
              Kelompok
            </label>
            <select
              id="laporan-kelompok"
              value={kelompokId}
              onChange={(e) => setKelompokId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
            >
              <option value="Semua">Semua Kelompok</option>
              {scopedKelompokList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor="laporan-jenjang"
            className="block text-xs font-semibold text-[#11221B] mb-1.5"
          >
            Jenjang / Kategori
          </label>
          <select
            id="laporan-jenjang"
            value={jenjang}
            onChange={(e) =>
              setJenjang(e.target.value as 'Semua' | PengajianCategory)
            }
            className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
          >
            <option value="Semua">Semua Jenjang</option>
            {PENGAJIAN_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="laporan-gender"
            className="block text-xs font-semibold text-[#11221B] mb-1.5"
          >
            Jenis Kelamin
          </label>
          <select
            id="laporan-gender"
            value={gender}
            onChange={(e) => setGender(e.target.value as 'Semua' | Gender)}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
          >
            <option value="Semua">Semua Kelamin</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="laporan-tingkat"
            className="block text-xs font-semibold text-[#11221B] mb-1.5"
          >
            Tingkat Sambung
          </label>
          <select
            id="laporan-tingkat"
            value={tingkatSambung}
            onChange={(e) =>
              setTingkatSambung(e.target.value as 'Semua' | TingkatSambung)
            }
            className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
          >
            <option value="Semua">Semua Tingkat</option>
            {TINGKAT_SAMBUNG_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Grafik Analisis Kehadiran Terfilter */}
      <AttendanceAnalyticsSection
        analytics={reportAnalytics}
        activeRole={activeRole}
        title="Grafik & Analisis Kehadiran"
        subtitle="Visualisasi otomatis sesuai periode, wilayah, jenjang, gender, dan tingkat sambung yang dipilih"
        onPrintReport={() => window.print()}
        onExportPdf={handleExportPdf}
      />

      {/* Rekap Persentase Wilayah (Desa & Daerah) */}
      {activeRole === 'daerah' && desaSummaries.length > 0 && (
        <section
          aria-label="Perbandingan Keaktifan antar Desa"
          className="bg-white border border-[#DCE5E0] rounded-xl p-5 space-y-4 print-container"
        >
          <div className="flex items-center justify-between border-b border-[#EBF0ED] pb-3">
            <div>
              <h2 className="text-base font-semibold text-[#11221B]">
                Perbandingan Keaktifan antar Desa
              </h2>
              <p className="text-xs text-[#52665E]">
                Persentase kehadiran agregat berdasarkan filter periode dan
                tingkat sambung aktif
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {desaSummaries.map((item) => (
              <div
                key={item.group_id}
                className="p-4 rounded-lg bg-[#F6F8F7] border border-[#EBF0ED] space-y-2"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-sm text-[#11221B]">
                    {item.nama}
                  </span>
                  <span className="font-mono text-base font-bold text-[#0F3D2E] tabular-nums">
                    {item.persentase_rata_rata}%
                  </span>
                </div>
                <div className="w-full h-2 bg-[#E2EAE5] rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-[#14533D] rounded-sm"
                    style={{ width: `${item.persentase_rata_rata}%` }}
                  />
                </div>
                <div className="text-[11px] font-mono text-[#52665E] tabular-nums">
                  {item.total_jamaah} peserta · {item.total_hadir}/
                  {item.total_slot} kehadiran tercatat
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeRole !== 'kelompok' && kelompokSummaries.length > 0 && (
        <section
          aria-label="Rekap Persentase Kehadiran per Kelompok"
          className="bg-white border border-[#DCE5E0] rounded-xl p-5 space-y-3 print-container"
        >
          <div className="border-b border-[#EBF0ED] pb-3">
            <h2 className="text-base font-semibold text-[#11221B]">
              Rekap Persentase Kehadiran per Kelompok
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#DCE5E0] bg-[#F6F8F7] text-xs font-semibold text-[#52665E]">
                  <th className="py-2.5 px-3">Kelompok</th>
                  {activeRole === 'daerah' && (
                    <th className="py-2.5 px-3">Desa</th>
                  )}
                  <th className="py-2.5 px-3 text-right">Peserta Wajib</th>
                  <th className="py-2.5 px-3">Tingkat Sambung</th>
                  <th className="py-2.5 px-3 text-right">Hadir / Slot</th>
                  <th className="py-2.5 px-3 text-right">Rata-rata Hadir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0]">
                {kelompokSummaries.map((row) => {
                  const sStat = kelompokSambungStatsMap.get(row.group_id);
                  return (
                  <tr key={row.group_id} className="hover:bg-[#F9FBFA]">
                    <td className="py-2.5 px-3">
                      <span className="font-semibold text-[#11221B]">
                        {row.nama}
                      </span>{' '}
                      <span className="font-mono text-[11px] text-[#6B7E76]">
                        ({row.kode})
                      </span>
                    </td>
                    {activeRole === 'daerah' && (
                      <td className="py-2.5 px-3 text-xs text-[#52665E]">
                        {row.parent_nama || '-'}
                      </td>
                    )}
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {row.total_jamaah}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs tabular-nums">
                      <div className="text-[#0F3D2E] font-semibold">
                        Klp: {sStat?.klpCount ?? 0} sesi
                        {(sStat?.klpCount ?? 0) > 0 ? ` (${sStat?.klpRate}%)` : ''}
                      </div>
                      <div className="text-[11px] text-[#52665E]">
                        Desa: {sStat?.desaCount ?? 0} sesi
                        {(sStat?.desaCount ?? 0) > 0 ? ` (${sStat?.desaRate}%)` : ''}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs text-[#52665E] tabular-nums">
                      {row.total_hadir} / {row.total_slot}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                      <span
                        className={
                          row.total_slot === 0
                            ? 'text-[#6B7E76]'
                            : row.persentase_rata_rata >= 75
                            ? 'text-[#14533D]'
                            : row.persentase_rata_rata >= 50
                            ? 'text-[#D97706]'
                            : 'text-red-700'
                        }
                      >
                        {row.persentase_rata_rata}%
                      </span>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Daftar Sesi Pengajian Tercatat (Kelompok / Desa / Daerah) */}
      {filteredSessions.length > 0 && (
        <section
          aria-label="Daftar Sesi Pengajian Tercatat"
          className="bg-white border border-[#DCE5E0] rounded-xl p-5 space-y-3 print-container"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#EBF0ED] pb-3">
            <div>
              <h2 className="text-base font-semibold text-[#11221B]">
                Daftar Sesi Pengajian Tercatat (Kelompok / Desa / Daerah)
              </h2>
              <p className="text-xs text-[#52665E]">
                Ringkasan per sesi pengajian yang masuk dalam cakupan laporan ini
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-[#0F3D2E] tabular-nums">
              {filteredSessions.length} sesi
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#DCE5E0] bg-[#F6F8F7] text-xs font-semibold text-[#52665E]">
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Kategori</th>
                  <th className="py-2.5 px-3">Tingkat Sambung</th>
                  <th className="py-2.5 px-3">Wilayah</th>
                  <th className="py-2.5 px-3 text-right">Hadir</th>
                  <th className="py-2.5 px-3 text-right">Sakit</th>
                  <th className="py-2.5 px-3 text-right">Ijin</th>
                  <th className="py-2.5 px-3 text-right">Alfa</th>
                  <th className="py-2.5 px-3 text-right">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0]">
                {filteredSessions.map((sess) => {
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
                      : 'Daerah Surabaya Utara';

                  let sHadir = 0;
                  let sSakit = 0;
                  let sIjin = 0;
                  let sAlfa = 0;
                  for (const jid of sess.target_jamaah_ids) {
                    const st = getSessionAttendanceStatus(sess, jid);
                    if (st === 'Hadir') sHadir++;
                    else if (st === 'Sakit') sSakit++;
                    else if (st === 'Ijin') sIjin++;
                    else sAlfa++;
                  }
                  const total = sess.target_jamaah_ids.length;
                  const pct =
                    total > 0 ? Math.round((sHadir / total) * 100) : 0;

                  return (
                    <tr key={sess.id} className="hover:bg-[#F9FBFA]">
                      <td className="py-2.5 px-3 font-mono text-xs text-[#11221B] tabular-nums whitespace-nowrap">
                        {formatTanggalIndonesia(sess.tanggal)}
                      </td>
                      <td className="py-2.5 px-3 text-xs font-semibold text-[#0F3D2E] whitespace-nowrap">
                        {sess.kategori}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-[#3E524A] whitespace-nowrap">
                        Sambung {sess.tingkat_sambung}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-[#11221B]">
                        {wilayahLabel}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs font-semibold text-[#14533D] tabular-nums">
                        {sHadir}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs text-sky-700 tabular-nums">
                        {sSakit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs text-amber-700 tabular-nums">
                        {sIjin}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs text-red-700 tabular-nums">
                        {sAlfa}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs font-bold text-[#0F3D2E] tabular-nums">
                        {pct}% ({sHadir}/{total})
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Print Header & Detailed Jama'ah Table */}
      <div className="bg-white border border-[#DCE5E0] rounded-xl p-5 print-container">
        <div className="hidden print:block mb-4 pb-3 border-b border-black">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#14533D]">
            SatuData Surabaya Utara
          </p>
          <h2 className="text-xl font-bold">
            {pageHeading} — {scopeTitle}
          </h2>
          <p className="text-xs mt-1">
            Periode: {formatTanggalIndonesia(startDate)} s/d{' '}
            {formatTanggalIndonesia(endDate)} · Jenjang: {jenjang} · Gender:{' '}
            {gender} · Tingkat: {tingkatSambung}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EBF0ED] text-sm">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-[#52665E]">
            <span>
              Periode:{' '}
              <strong className="text-[#11221B] font-mono tabular-nums">
                {formatTanggalIndonesia(startDate)} –{' '}
                {formatTanggalIndonesia(endDate)}
              </strong>
            </span>
            <span>
              Pertemuan Tercatat:{' '}
              <strong className="text-[#0F3D2E] font-mono tabular-nums">
                {matchingSessionCount} sesi
              </strong>
            </span>
            <span>
              Rata-rata Kehadiran:{' '}
              <strong className="text-[#0F3D2E] font-mono tabular-nums">
                {averagePct}%
              </strong>
            </span>
          </div>
          <div className="text-xs font-mono text-[#6B7E76] tabular-nums shrink-0">
            {reportRows.length} jama&apos;ah ditampilkan
          </div>
        </div>

        {/* Desktop & Print Table */}
        <div className="hidden md:block print:block overflow-x-auto mt-2">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCE5E0] text-xs font-semibold text-[#52665E]">
                <th className="py-3 px-3 w-12">No</th>
                <th className="py-3 px-3">Nama Jama&apos;ah</th>
                {activeRole !== 'kelompok' && (
                  <th className="py-3 px-3">
                    {activeRole === 'daerah' ? 'Desa / Kelompok' : 'Kelompok'}
                  </th>
                )}
                <th className="py-3 px-3">Gender</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Total Pertemuan</th>
                <th className="py-3 px-3 text-right">Jumlah Hadir</th>
                <th className="py-3 px-3 text-right">Sakit</th>
                <th className="py-3 px-3 text-right">Ijin</th>
                <th className="py-3 px-3 text-right">Alfa</th>
                <th className="py-3 px-3 text-right">Persentase (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F0] text-sm">
              {reportRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={activeRole !== 'kelompok' ? 11 : 10}
                    className="py-10 text-center text-[#52665E]"
                  >
                    Belum ada data peserta untuk filter yang dipilih.
                  </td>
                </tr>
              ) : (
                reportRows.map((row, idx) => {
                  const klpName =
                    kelompokMap.get(row.kelompok_id)?.nama ||
                    row.kelompok_kode;
                  const desaName = desaMap.get(row.desa_id)?.nama || '-';
                  return (
                    <tr key={row.jamaah_id} className="hover:bg-[#F9FBFA]">
                      <td className="py-3 px-3 font-mono text-xs text-[#6B7E76] tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-[#11221B]">
                          {row.nama_lengkap}
                        </div>
                        <div className="text-xs font-mono text-[#6B7E76] tabular-nums">
                          {row.nij}
                        </div>
                      </td>
                      {activeRole !== 'kelompok' && (
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="text-xs font-medium text-[#11221B]">
                            {klpName}
                          </div>
                          {activeRole === 'daerah' && (
                            <div className="text-[11px] text-[#6B7E76]">
                              {desaName}
                            </div>
                          )}
                        </td>
                      )}
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        <span
                          className={
                            row.jenis_kelamin === 'Perempuan'
                              ? 'text-rose-700 font-medium'
                              : 'text-emerald-800 font-medium'
                          }
                        >
                          {row.jenis_kelamin}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs font-medium text-[#0F3D2E]">
                        {row.status_jenjang}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        {row.total_pertemuan}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-[#14533D] tabular-nums">
                        {row.jumlah_hadir}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-sky-700 tabular-nums">
                        {row.jumlah_sakit}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-amber-700 tabular-nums">
                        {row.jumlah_ijin}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-red-700 tabular-nums">
                        {row.jumlah_alfa}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums">
                        <span
                          className={
                            row.total_pertemuan === 0
                              ? 'text-[#6B7E76]'
                              : row.persentase >= 75
                              ? 'text-[#14533D]'
                              : row.persentase >= 50
                              ? 'text-[#D97706]'
                              : 'text-red-700'
                          }
                        >
                          {row.persentase}%
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile List */}
        <div className="md:hidden print:hidden divide-y divide-[#EEF3F0] mt-2">
          {reportRows.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#52665E]">
              Belum ada data peserta untuk filter yang dipilih.
            </p>
          ) : (
            reportRows.map((row) => {
              const klpName =
                kelompokMap.get(row.kelompok_id)?.nama || row.kelompok_kode;
              return (
                <div key={row.jamaah_id} className="py-3.5 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium text-sm text-[#11221B]">
                      {row.nama_lengkap}
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#14533D] tabular-nums">
                      {row.persentase}%
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-[#52665E] font-mono tabular-nums">
                    <span>
                      {row.nij}
                      {activeRole !== 'kelompok' ? ` · ${klpName}` : ''} ·{' '}
                      {row.status_jenjang}
                    </span>
                    <span>
                      Hadir {row.jumlah_hadir}/{row.total_pertemuan} · Sakit{' '}
                      {row.jumlah_sakit} · Ijin {row.jumlah_ijin} · Alfa{' '}
                      {row.jumlah_alfa}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

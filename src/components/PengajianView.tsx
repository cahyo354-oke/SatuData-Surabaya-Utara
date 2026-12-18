import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileBarChart2,
} from 'lucide-react';
import {
  AttendanceSession,
  AttendanceStatus,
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
  calculateAge,
  filterPengajianParticipants,
  formatTanggalIndonesia,
  getEffectiveJenjang,
  getSessionAttendanceStatus,
} from '../utils/jamaahLogic';

interface PengajianViewProps {
  activeRole: RoleLevel;
  scopeTitle: string;
  jamaahList: JamaahRecord[];
  sessions: AttendanceSession[];
  desaList: DesaEntity[];
  kelompokList: KelompokEntity[];
  activeDesaId: string;
  activeKelompokId: string;
  onSaveSession: (session: {
    tanggal: string;
    kategori: PengajianCategory;
    tingkat_sambung: TingkatSambung;
    desa_id?: string;
    kelompok_id?: string;
    target_jamaah_ids: string[];
    present_jamaah_ids: string[];
    status_by_jamaah: Record<string, AttendanceStatus>;
    catatan: string;
  }) => void;
  onOpenLaporan?: () => void;
}

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const PengajianView: React.FC<PengajianViewProps> = ({
  activeRole,
  scopeTitle,
  jamaahList,
  sessions,
  desaList,
  kelompokList,
  activeDesaId,
  activeKelompokId,
  onSaveSession,
  onOpenLaporan,
}) => {
  const defaultTingkat: TingkatSambung =
    activeRole === 'daerah'
      ? 'Daerah'
      : activeRole === 'desa'
      ? 'Desa'
      : 'Kelompok';

  const [kategori, setKategori] = useState<PengajianCategory>('Remaja');
  const [tingkatSambung, setTingkatSambung] =
    useState<TingkatSambung>(defaultTingkat);
  const [tanggal, setTanggal] = useState<string>(getTodayIsoDate);
  const [catatan, setCatatan] = useState('');
  const [statusByJamaah, setStatusByJamaah] = useState<
    Record<string, AttendanceStatus>
  >({});
  const [successMessage, setSuccessMessage] = useState('');

  // Lightweight view filters for panitia (Desa/Kelompok + Gender)
  const [filterDesaId, setFilterDesaId] = useState<string>('Semua');
  const [filterKelompokId, setFilterKelompokId] = useState<string>('Semua');
  const [filterGender, setFilterGender] = useState<'Semua' | Gender>('Semua');

  // History viewer filters (for viewing Kelompok / Desa / Daerah pengajian records)
  const [historyTingkatFilter, setHistoryTingkatFilter] = useState<
    'Semua' | TingkatSambung
  >('Semua');
  const [historyDesaFilter, setHistoryDesaFilter] = useState<string>('Semua');
  const [historyKelompokFilter, setHistoryKelompokFilter] =
    useState<string>('Semua');
  const [historyKategoriFilter, setHistoryKategoriFilter] = useState<
    'Semua' | PengajianCategory
  >('Semua');
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(
    null
  );

  useEffect(() => {
    setTingkatSambung(defaultTingkat);
    setFilterDesaId('Semua');
    setFilterKelompokId('Semua');
    setFilterGender('Semua');
    setHistoryTingkatFilter('Semua');
    setHistoryDesaFilter('Semua');
    setHistoryKelompokFilter('Semua');
    setHistoryKategoriFilter('Semua');
    setExpandedSessionId(null);
  }, [activeRole, defaultTingkat]);

  const desaMap = useMemo(
    () => new Map(desaList.map((d) => [d.id, d])),
    [desaList]
  );
  const kelompokMap = useMemo(
    () => new Map(kelompokList.map((k) => [k.id, k])),
    [kelompokList]
  );
  const jamaahMap = useMemo(
    () => new Map(jamaahList.map((j) => [j.id, j])),
    [jamaahList]
  );

  const availableKelompokOptions = useMemo(() => {
    if (activeRole === 'desa') {
      return kelompokList.filter((k) => k.desa_id === activeDesaId);
    }
    if (activeRole === 'daerah') {
      if (filterDesaId !== 'Semua') {
        return kelompokList.filter((k) => k.desa_id === filterDesaId);
      }
      return kelompokList;
    }
    return [];
  }, [activeRole, activeDesaId, filterDesaId, kelompokList]);

  const availableTingkatOptions = useMemo<TingkatSambung[]>(() => {
    if (activeRole === 'daerah') return ['Daerah', 'Desa', 'Kelompok'];
    if (activeRole === 'desa') return ['Desa', 'Kelompok'];
    return [...TINGKAT_SAMBUNG_OPTIONS];
  }, [activeRole]);

  const handleTingkatChange = (nextTingkat: TingkatSambung) => {
    setSuccessMessage('');
    setTingkatSambung(nextTingkat);
    if (nextTingkat === 'Desa' && activeRole === 'daerah') {
      if (filterDesaId === 'Semua' && desaList.length > 0) {
        setFilterDesaId(desaList[0].id);
      }
      setFilterKelompokId('Semua');
    } else if (nextTingkat === 'Kelompok' && activeRole !== 'kelompok') {
      const candidateDesaId =
        activeRole === 'desa'
          ? activeDesaId
          : filterDesaId !== 'Semua'
          ? filterDesaId
          : desaList[0]?.id;
      if (activeRole === 'daerah' && filterDesaId === 'Semua' && candidateDesaId) {
        setFilterDesaId(candidateDesaId);
      }
      const klpCandidates = candidateDesaId
        ? kelompokList.filter((k) => k.desa_id === candidateDesaId)
        : kelompokList;
      if (
        filterKelompokId === 'Semua' ||
        !klpCandidates.some((k) => k.id === filterKelompokId)
      ) {
        setFilterKelompokId(klpCandidates[0]?.id || 'Semua');
      }
    }
  };

  const handleDesaFilterChange = (newDesaId: string) => {
    setFilterDesaId(newDesaId);
    if (
      newDesaId !== 'Semua' &&
      filterKelompokId !== 'Semua' &&
      kelompokMap.get(filterKelompokId)?.desa_id !== newDesaId
    ) {
      const nextInDesa = kelompokList.filter((k) => k.desa_id === newDesaId);
      setFilterKelompokId(
        tingkatSambung === 'Kelompok' ? nextInDesa[0]?.id || 'Semua' : 'Semua'
      );
    }
  };

  const effectiveTargetDesaId = useMemo(() => {
    if (activeRole === 'desa') return activeDesaId;
    if (activeRole === 'daerah') {
      if (filterDesaId !== 'Semua') return filterDesaId;
      if (filterKelompokId !== 'Semua') {
        return kelompokMap.get(filterKelompokId)?.desa_id || desaList[0]?.id;
      }
      return desaList[0]?.id;
    }
    return kelompokMap.get(activeKelompokId)?.desa_id || activeDesaId;
  }, [
    activeRole,
    activeDesaId,
    activeKelompokId,
    filterDesaId,
    filterKelompokId,
    kelompokMap,
    desaList,
  ]);

  const effectiveTargetKelompokId = useMemo(() => {
    if (activeRole === 'kelompok') return activeKelompokId;
    if (filterKelompokId !== 'Semua') return filterKelompokId;
    return availableKelompokOptions[0]?.id;
  }, [activeRole, activeKelompokId, filterKelompokId, availableKelompokOptions]);

  // Semua jama'ah di ruang lingkup aktif yang sesuai kategori jenjang & target tingkat sambung terpilih
  const matchingJamaah = useMemo(() => {
    return jamaahList
      .filter((item) => {
        if (getEffectiveJenjang(item) !== kategori) return false;
        if (activeRole !== 'kelompok') {
          if (tingkatSambung === 'Kelompok' && effectiveTargetKelompokId) {
            return item.kelompok_id === effectiveTargetKelompokId;
          }
          if (tingkatSambung === 'Desa' && effectiveTargetDesaId) {
            return item.desa_id === effectiveTargetDesaId;
          }
        }
        return true;
      })
      .sort((a, b) => a.nama_lengkap.localeCompare(b.nama_lengkap, 'id'));
  }, [
    jamaahList,
    kategori,
    activeRole,
    tingkatSambung,
    effectiveTargetKelompokId,
    effectiveTargetDesaId,
  ]);

  // Daftar peserta yang sedang ditampilkan di checklist (setelah filter Desa / Kelompok / Gender opsional)
  const visibleJamaah = useMemo(() => {
    return filterPengajianParticipants(matchingJamaah, {
      activeRole,
      filterDesaId,
      filterKelompokId,
      filterGender,
    });
  }, [matchingJamaah, activeRole, filterDesaId, filterKelompokId, filterGender]);

  // Cek apakah sudah ada sesi tersimpan pada tanggal + kategori + tingkat + scope yang sama
  const existingSession = useMemo(() => {
    return sessions.find((s) => {
      if (
        s.tanggal !== tanggal ||
        s.kategori !== kategori ||
        s.tingkat_sambung !== tingkatSambung
      ) {
        return false;
      }
      if (tingkatSambung === 'Kelompok') {
        return s.kelompok_id === effectiveTargetKelompokId;
      }
      if (tingkatSambung === 'Desa') {
        return s.desa_id === effectiveTargetDesaId;
      }
      return true;
    });
  }, [
    sessions,
    tanggal,
    kategori,
    tingkatSambung,
    effectiveTargetKelompokId,
    effectiveTargetDesaId,
  ]);

  const selectionKey = `${tanggal}|${kategori}|${tingkatSambung}|${effectiveTargetDesaId || ''}|${effectiveTargetKelompokId || ''}`;
  const prevSelectionKeyRef = useRef<string>(selectionKey);

  useEffect(() => {
    if (prevSelectionKeyRef.current !== selectionKey) {
      prevSelectionKeyRef.current = selectionKey;
      setSuccessMessage('');
    }
    const nextMap: Record<string, AttendanceStatus> = {};
    if (existingSession) {
      for (const j of matchingJamaah) {
        nextMap[j.id] = getSessionAttendanceStatus(existingSession, j.id);
      }
      setStatusByJamaah(nextMap);
      setCatatan(existingSession.catatan ?? '');
    } else {
      for (const j of matchingJamaah) {
        nextMap[j.id] = 'Alfa';
      }
      setStatusByJamaah(nextMap);
      setCatatan('');
    }
  }, [existingSession, matchingJamaah, selectionKey]);

  const totalPeserta = matchingJamaah.length;
  const presentIds = useMemo(
    () =>
      matchingJamaah
        .filter((j) => statusByJamaah[j.id] === 'Hadir')
        .map((j) => j.id),
    [matchingJamaah, statusByJamaah]
  );
  const jumlahHadir = presentIds.length;
  const jumlahSakit = useMemo(
    () =>
      matchingJamaah.filter((j) => statusByJamaah[j.id] === 'Sakit').length,
    [matchingJamaah, statusByJamaah]
  );
  const jumlahIjin = useMemo(
    () => matchingJamaah.filter((j) => statusByJamaah[j.id] === 'Ijin').length,
    [matchingJamaah, statusByJamaah]
  );
  const jumlahAlfa = useMemo(
    () =>
      matchingJamaah.filter((j) => {
        const st = statusByJamaah[j.id] || 'Alfa';
        return st === 'Alfa';
      }).length,
    [matchingJamaah, statusByJamaah]
  );

  const visibleIds = useMemo(
    () => visibleJamaah.map((j) => j.id),
    [visibleJamaah]
  );
  const allVisibleChecked =
    visibleIds.length > 0 &&
    visibleIds.every((id) => statusByJamaah[id] === 'Hadir');

  const setParticipantStatus = (id: string, status: AttendanceStatus) => {
    setSuccessMessage('');
    setStatusByJamaah((prev) => ({
      ...prev,
      [id]: status,
    }));
  };

  const toggleParticipant = (id: string) => {
    setSuccessMessage('');
    setStatusByJamaah((prev) => ({
      ...prev,
      [id]: prev[id] === 'Hadir' ? 'Alfa' : 'Hadir',
    }));
  };

  const handleToggleAllVisible = () => {
    setSuccessMessage('');
    setStatusByJamaah((prev) => {
      const next = { ...prev };
      const targetStatus: AttendanceStatus = allVisibleChecked
        ? 'Alfa'
        : 'Hadir';
      for (const id of visibleIds) {
        next[id] = targetStatus;
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tanggal) return;
    const normalizedMap: Record<string, AttendanceStatus> = {};
    for (const j of matchingJamaah) {
      normalizedMap[j.id] = statusByJamaah[j.id] || 'Alfa';
    }
    onSaveSession({
      tanggal,
      kategori,
      tingkat_sambung: tingkatSambung,
      desa_id: tingkatSambung === 'Daerah' ? undefined : effectiveTargetDesaId,
      kelompok_id:
        tingkatSambung === 'Kelompok' ? effectiveTargetKelompokId : undefined,
      target_jamaah_ids: matchingJamaah.map((j) => j.id),
      present_jamaah_ids: presentIds,
      status_by_jamaah: normalizedMap,
      catatan: catatan.trim(),
    });
    const targetName =
      tingkatSambung === 'Kelompok' && effectiveTargetKelompokId
        ? ` (${kelompokMap.get(effectiveTargetKelompokId)?.nama || 'Kelompok'})`
        : tingkatSambung === 'Desa' && effectiveTargetDesaId
        ? ` (${desaMap.get(effectiveTargetDesaId)?.nama || 'Desa'})`
        : '';
    setSuccessMessage(
      `Presensi ${kategori} (Sambung ${tingkatSambung}${targetName}) tanggal ${formatTanggalIndonesia(
        tanggal
      )} berhasil disimpan: ${jumlahHadir} hadir, ${jumlahSakit} sakit, ${jumlahIjin} ijin, ${jumlahAlfa} alfa dari ${totalPeserta} peserta.`
    );
  };

  const historyKelompokOptions = useMemo(() => {
    if (activeRole === 'desa') {
      return kelompokList.filter((k) => k.desa_id === activeDesaId);
    }
    if (activeRole === 'daerah') {
      if (historyDesaFilter !== 'Semua') {
        return kelompokList.filter((k) => k.desa_id === historyDesaFilter);
      }
      return kelompokList;
    }
    return [];
  }, [activeRole, activeDesaId, historyDesaFilter, kelompokList]);

  const roleScopedSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (activeRole === 'kelompok') {
        return (
          s.tingkat_sambung === 'Kelompok' &&
          s.kelompok_id === activeKelompokId
        );
      }
      if (activeRole === 'desa') {
        return (
          s.desa_id === activeDesaId &&
          (s.tingkat_sambung === 'Desa' || s.tingkat_sambung === 'Kelompok')
        );
      }
      return true;
    });
  }, [sessions, activeRole, activeKelompokId, activeDesaId]);

  const tingkatSambungSummary = useMemo(() => {
    const tiers: TingkatSambung[] =
      activeRole === 'daerah'
        ? ['Daerah', 'Desa', 'Kelompok']
        : activeRole === 'desa'
        ? ['Desa', 'Kelompok']
        : ['Kelompok'];
    return tiers.map((tier) => {
      const matching = roleScopedSessions.filter(
        (s) => s.tingkat_sambung === tier
      );
      let hadir = 0;
      let target = 0;
      for (const s of matching) {
        hadir += s.present_jamaah_ids.length;
        target += s.target_jamaah_ids.length;
      }
      return {
        tingkat: tier,
        sessionCount: matching.length,
        hadir,
        target,
        persentase: target > 0 ? Math.round((hadir / target) * 100) : 0,
      };
    });
  }, [activeRole, roleScopedSessions]);

  const kelompokSambungSummary = useMemo(() => {
    if (activeRole === 'kelompok') return [];
    const targetKelompoks = kelompokList.filter((k) => {
      if (activeRole === 'desa') return k.desa_id === activeDesaId;
      if (historyDesaFilter !== 'Semua') return k.desa_id === historyDesaFilter;
      return true;
    });

    return targetKelompoks.map((klp) => {
      const memberIdSet = new Set(
        jamaahList.filter((j) => j.kelompok_id === klp.id).map((j) => j.id)
      );

      const klpSessions = roleScopedSessions.filter(
        (s) => s.tingkat_sambung === 'Kelompok' && s.kelompok_id === klp.id
      );
      let klpHadir = 0;
      let klpTarget = 0;
      for (const s of klpSessions) {
        klpHadir += s.present_jamaah_ids.length;
        klpTarget += s.target_jamaah_ids.length;
      }

      const desaSessions = roleScopedSessions.filter(
        (s) => s.tingkat_sambung === 'Desa' && s.desa_id === klp.desa_id
      );
      let desaHadir = 0;
      let desaTarget = 0;
      for (const s of desaSessions) {
        for (const id of s.target_jamaah_ids) {
          if (memberIdSet.has(id)) {
            desaTarget += 1;
            if (s.present_jamaah_ids.includes(id)) desaHadir += 1;
          }
        }
      }

      const daerahSessions = roleScopedSessions.filter(
        (s) => s.tingkat_sambung === 'Daerah'
      );
      let daerahHadir = 0;
      let daerahTarget = 0;
      for (const s of daerahSessions) {
        for (const id of s.target_jamaah_ids) {
          if (memberIdSet.has(id)) {
            daerahTarget += 1;
            if (s.present_jamaah_ids.includes(id)) daerahHadir += 1;
          }
        }
      }

      return {
        klp,
        desaNama: desaMap.get(klp.desa_id)?.nama || '-',
        klpSessionCount: klpSessions.length,
        klpRate: klpTarget > 0 ? Math.round((klpHadir / klpTarget) * 100) : 0,
        desaSessionCount: desaSessions.length,
        desaRate:
          desaTarget > 0 ? Math.round((desaHadir / desaTarget) * 100) : 0,
        daerahSessionCount: daerahSessions.length,
        daerahRate:
          daerahTarget > 0 ? Math.round((daerahHadir / daerahTarget) * 100) : 0,
      };
    });
  }, [
    activeRole,
    activeDesaId,
    historyDesaFilter,
    kelompokList,
    jamaahList,
    roleScopedSessions,
    desaMap,
  ]);

  const scopedHistorySessions = useMemo(() => {
    return roleScopedSessions
      .filter((s) => {
        if (
          historyTingkatFilter !== 'Semua' &&
          s.tingkat_sambung !== historyTingkatFilter
        ) {
          return false;
        }
        if (
          historyKategoriFilter !== 'Semua' &&
          s.kategori !== historyKategoriFilter
        ) {
          return false;
        }
        if (
          activeRole === 'daerah' &&
          historyDesaFilter !== 'Semua' &&
          s.desa_id !== historyDesaFilter
        ) {
          return false;
        }
        if (
          activeRole !== 'kelompok' &&
          historyKelompokFilter !== 'Semua' &&
          s.kelompok_id !== historyKelompokFilter
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [
    roleScopedSessions,
    activeRole,
    historyTingkatFilter,
    historyKategoriFilter,
    historyDesaFilter,
    historyKelompokFilter,
  ]);

  const pageHeading =
    activeRole === 'desa'
      ? 'Pengajian (Sambung Desa & Kelompok)'
      : activeRole === 'daerah'
      ? 'Pengajian (Sambung Daerah, Desa & Kelompok)'
      : 'Input Presensi Pengajian';

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14533D] mb-1">
            Absensi &amp; Rekap Sesi · {scopeTitle}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#11221B]">
            {pageHeading}
          </h1>
        </div>
        {onOpenLaporan && (
          <button
            type="button"
            onClick={onOpenLaporan}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#14533D]/30 bg-[#E8F0EC] hover:bg-[#D8E6DE] text-xs sm:text-sm font-semibold text-[#0F3D2E] cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileBarChart2 className="w-4 h-4 text-[#14533D]" />
            <span>Cetak / Simpan Laporan Analisis</span>
          </button>
        )}
      </div>

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-3 p-4 rounded-xl bg-[#E8F5EE] border border-[#14533D]/30 text-[#0F3D2E]"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#14533D]" />
          <div className="text-sm font-medium">{successMessage}</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Filter / Sesi Parameters */}
        <section
          aria-label="Pengaturan Sesi Pengajian"
          className="bg-white border border-[#DCE5E0] rounded-xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="presensi-kategori"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                Kategori / Jenjang Pengajian
              </label>
              <select
                id="presensi-kategori"
                value={kategori}
                onChange={(e) =>
                  setKategori(e.target.value as PengajianCategory)
                }
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
              >
                {PENGAJIAN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="presensi-tingkat"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                Tingkat Sambung
              </label>
              <select
                id="presensi-tingkat"
                value={tingkatSambung}
                onChange={(e) =>
                  handleTingkatChange(e.target.value as TingkatSambung)
                }
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
              >
                {availableTingkatOptions.map((t) => (
                  <option key={t} value={t}>
                    Sambung {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="presensi-tanggal"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                Tanggal Pengajian
              </label>
              <input
                id="presensi-tanggal"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="presensi-catatan"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                Catatan Materi (Opsional)
              </label>
              <input
                id="presensi-catatan"
                type="text"
                value={catatan}
                onChange={(e) => {
                  setSuccessMessage('');
                  setCatatan(e.target.value);
                }}
                placeholder="Contoh: Kajian Al-Qur'an / Nasehat"
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm focus:outline-none focus:border-[#14533D]"
              />
            </div>
          </div>

          {/* Filter Daftar Absen (Wilayah + Gender untuk seluruh peran) */}
          <div className="pt-3 border-t border-[#EBF0ED] flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-xs font-semibold text-[#52665E] whitespace-nowrap">
              Filter Daftar Absen:
            </span>
            <div className="flex flex-wrap items-center gap-3 flex-1">
              {activeRole === 'daerah' && (
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="presensi-filter-desa"
                    className="text-xs text-[#52665E]"
                  >
                    Desa:
                  </label>
                  <select
                    id="presensi-filter-desa"
                    value={filterDesaId}
                    onChange={(e) => handleDesaFilterChange(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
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
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="presensi-filter-kelompok"
                    className="text-xs text-[#52665E]"
                  >
                    Kelompok:
                  </label>
                  <select
                    id="presensi-filter-kelompok"
                    value={filterKelompokId}
                    onChange={(e) => setFilterKelompokId(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
                  >
                    <option value="Semua">Semua Kelompok</option>
                    {availableKelompokOptions.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.nama}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#52665E]">Gender:</span>
                <div
                  role="group"
                  aria-label="Filter Gender"
                  className="inline-flex rounded-lg border border-[#CBD8D1] bg-[#F6F8F7] p-0.5"
                >
                  {(['Semua', 'Laki-laki', 'Perempuan'] as const).map(
                    (gOpt) => {
                      const isActive = filterGender === gOpt;
                      return (
                        <button
                          key={gOpt}
                          type="button"
                          onClick={() => setFilterGender(gOpt)}
                          aria-pressed={isActive}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-[#14533D] text-white'
                              : 'text-[#52665E] hover:text-[#11221B]'
                          }`}
                        >
                          {gOpt}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {(filterDesaId !== 'Semua' ||
                filterKelompokId !== 'Semua' ||
                filterGender !== 'Semua') && (
                <span className="text-xs font-mono text-[#14533D] tabular-nums">
                  Menampilkan {visibleJamaah.length} dari {totalPeserta} peserta
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Live Counters & Checklist */}
        <section
          aria-label="Daftar Peserta Pengajian"
          className="bg-white border border-[#DCE5E0] rounded-xl overflow-hidden"
        >
          <div className="p-4 sm:p-5 border-b border-[#EBF0ED] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="font-semibold text-[#11221B]">
                  Daftar Peserta {kategori}
                </span>
                <span className="text-[#6B7E76] hidden sm:inline">·</span>
                <span
                  data-testid="presensi-counter-hadir"
                  className="font-mono text-xs sm:text-sm font-semibold text-[#14533D] tabular-nums"
                >
                  Hadir: {jumlahHadir}
                </span>
                <span className="text-[#6B7E76]">·</span>
                <span
                  data-testid="presensi-counter-sakit"
                  className="font-mono text-xs sm:text-sm font-medium text-sky-700 tabular-nums"
                >
                  Sakit: {jumlahSakit}
                </span>
                <span className="text-[#6B7E76]">·</span>
                <span
                  data-testid="presensi-counter-ijin"
                  className="font-mono text-xs sm:text-sm font-medium text-amber-700 tabular-nums"
                >
                  Ijin: {jumlahIjin}
                </span>
                <span className="text-[#6B7E76]">·</span>
                <span
                  data-testid="presensi-counter-alfa"
                  className="font-mono text-xs sm:text-sm font-medium text-red-700 tabular-nums"
                >
                  Alfa: {jumlahAlfa}
                </span>
                <span className="text-[#6B7E76]">·</span>
                <span className="font-mono text-xs sm:text-sm text-[#52665E] tabular-nums">
                  Total: {totalPeserta}
                </span>
              </div>
              {existingSession && (
                <p className="text-xs text-[#14533D]">
                  Data presensi untuk tanggal ini sudah tercatat; menyimpan akan
                  memperbarui catatan yang ada.
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleToggleAllVisible}
                disabled={visibleJamaah.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#CBD8D1] bg-white hover:bg-[#F6F8F7] disabled:opacity-50 text-xs sm:text-sm font-medium text-[#11221B] cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4 text-[#14533D]" />
                <span>
                  {allVisibleChecked ? 'Batal Semua' : 'Centang Semua'}
                </span>
              </button>

              <button
                type="submit"
                disabled={totalPeserta === 0}
                className="px-4 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Simpan Presensi
              </button>
            </div>
          </div>

          {visibleJamaah.length === 0 ? (
            <div className="py-12 px-4 text-center text-sm text-[#52665E]">
              {matchingJamaah.length === 0 ? (
                <>
                  Belum ada data jama&apos;ah pada jenjang{' '}
                  <strong>{kategori}</strong>. Tambahkan jama&apos;ah pada menu
                  Data Jama&apos;ah terlebih dahulu.
                </>
              ) : (
                <>
                  Tidak ada peserta jenjang <strong>{kategori}</strong> untuk
                  filter{' '}
                  {filterGender !== 'Semua'
                    ? `Gender ${filterGender}`
                    : 'wilayah'}{' '}
                  yang dipilih.
                </>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#EEF3F0]">
              {visibleJamaah.map((person, index) => {
                const currentStatus: AttendanceStatus =
                  statusByJamaah[person.id] || 'Alfa';
                const isPresent = currentStatus === 'Hadir';
                const age = calculateAge(person.tanggal_lahir);
                const checkboxId = `attend-${person.id}`;
                const klpName =
                  kelompokMap.get(person.kelompok_id)?.nama ||
                  person.kelompok_kode;
                const desaName = desaMap.get(person.desa_id)?.nama || '';

                return (
                  <div
                    key={person.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 transition-colors ${
                      isPresent ? 'bg-[#F2F8F5]' : 'hover:bg-[#F9FBFA]'
                    }`}
                  >
                    <label
                      htmlFor={checkboxId}
                      className="flex items-center gap-3.5 min-w-0 cursor-pointer flex-1"
                    >
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={isPresent}
                        onChange={() => toggleParticipant(person.id)}
                        className="w-5 h-5 rounded border-[#CBD8D1] accent-[#14533D] cursor-pointer shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#11221B] truncate">
                          <span className="font-mono text-xs text-[#6B7E76] mr-2 tabular-nums">
                            {index + 1}.
                          </span>
                          {person.nama_lengkap}
                        </div>
                        <div className="text-xs text-[#52665E] font-mono tabular-nums mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>{person.nij}</span>
                          {activeRole !== 'kelompok' && (
                            <>
                              <span>·</span>
                              <span className="font-sans font-medium text-[#0F3D2E]">
                                {activeRole === 'daerah' && desaName
                                  ? `${desaName} / ${klpName}`
                                  : klpName}
                              </span>
                            </>
                          )}
                          <span>·</span>
                          <span
                            className={
                              person.jenis_kelamin === 'Perempuan'
                                ? 'text-rose-700 font-sans font-medium'
                                : 'text-emerald-800 font-sans font-medium'
                            }
                          >
                            {person.jenis_kelamin || 'Laki-laki'}
                          </span>
                          <span>·</span>
                          <span>{age} th</span>
                        </div>
                      </div>
                    </label>

                    <div
                      role="group"
                      aria-label={`Status kehadiran ${person.nama_lengkap}`}
                      className="inline-flex items-center rounded-lg border border-[#CBD8D1] bg-[#F6F8F7] p-0.5 shrink-0 self-end sm:self-center"
                    >
                      {(
                        ['Hadir', 'Sakit', 'Ijin', 'Alfa'] as AttendanceStatus[]
                      ).map((statusOption) => {
                        const isSelected = currentStatus === statusOption;
                        let activeClasses = '';
                        if (isSelected) {
                          if (statusOption === 'Hadir') {
                            activeClasses = 'bg-[#14533D] text-white';
                          } else if (statusOption === 'Sakit') {
                            activeClasses = 'bg-sky-700 text-white';
                          } else if (statusOption === 'Ijin') {
                            activeClasses = 'bg-[#D97706] text-white';
                          } else {
                            activeClasses = 'bg-red-700 text-white';
                          }
                        }
                        return (
                          <button
                            key={statusOption}
                            type="button"
                            onClick={() =>
                              setParticipantStatus(person.id, statusOption)
                            }
                            aria-pressed={isSelected}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                              isSelected
                                ? activeClasses
                                : 'text-[#52665E] hover:text-[#11221B]'
                            }`}
                          >
                            {statusOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </form>

      {/* Data & Riwayat Pengajian Wilayah (Kelompok / Desa / Daerah) */}
      <section
        aria-label="Data dan Riwayat Pengajian Wilayah"
        className="bg-white border border-[#DCE5E0] rounded-xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EBF0ED]">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E8F5EE] text-[#14533D] flex items-center justify-center shrink-0 mt-0.5">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#11221B]">
                {activeRole === 'daerah'
                  ? 'Data Pengajian Tingkat Daerah, Desa & Kelompok'
                  : activeRole === 'desa'
                  ? 'Data Pengajian Desa & Kelompok di Bawahnya'
                  : 'Riwayat Presensi Pengajian Kelompok'}
              </h2>
              <p className="text-xs text-[#52665E] mt-0.5">
                {activeRole === 'daerah'
                  ? 'Pantau seluruh sesi pengajian yang dicatat oleh Daerah, Desa, maupun Kelompok.'
                  : activeRole === 'desa'
                  ? 'Pantau seluruh sesi pengajian tingkat Desa dan setiap Kelompok di wilayah Desa Anda.'
                  : 'Daftar sesi presensi yang sudah tersimpan di kelompok ini.'}
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-semibold text-[#14533D] tabular-nums shrink-0">
            {scopedHistorySessions.length} sesi tercatat
          </span>
        </div>

        {/* Ringkasan Tingkat Sambung (Daerah & Desa) */}
        {activeRole !== 'kelompok' && (
          <div className="space-y-4">
            <div
              className={`grid grid-cols-1 gap-3 ${
                tingkatSambungSummary.length === 3
                  ? 'sm:grid-cols-3'
                  : 'sm:grid-cols-2'
              }`}
            >
              {tingkatSambungSummary.map((item) => {
                const isSelected = historyTingkatFilter === item.tingkat;
                return (
                  <button
                    key={item.tingkat}
                    type="button"
                    onClick={() =>
                      setHistoryTingkatFilter(
                        isSelected ? 'Semua' : item.tingkat
                      )
                    }
                    className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E8F5EE] border-[#14533D]'
                        : 'bg-[#F6F8F7] border-[#EBF0ED] hover:border-[#CBD8D1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#11221B]">
                        Sambung {item.tingkat}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#14533D] tabular-nums">
                        {item.sessionCount} sesi
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-2">
                      <span className="font-mono text-lg font-bold text-[#0F3D2E] tabular-nums">
                        {item.target > 0 ? `${item.persentase}%` : '-'}
                      </span>
                      <span className="text-[11px] font-mono text-[#52665E] tabular-nums">
                        {item.target > 0
                          ? `${item.hadir}/${item.target} hadir`
                          : 'Belum ada sesi'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {kelompokSambungSummary.length > 0 && (
              <div className="rounded-lg border border-[#EBF0ED] bg-[#FAFCFB] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[#11221B]">
                    {activeRole === 'desa'
                      ? 'Tingkat Sambung Kelompok di Bawahnya'
                      : 'Ringkasan Tingkat Sambung per Kelompok'}
                  </h3>
                  {historyKelompokFilter !== 'Semua' && (
                    <button
                      type="button"
                      onClick={() => setHistoryKelompokFilter('Semua')}
                      className="text-[11px] font-semibold text-[#14533D] hover:underline cursor-pointer"
                    >
                      Tampilkan Semua Kelompok
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#DCE5E0] text-[#52665E]">
                        <th className="py-1.5 px-2 font-semibold">Kelompok</th>
                        {activeRole === 'daerah' && (
                          <th className="py-1.5 px-2 font-semibold">Desa</th>
                        )}
                        <th className="py-1.5 px-2 font-semibold text-right">
                          Sambung Kelompok
                        </th>
                        <th className="py-1.5 px-2 font-semibold text-right">
                          Sambung Desa
                        </th>
                        {activeRole === 'daerah' && (
                          <th className="py-1.5 px-2 font-semibold text-right">
                            Sambung Daerah
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3F0]">
                      {kelompokSambungSummary.map((row) => {
                        const isKlpSelected =
                          historyKelompokFilter === row.klp.id;
                        return (
                          <tr
                            key={row.klp.id}
                            className={
                              isKlpSelected
                                ? 'bg-[#E8F5EE]/70'
                                : 'hover:bg-white'
                            }
                          >
                            <td className="py-2 px-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setHistoryKelompokFilter(
                                    isKlpSelected ? 'Semua' : row.klp.id
                                  )
                                }
                                className="font-semibold text-[#0F3D2E] hover:underline text-left cursor-pointer"
                              >
                                {row.klp.nama}
                              </button>
                            </td>
                            {activeRole === 'daerah' && (
                              <td className="py-2 px-2 text-[#52665E]">
                                {row.desaNama}
                              </td>
                            )}
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#11221B]">
                              {row.klpSessionCount > 0
                                ? `${row.klpSessionCount} sesi (${row.klpRate}%)`
                                : '0 sesi'}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#11221B]">
                              {row.desaSessionCount > 0
                                ? `${row.desaSessionCount} sesi (${row.desaRate}%)`
                                : '0 sesi'}
                            </td>
                            {activeRole === 'daerah' && (
                              <td className="py-2 px-2 text-right font-mono tabular-nums text-[#11221B]">
                                {row.daerahSessionCount > 0
                                  ? `${row.daerahSessionCount} sesi (${row.daerahRate}%)`
                                  : '0 sesi'}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Filter Bar Riwayat */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {activeRole !== 'kelompok' && (
            <div>
              <label
                htmlFor="history-tingkat"
                className="block text-[11px] font-semibold text-[#52665E] mb-1"
              >
                Tingkat Sambung
              </label>
              <select
                id="history-tingkat"
                value={historyTingkatFilter}
                onChange={(e) =>
                  setHistoryTingkatFilter(
                    e.target.value as 'Semua' | TingkatSambung
                  )
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
              >
                <option value="Semua">Semua Tingkat</option>
                <option value="Kelompok">Sambung Kelompok</option>
                <option value="Desa">Sambung Desa</option>
                {activeRole === 'daerah' && (
                  <option value="Daerah">Sambung Daerah</option>
                )}
              </select>
            </div>
          )}

          {activeRole === 'daerah' && (
            <div>
              <label
                htmlFor="history-desa"
                className="block text-[11px] font-semibold text-[#52665E] mb-1"
              >
                Filter Desa
              </label>
              <select
                id="history-desa"
                value={historyDesaFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setHistoryDesaFilter(val);
                  if (
                    val !== 'Semua' &&
                    historyKelompokFilter !== 'Semua' &&
                    kelompokMap.get(historyKelompokFilter)?.desa_id !== val
                  ) {
                    setHistoryKelompokFilter('Semua');
                  }
                }}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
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
                htmlFor="history-kelompok"
                className="block text-[11px] font-semibold text-[#52665E] mb-1"
              >
                Filter Kelompok
              </label>
              <select
                id="history-kelompok"
                value={historyKelompokFilter}
                onChange={(e) => setHistoryKelompokFilter(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
              >
                <option value="Semua">Semua Kelompok</option>
                {historyKelompokOptions.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="history-kategori"
              className="block text-[11px] font-semibold text-[#52665E] mb-1"
            >
              Jenjang / Kategori
            </label>
            <select
              id="history-kategori"
              value={historyKategoriFilter}
              onChange={(e) =>
                setHistoryKategoriFilter(
                  e.target.value as 'Semua' | PengajianCategory
                )
              }
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
            >
              <option value="Semua">Semua Jenjang</option>
              {PENGAJIAN_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* List Sesi */}
        {scopedHistorySessions.length === 0 ? (
          <div className="py-10 px-4 text-center bg-[#F6F8F7] border border-[#EBF0ED] rounded-lg text-sm text-[#52665E]">
            Belum ada catatan pengajian yang sesuai dengan filter wilayah atau
            jenjang yang dipilih.
          </div>
        ) : (
          <div className="divide-y divide-[#EEF3F0] border border-[#EBF0ED] rounded-lg overflow-hidden">
            {scopedHistorySessions.map((sess) => {
              const totalTarget = sess.target_jamaah_ids.length;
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
              const pct =
                totalTarget > 0 ? Math.round((sHadir / totalTarget) * 100) : 0;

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

              const isExpanded = expandedSessionId === sess.id;

              return (
                <div key={sess.id} className="bg-white">
                  <div className="px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#F9FBFA]">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#0F3D2E] tabular-nums">
                          {formatTanggalIndonesia(sess.tanggal)}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#E8F0EC] text-[#0F3D2E]">
                          {sess.kategori}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            sess.tingkat_sambung === 'Daerah'
                              ? 'bg-amber-50 text-amber-900 border border-amber-200'
                              : sess.tingkat_sambung === 'Desa'
                              ? 'bg-sky-50 text-sky-900 border border-sky-200'
                              : 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                          }`}
                        >
                          Sambung {sess.tingkat_sambung}
                        </span>
                        <span className="text-xs font-medium text-[#11221B]">
                          · {wilayahLabel}
                        </span>
                      </div>
                      {sess.catatan && (
                        <div className="text-xs text-[#52665E]">
                          Materi/Catatan: {sess.catatan}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <div className="font-mono text-xs tabular-nums flex items-center gap-2">
                        <span className="font-semibold text-[#14533D]">
                          H: {sHadir}
                        </span>
                        <span className="text-sky-700">S: {sSakit}</span>
                        <span className="text-amber-700">I: {sIjin}</span>
                        <span className="text-red-700">A: {sAlfa}</span>
                        <span className="px-2 py-0.5 rounded bg-[#F6F8F7] border border-[#DCE5E0] font-bold text-[#0F3D2E]">
                          {pct}% ({sHadir}/{totalTarget})
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSessionId(isExpanded ? null : sess.id)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#CBD8D1] bg-white hover:bg-[#F6F8F7] text-xs font-medium text-[#11221B] cursor-pointer"
                      >
                        <span>{isExpanded ? 'Tutup' : 'Detail Peserta'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 bg-[#FAFCFB] border-t border-[#EBF0ED]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {sess.target_jamaah_ids.map((jid) => {
                          const person = jamaahMap.get(jid);
                          const st = getSessionAttendanceStatus(sess, jid);
                          const badgeClass =
                            st === 'Hadir'
                              ? 'bg-[#E8F5EE] text-[#14533D] border-[#14533D]/25'
                              : st === 'Sakit'
                              ? 'bg-sky-50 text-sky-800 border-sky-200'
                              : st === 'Ijin'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-red-50 text-red-800 border-red-200';
                          const pKlp = person?.kelompok_id
                            ? kelompokMap.get(person.kelompok_id)?.nama
                            : '';

                          return (
                            <div
                              key={jid}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-[#EBF0ED] text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-medium text-[#11221B] truncate">
                                  {person?.nama_lengkap || jid}
                                </div>
                                <div className="text-[11px] font-mono text-[#6B7E76] truncate">
                                  {person?.nij || '-'}
                                  {pKlp ? ` · ${pKlp}` : ''}
                                </div>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded border text-[11px] font-semibold shrink-0 ${badgeClass}`}
                              >
                                {st}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

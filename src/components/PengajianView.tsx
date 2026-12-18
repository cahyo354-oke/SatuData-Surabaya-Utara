import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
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
  calculateAge,
  filterPengajianParticipants,
  formatTanggalIndonesia,
  getEffectiveJenjang,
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
    target_jamaah_ids: string[];
    present_jamaah_ids: string[];
    catatan: string;
  }) => void;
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
  const [presentIds, setPresentIds] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState('');

  // Lightweight view filters for panitia (Desa/Kelompok + Gender)
  const [filterDesaId, setFilterDesaId] = useState<string>('Semua');
  const [filterKelompokId, setFilterKelompokId] = useState<string>('Semua');
  const [filterGender, setFilterGender] = useState<'Semua' | Gender>('Semua');

  useEffect(() => {
    setTingkatSambung(defaultTingkat);
    setFilterDesaId('Semua');
    setFilterKelompokId('Semua');
    setFilterGender('Semua');
  }, [activeRole, defaultTingkat]);

  const desaMap = useMemo(
    () => new Map(desaList.map((d) => [d.id, d])),
    [desaList]
  );
  const kelompokMap = useMemo(
    () => new Map(kelompokList.map((k) => [k.id, k])),
    [kelompokList]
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

  const handleDesaFilterChange = (newDesaId: string) => {
    setFilterDesaId(newDesaId);
    if (
      newDesaId !== 'Semua' &&
      filterKelompokId !== 'Semua' &&
      kelompokMap.get(filterKelompokId)?.desa_id !== newDesaId
    ) {
      setFilterKelompokId('Semua');
    }
  };

  // Semua jama'ah di ruang lingkup aktif yang sesuai kategori jenjang terpilih
  const matchingJamaah = useMemo(() => {
    return jamaahList
      .filter((item) => getEffectiveJenjang(item) === kategori)
      .sort((a, b) => a.nama_lengkap.localeCompare(b.nama_lengkap, 'id'));
  }, [jamaahList, kategori]);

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
        return !s.kelompok_id || s.kelompok_id === activeKelompokId;
      }
      if (tingkatSambung === 'Desa') {
        return !s.desa_id || s.desa_id === activeDesaId;
      }
      return true;
    });
  }, [
    sessions,
    tanggal,
    kategori,
    tingkatSambung,
    activeKelompokId,
    activeDesaId,
  ]);

  const selectionKey = `${tanggal}|${kategori}|${tingkatSambung}|${activeDesaId}|${activeKelompokId}`;
  const prevSelectionKeyRef = useRef<string>(selectionKey);

  useEffect(() => {
    if (prevSelectionKeyRef.current !== selectionKey) {
      prevSelectionKeyRef.current = selectionKey;
      setSuccessMessage('');
    }
    if (existingSession) {
      const validIds = new Set(matchingJamaah.map((j) => j.id));
      setPresentIds(
        existingSession.present_jamaah_ids.filter((id) => validIds.has(id))
      );
      setCatatan(existingSession.catatan ?? '');
    } else {
      setPresentIds([]);
      setCatatan('');
    }
  }, [existingSession, matchingJamaah, selectionKey]);

  const totalPeserta = matchingJamaah.length;
  const jumlahHadir = presentIds.length;
  const jumlahTidakHadir = Math.max(0, totalPeserta - jumlahHadir);

  const visibleIds = useMemo(
    () => visibleJamaah.map((j) => j.id),
    [visibleJamaah]
  );
  const allVisibleChecked =
    visibleIds.length > 0 && visibleIds.every((id) => presentIds.includes(id));

  const toggleParticipant = (id: string) => {
    setSuccessMessage('');
    setPresentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleToggleAllVisible = () => {
    setSuccessMessage('');
    if (allVisibleChecked) {
      const visibleSet = new Set(visibleIds);
      setPresentIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setPresentIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tanggal) return;
    onSaveSession({
      tanggal,
      kategori,
      tingkat_sambung: tingkatSambung,
      target_jamaah_ids: matchingJamaah.map((j) => j.id),
      present_jamaah_ids: presentIds,
      catatan: catatan.trim(),
    });
    setSuccessMessage(
      `Presensi ${kategori} (Sambung ${tingkatSambung}) tanggal ${formatTanggalIndonesia(
        tanggal
      )} berhasil disimpan: ${jumlahHadir} hadir dari ${totalPeserta} peserta.`
    );
  };

  const pageHeading =
    activeRole === 'desa'
      ? 'Pengajian (Sambung Desa)'
      : activeRole === 'daerah'
      ? 'Pengajian (Sambung Daerah)'
      : 'Input Presensi Pengajian';

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <p className="text-xs font-medium text-[#14533D] mb-1">
          Absensi Cepat · {scopeTitle}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#11221B]">
          {pageHeading}
        </h1>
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
              {activeRole === 'kelompok' ? (
                <select
                  id="presensi-tingkat"
                  value={tingkatSambung}
                  onChange={(e) =>
                    setTingkatSambung(e.target.value as TingkatSambung)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
                >
                  {TINGKAT_SAMBUNG_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              ) : (
                <div
                  id="presensi-tingkat"
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE5E0] bg-[#F6F8F7] text-sm font-semibold text-[#0F3D2E]"
                >
                  Sambung {tingkatSambung}
                </div>
              )}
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
                  data-testid="presensi-counter-tidak-hadir"
                  className="font-mono text-xs sm:text-sm font-medium text-[#52665E] tabular-nums"
                >
                  Tidak Hadir: {jumlahTidakHadir}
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
                const isPresent = presentIds.includes(person.id);
                const age = calculateAge(person.tanggal_lahir);
                const checkboxId = `attend-${person.id}`;
                const klpName =
                  kelompokMap.get(person.kelompok_id)?.nama ||
                  person.kelompok_kode;
                const desaName = desaMap.get(person.desa_id)?.nama || '';

                return (
                  <label
                    key={person.id}
                    htmlFor={checkboxId}
                    className={`flex items-center justify-between gap-4 px-4 sm:px-5 py-3.5 cursor-pointer transition-colors ${
                      isPresent ? 'bg-[#F2F8F5]' : 'hover:bg-[#F9FBFA]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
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
                    </div>

                    <span
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                        isPresent ? 'text-[#14533D]' : 'text-[#6B7E76]'
                      }`}
                    >
                      {isPresent ? 'Hadir' : 'Tidak Hadir'}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </section>
      </form>
    </div>
  );
};

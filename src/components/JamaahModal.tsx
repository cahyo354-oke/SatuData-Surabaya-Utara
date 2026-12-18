import React, { useEffect, useMemo, useState } from 'react';
import { Plus, RotateCcw, X } from 'lucide-react';
import {
  ALL_JENJANG,
  DapukanCatalog,
  DesaEntity,
  Gender,
  JamaahRecord,
  JenjangStatus,
  KelompokEntity,
  MaritalStatus,
  RoleLevel,
} from '../types/jamaah';
import {
  calculateAge,
  determineJenjang,
  getEffectiveJenjang,
} from '../utils/jamaahLogic';

export interface JamaahSaveInput {
  nij: string;
  nama_lengkap: string;
  jenis_kelamin: Gender;
  no_kk: string;
  alamat?: string;
  no_wa?: string;
  tanggal_lahir: string;
  status_pernikahan: MaritalStatus;
  status_jenjang: JenjangStatus;
  is_manual_jenjang: boolean;
  dapukan_internal: string[];
  dapukan_eksternal: string[];
  kelompok_id: string;
}

interface JamaahModalProps {
  isOpen: boolean;
  activeRole: RoleLevel;
  editingRecord: JamaahRecord | null;
  dapukanCatalog: DapukanCatalog;
  desaList: DesaEntity[];
  kelompokList: KelompokEntity[];
  defaultKelompokId: string;
  onAddCustomDapukan: (type: 'internal' | 'eksternal', name: string) => boolean;
  onClose: () => void;
  onSave: (data: JamaahSaveInput, existingId?: string) => void;
}

export const JamaahModal: React.FC<JamaahModalProps> = ({
  isOpen,
  activeRole,
  editingRecord,
  dapukanCatalog,
  desaList,
  kelompokList,
  defaultKelompokId,
  onAddCustomDapukan,
  onClose,
  onSave,
}) => {
  const [nij, setNij] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<Gender>('Laki-laki');
  const [noKK, setNoKK] = useState('');
  const [noWa, setNoWa] = useState('');
  const [alamat, setAlamat] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [statusPernikahan, setStatusPernikahan] =
    useState<MaritalStatus>('Belum Menikah');
  const [statusJenjang, setStatusJenjang] = useState<JenjangStatus>('Dewasa');
  const [isManualJenjang, setIsManualJenjang] = useState(false);
  const [dapukanInternal, setDapukanInternal] = useState<string[]>([]);
  const [dapukanEksternal, setDapukanEksternal] = useState<string[]>([]);
  const [selectedKelompokId, setSelectedKelompokId] =
    useState<string>(defaultKelompokId);

  const [newInternalInput, setNewInternalInput] = useState('');
  const [showInternalAdd, setShowInternalAdd] = useState(false);
  const [newEksternalInput, setNewEksternalInput] = useState('');
  const [showEksternalAdd, setShowEksternalAdd] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const desaMap = useMemo(
    () => new Map(desaList.map((d) => [d.id, d])),
    [desaList]
  );

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setShowInternalAdd(false);
    setShowEksternalAdd(false);
    setNewInternalInput('');
    setNewEksternalInput('');

    if (editingRecord) {
      setNij(editingRecord.nij);
      setNamaLengkap(editingRecord.nama_lengkap);
      setJenisKelamin(editingRecord.jenis_kelamin || 'Laki-laki');
      setNoKK(editingRecord.no_kk);
      setNoWa(editingRecord.no_wa || '');
      setAlamat(editingRecord.alamat || '');
      setTanggalLahir(editingRecord.tanggal_lahir);
      setStatusPernikahan(editingRecord.status_pernikahan);
      setIsManualJenjang(editingRecord.is_manual_jenjang);
      setStatusJenjang(getEffectiveJenjang(editingRecord));
      setDapukanInternal(editingRecord.dapukan_internal);
      setDapukanEksternal(editingRecord.dapukan_eksternal);
      setSelectedKelompokId(editingRecord.kelompok_id || defaultKelompokId);
    } else {
      setNij('');
      setNamaLengkap('');
      setJenisKelamin('Laki-laki');
      setNoKK('');
      setNoWa('');
      setAlamat('');
      setTanggalLahir('2005-01-01');
      setStatusPernikahan('Belum Menikah');
      setIsManualJenjang(false);
      const age = calculateAge('2005-01-01');
      setStatusJenjang(determineJenjang(age, 'Belum Menikah'));
      setDapukanInternal([]);
      setDapukanEksternal([]);
      setSelectedKelompokId(
        defaultKelompokId || kelompokList[0]?.id || 'klp-01'
      );
    }
  }, [isOpen, editingRecord, defaultKelompokId, kelompokList]);

  useEffect(() => {
    if (!isManualJenjang && tanggalLahir) {
      const age = calculateAge(tanggalLahir);
      setStatusJenjang(determineJenjang(age, statusPernikahan));
    }
  }, [tanggalLahir, statusPernikahan, isManualJenjang]);

  if (!isOpen) return null;

  const computedAge = calculateAge(tanggalLahir);
  const autoJenjang = determineJenjang(computedAge, statusPernikahan);

  const toggleDapukan = (type: 'internal' | 'eksternal', item: string) => {
    if (type === 'internal') {
      setDapukanInternal((prev) =>
        prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
      );
    } else {
      setDapukanEksternal((prev) =>
        prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
      );
    }
  };

  const handleCreateInternal = () => {
    const trimmed = newInternalInput.trim();
    if (!trimmed) return;
    onAddCustomDapukan('internal', trimmed);
    setDapukanInternal((prev) =>
      prev.includes(trimmed) ? prev : [...prev, trimmed]
    );
    setNewInternalInput('');
    setShowInternalAdd(false);
  };

  const handleCreateEksternal = () => {
    const trimmed = newEksternalInput.trim();
    if (!trimmed) return;
    onAddCustomDapukan('eksternal', trimmed);
    setDapukanEksternal((prev) =>
      prev.includes(trimmed) ? prev : [...prev, trimmed]
    );
    setNewEksternalInput('');
    setShowEksternalAdd(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nij.trim() || !namaLengkap.trim() || !tanggalLahir) {
      setErrorMsg('NIJ, Nama Lengkap, dan Tanggal Lahir wajib diisi.');
      return;
    }

    onSave(
      {
        nij: nij.trim(),
        nama_lengkap: namaLengkap.trim(),
        jenis_kelamin: jenisKelamin,
        no_kk: noKK.trim(),
        alamat: alamat.trim(),
        no_wa: noWa.trim(),
        tanggal_lahir: tanggalLahir,
        status_pernikahan: statusPernikahan,
        status_jenjang: statusJenjang,
        is_manual_jenjang: isManualJenjang,
        dapukan_internal: dapukanInternal,
        dapukan_eksternal: dapukanEksternal,
        kelompok_id: selectedKelompokId,
      },
      editingRecord?.id
    );
  };

  const activeKlp = kelompokList.find((k) => k.id === selectedKelompokId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F17]/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="jamaah-modal-title"
    >
      <div className="bg-white border border-[#DCE5E0] rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBF0ED]">
          <h2
            id="jamaah-modal-title"
            className="text-lg font-bold text-[#11221B]"
          >
            {editingRecord
              ? "Edit Data Jama'ah"
              : "Tambah Data Jama'ah Baru"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="p-1.5 rounded-lg text-[#52665E] hover:text-[#11221B] hover:bg-[#EEF3F0] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto px-6 py-5 space-y-5"
        >
          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
            >
              {errorMsg}
            </div>
          )}

          {/* Territory Assignment */}
          <div>
            <label
              htmlFor="input-kelompok"
              className="block text-xs font-semibold text-[#11221B] mb-1.5"
            >
              Asal Kelompok *
            </label>
            {activeRole === 'kelompok' && !editingRecord ? (
              <div className="px-3 py-2 rounded-lg bg-[#F6F8F7] border border-[#DCE5E0] text-sm font-medium text-[#11221B]">
                {activeKlp
                  ? `${activeKlp.nama} (${
                      desaMap.get(activeKlp.desa_id)?.nama || activeKlp.kode
                    })`
                  : selectedKelompokId}
              </div>
            ) : (
              <select
                id="input-kelompok"
                value={selectedKelompokId}
                onChange={(e) => setSelectedKelompokId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
                required
              >
                {kelompokList.map((klp) => {
                  const desaNama = desaMap.get(klp.desa_id)?.nama || '';
                  return (
                    <option key={klp.id} value={klp.id}>
                      {klp.nama} ({desaNama} · {klp.kode})
                    </option>
                  );
                })}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="input-nij"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                NIJ (Nomor Induk Jama&apos;ah) *
              </label>
              <input
                id="input-nij"
                type="text"
                value={nij}
                onChange={(e) => setNij(e.target.value)}
                placeholder="Contoh: MLT1-011"
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="input-nokk"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                No. KK (Opsional · Untuk hitung KK)
              </label>
              <input
                id="input-nokk"
                type="text"
                value={noKK}
                onChange={(e) => setNoKK(e.target.value)}
                placeholder="Contoh: 357801..."
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="input-nama"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                Nama Lengkap *
              </label>
              <input
                id="input-nama"
                type="text"
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                placeholder="Nama lengkap jama'ah"
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm focus:outline-none focus:border-[#14533D]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="input-gender"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                Jenis Kelamin *
              </label>
              <select
                id="input-gender"
                value={jenisKelamin}
                onChange={(e) => setJenisKelamin(e.target.value as Gender)}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="input-tgllahir"
                  className="text-xs font-semibold text-[#11221B]"
                >
                  Tanggal Lahir *
                </label>
                <span className="text-xs font-mono text-[#14533D] font-medium tabular-nums">
                  Usia: {computedAge} tahun
                </span>
              </div>
              <input
                id="input-tgllahir"
                type="date"
                value={tanggalLahir}
                onChange={(e) => setTanggalLahir(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="input-pernikahan"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                Status Pernikahan
              </label>
              <select
                id="input-pernikahan"
                value={statusPernikahan}
                onChange={(e) =>
                  setStatusPernikahan(e.target.value as MaritalStatus)
                }
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
              >
                <option value="Belum Menikah">Belum Menikah</option>
                <option value="Sudah Menikah">Sudah Menikah</option>
              </select>
            </div>
          </div>

          {/* Kontak WhatsApp & Alamat */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="input-nowa"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                Nomor WhatsApp
              </label>
              <input
                id="input-nowa"
                type="tel"
                value={noWa}
                onChange={(e) => setNoWa(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="input-alamat"
                className="block text-xs font-semibold text-[#11221B] mb-1.5"
              >
                Alamat Lengkap
              </label>
              <input
                id="input-alamat"
                type="text"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Contoh: Jl. Kenjeran No. 12, Surabaya"
                className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm focus:outline-none focus:border-[#14533D]"
              />
            </div>
          </div>

          {/* Status / Jenjang */}
          <div className="p-4 rounded-lg bg-[#F6F8F7] border border-[#DCE5E0]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="input-jenjang"
                className="text-xs font-semibold text-[#11221B]"
              >
                Status / Jenjang{' '}
                <span className="font-normal text-[#52665E]">
                  {isManualJenjang
                    ? '(Disesuaikan Manual)'
                    : `(Otomatis: ${autoJenjang})`}
                </span>
              </label>
              {isManualJenjang && (
                <button
                  type="button"
                  onClick={() => {
                    setIsManualJenjang(false);
                    setStatusJenjang(autoJenjang);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#14533D] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Gunakan Otomatis</span>
                </button>
              )}
            </div>
            <select
              id="input-jenjang"
              value={statusJenjang}
              onChange={(e) => {
                setStatusJenjang(e.target.value as JenjangStatus);
                setIsManualJenjang(true);
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
            >
              {ALL_JENJANG.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          </div>

          {/* Dapukan Internal */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-[#11221B]">
                Dapukan Internal
              </span>
              <button
                type="button"
                onClick={() => setShowInternalAdd((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#14533D] hover:text-[#0F3D2E] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Dapukan Internal Baru</span>
              </button>
            </div>

            {showInternalAdd && (
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="text"
                  aria-label="Nama Dapukan Internal Baru"
                  value={newInternalInput}
                  onChange={(e) => setNewInternalInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCreateInternal();
                    }
                  }}
                  placeholder="Nama dapukan internal baru..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[#CBD8D1] text-sm focus:outline-none focus:border-[#14533D]"
                />
                <button
                  type="button"
                  onClick={handleCreateInternal}
                  className="px-3 py-1.5 rounded-lg bg-[#14533D] hover:bg-[#0F3D2E] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Simpan Opsi
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {dapukanCatalog.internal.map((item) => {
                const selected = dapukanInternal.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleDapukan('internal', item)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-[#14533D] border-[#14533D] text-white'
                        : 'bg-white border-[#CBD8D1] text-[#3E524A] hover:bg-[#F6F8F7]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dapukan Eksternal */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-[#11221B]">
                Dapukan Eksternal
              </span>
              <button
                type="button"
                onClick={() => setShowEksternalAdd((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#14533D] hover:text-[#0F3D2E] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Dapukan Eksternal Baru</span>
              </button>
            </div>

            {showEksternalAdd && (
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="text"
                  aria-label="Nama Dapukan Eksternal Baru"
                  value={newEksternalInput}
                  onChange={(e) => setNewEksternalInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCreateEksternal();
                    }
                  }}
                  placeholder="Nama dapukan eksternal baru..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[#CBD8D1] text-sm focus:outline-none focus:border-[#14533D]"
                />
                <button
                  type="button"
                  onClick={handleCreateEksternal}
                  className="px-3 py-1.5 rounded-lg bg-[#14533D] hover:bg-[#0F3D2E] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Simpan Opsi
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {dapukanCatalog.eksternal.map((item) => {
                const selected = dapukanEksternal.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleDapukan('eksternal', item)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-[#14533D] border-[#14533D] text-white'
                        : 'bg-white border-[#CBD8D1] text-[#3E524A] hover:bg-[#F6F8F7]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-[#EBF0ED] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#DCE5E0] bg-white hover:bg-[#F6F8F7] text-sm font-medium text-[#11221B] cursor-pointer whitespace-nowrap"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              {editingRecord ? 'Simpan Perubahan' : "Simpan Data Jama'ah"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

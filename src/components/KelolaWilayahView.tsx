import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  KeyRound,
  Map as MapIcon,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AttendanceSession,
  DaerahEntity,
  DesaEntity,
  JamaahRecord,
  KelompokEntity,
  RoleAccountCredential,
  RoleLevel,
} from '../types/jamaah';
import { computeDashboardStats } from '../utils/jamaahLogic';

interface KelolaWilayahViewProps {
  activeDaerah: DaerahEntity;
  desaList: DesaEntity[];
  kelompokList: KelompokEntity[];
  jamaahList: JamaahRecord[];
  sessions?: AttendanceSession[];
  accountCredentials: RoleAccountCredential[];
  onUpdateAccountCredential: (
    accountId: string,
    payload: { username: string; password: string }
  ) => void;
  onSaveDesa: (
    data: { kode: string; nama: string },
    existingId?: string
  ) => void;
  onDeleteDesa: (id: string) => void;
  onSaveKelompok: (
    data: { kode: string; nama: string; desa_id: string },
    existingId?: string
  ) => void;
  onDeleteKelompok: (id: string) => void;
}

export const KelolaWilayahView: React.FC<KelolaWilayahViewProps> = ({
  activeDaerah,
  desaList,
  kelompokList,
  jamaahList,
  sessions = [],
  accountCredentials,
  onUpdateAccountCredential,
  onSaveDesa,
  onDeleteDesa,
  onSaveKelompok,
  onDeleteKelompok,
}) => {
  const [filterDesaId, setFilterDesaId] = useState<string>('Semua');
  const [filterAccountRole, setFilterAccountRole] = useState<
    'Semua' | RoleLevel
  >('Semua');
  const [editingAccount, setEditingAccount] =
    useState<RoleAccountCredential | null>(null);
  const [accUsername, setAccUsername] = useState('');
  const [accPassword, setAccPassword] = useState('');
  const [accError, setAccError] = useState('');

  // Desa Modal State
  const [isDesaModalOpen, setIsDesaModalOpen] = useState(false);
  const [editingDesa, setEditingDesa] = useState<DesaEntity | null>(null);
  const [desaKode, setDesaKode] = useState('');
  const [desaNama, setDesaNama] = useState('');
  const [desaError, setDesaError] = useState('');
  const [confirmDeleteDesaId, setConfirmDeleteDesaId] = useState<string | null>(
    null
  );

  // Kelompok Modal State
  const [isKlpModalOpen, setIsKlpModalOpen] = useState(false);
  const [editingKlp, setEditingKlp] = useState<KelompokEntity | null>(null);
  const [klpDesaId, setKlpDesaId] = useState<string>(desaList[0]?.id || '');
  const [klpKode, setKlpKode] = useState('');
  const [klpNama, setKlpNama] = useState('');
  const [klpError, setKlpError] = useState('');
  const [confirmDeleteKlpId, setConfirmDeleteKlpId] = useState<string | null>(
    null
  );

  const desaMap = useMemo(
    () => new Map(desaList.map((d) => [d.id, d])),
    [desaList]
  );

  const desaRows = useMemo(() => {
    return desaList.map((desa) => {
      const subKlp = kelompokList.filter((k) => k.desa_id === desa.id);
      const members = jamaahList.filter((j) => j.desa_id === desa.id);
      const stats = computeDashboardStats(members);
      const desaSessionCount = sessions.filter(
        (s) => s.tingkat_sambung === 'Desa' && s.desa_id === desa.id
      ).length;
      const klpSessionCount = sessions.filter(
        (s) => s.tingkat_sambung === 'Kelompok' && s.desa_id === desa.id
      ).length;
      return {
        desa,
        subCount: subKlp.length,
        stats,
        desaSessionCount,
        klpSessionCount,
      };
    });
  }, [desaList, kelompokList, jamaahList, sessions]);

  const filteredKelompokRows = useMemo(() => {
    return kelompokList
      .filter((k) => filterDesaId === 'Semua' || k.desa_id === filterDesaId)
      .map((klp) => {
        const members = jamaahList.filter((j) => j.kelompok_id === klp.id);
        const memberIdSet = new Set(members.map((m) => m.id));
        const stats = computeDashboardStats(members);

        const klpSessions = sessions.filter(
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

        const desaSessions = sessions.filter(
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
        const desaRate =
          desaTarget > 0 ? Math.round((desaHadir / desaTarget) * 100) : 0;

        return {
          klp,
          desaNama: desaMap.get(klp.desa_id)?.nama || '-',
          stats,
          klpSessionCount: klpSessions.length,
          klpRate,
          desaSessionCount: desaSessions.length,
          desaRate,
        };
      });
  }, [kelompokList, filterDesaId, jamaahList, desaMap, sessions]);

  // Desa Handlers
  const openAddDesa = () => {
    setEditingDesa(null);
    setDesaKode(`DS-${String(desaList.length + 1).padStart(2, '0')}`);
    setDesaNama('');
    setDesaError('');
    setIsDesaModalOpen(true);
  };

  const openEditDesa = (desa: DesaEntity) => {
    setEditingDesa(desa);
    setDesaKode(desa.kode);
    setDesaNama(desa.nama);
    setDesaError('');
    setIsDesaModalOpen(true);
  };

  const handleSubmitDesa = (e: React.FormEvent) => {
    e.preventDefault();
    const k = desaKode.trim().toUpperCase();
    const n = desaNama.trim();
    if (!k || !n) {
      setDesaError('Kode dan Nama Desa wajib diisi.');
      return;
    }
    const dup = desaList.some(
      (d) => d.kode.toLowerCase() === k.toLowerCase() && d.id !== editingDesa?.id
    );
    if (dup) {
      setDesaError(`Kode "${k}" sudah digunakan Desa lain.`);
      return;
    }
    onSaveDesa({ kode: k, nama: n }, editingDesa?.id);
    setIsDesaModalOpen(false);
    setEditingDesa(null);
  };

  // Kelompok Handlers
  const openAddKlp = () => {
    const defaultDesaId =
      filterDesaId !== 'Semua' ? filterDesaId : desaList[0]?.id || '';
    const defaultDesa = desaMap.get(defaultDesaId);
    const countInDesa = kelompokList.filter(
      (k) => k.desa_id === defaultDesaId
    ).length;
    setEditingKlp(null);
    setKlpDesaId(defaultDesaId);
    setKlpKode(
      `${(defaultDesa?.kode || 'KLP').replace('DS-', 'KLP-')}-${String(
        countInDesa + 1
      ).padStart(2, '0')}`
    );
    setKlpNama('');
    setKlpError('');
    setIsKlpModalOpen(true);
  };

  const openEditKlp = (klp: KelompokEntity) => {
    setEditingKlp(klp);
    setKlpDesaId(klp.desa_id);
    setKlpKode(klp.kode);
    setKlpNama(klp.nama);
    setKlpError('');
    setIsKlpModalOpen(true);
  };

  const handleSubmitKlp = (e: React.FormEvent) => {
    e.preventDefault();
    const k = klpKode.trim().toUpperCase();
    const n = klpNama.trim();
    if (!klpDesaId || !k || !n) {
      setKlpError('Desa, Kode Kelompok, dan Nama Kelompok wajib diisi.');
      return;
    }
    const dup = kelompokList.some(
      (item) =>
        item.kode.toLowerCase() === k.toLowerCase() &&
        item.id !== editingKlp?.id
    );
    if (dup) {
      setKlpError(`Kode "${k}" sudah digunakan Kelompok lain.`);
      return;
    }
    onSaveKelompok({ kode: k, nama: n, desa_id: klpDesaId }, editingKlp?.id);
    setIsKlpModalOpen(false);
    setEditingKlp(null);
  };

  const deleteDesaTarget = desaRows.find(
    (r) => r.desa.id === confirmDeleteDesaId
  );
  const deleteKlpTarget = (() => {
    if (!confirmDeleteKlpId) return undefined;
    const klp = kelompokList.find((k) => k.id === confirmDeleteKlpId);
    if (!klp) return undefined;
    return {
      klp,
      desaNama: desaMap.get(klp.desa_id)?.nama || '-',
      stats: computeDashboardStats(
        jamaahList.filter((j) => j.kelompok_id === klp.id)
      ),
    };
  })();

  const filteredAccounts = useMemo(() => {
    return accountCredentials.filter(
      (acc) => filterAccountRole === 'Semua' || acc.role === filterAccountRole
    );
  }, [accountCredentials, filterAccountRole]);

  const openEditAccount = (acc: RoleAccountCredential) => {
    setEditingAccount(acc);
    setAccUsername(acc.username);
    setAccPassword(acc.password);
    setAccError('');
  };

  const handleSubmitAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;
    const cleanUser = accUsername.trim().toLowerCase();
    const cleanPass = accPassword.trim();
    if (!cleanUser || !cleanPass) {
      setAccError('Username dan kata sandi wajib diisi.');
      return;
    }
    const duplicate = accountCredentials.some(
      (a) =>
        a.id !== editingAccount.id &&
        a.username.toLowerCase() === cleanUser
    );
    if (duplicate) {
      setAccError(`Username "${cleanUser}" sudah digunakan akun lain.`);
      return;
    }
    onUpdateAccountCredential(editingAccount.id, {
      username: cleanUser,
      password: cleanPass,
    });
    setEditingAccount(null);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14533D] mb-1">
            Master Wilayah Terpadu · {activeDaerah.nama} ({activeDaerah.kode})
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#11221B]">
            Kelola Desa &amp; Kelompok
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openAddDesa}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#14533D]/40 bg-[#E8F0EC] hover:bg-[#D8E6DE] text-xs sm:text-sm font-semibold text-[#0F3D2E] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Desa</span>
          </button>
          <button
            type="button"
            onClick={openAddKlp}
            disabled={desaList.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kelompok</span>
          </button>
        </div>
      </div>

      {/* Section 1: Master Desa */}
      <section aria-label="Daftar Desa" className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapIcon className="w-4 h-4 text-[#14533D]" />
            <h2 className="text-base font-bold text-[#11221B]">
              Daftar Desa ({desaList.length})
            </h2>
          </div>
        </div>

        {deleteDesaTarget && (
          <div
            role="dialog"
            aria-modal="true"
            className={`rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              deleteDesaTarget.subCount > 0 || deleteDesaTarget.stats.total_jiwa > 0
                ? 'bg-amber-50 border-amber-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  deleteDesaTarget.subCount > 0 ||
                  deleteDesaTarget.stats.total_jiwa > 0
                    ? 'text-amber-700'
                    : 'text-red-700'
                }`}
              />
              <div>
                {deleteDesaTarget.subCount > 0 ||
                deleteDesaTarget.stats.total_jiwa > 0 ? (
                  <>
                    <h3 className="text-sm font-semibold text-amber-950">
                      {deleteDesaTarget.desa.nama} masih memiliki Kelompok /
                      Jama&apos;ah
                    </h3>
                    <p className="text-xs text-amber-800 mt-0.5">
                      Terdapat {deleteDesaTarget.subCount} Kelompok dan{' '}
                      {deleteDesaTarget.stats.total_jiwa} jiwa terdaftar. Hapus
                      atau pindahkan Kelompok terlebih dahulu.
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="text-sm font-semibold text-red-900">
                      Hapus {deleteDesaTarget.desa.nama}?
                    </h3>
                    <p className="text-xs text-red-700 mt-0.5">
                      Kode {deleteDesaTarget.desa.kode} akan dihapus permanen
                      dari {activeDaerah.nama}.
                    </p>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDeleteDesaId(null)}
                className="px-3 py-1.5 rounded-lg border border-[#DCE5E0] bg-white text-xs font-medium text-[#11221B] cursor-pointer"
              >
                Tutup
              </button>
              {deleteDesaTarget.subCount === 0 &&
                deleteDesaTarget.stats.total_jiwa === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteDesa(deleteDesaTarget.desa.id);
                      setConfirmDeleteDesaId(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Ya, Hapus Desa
                  </button>
                )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {desaRows.map(
            ({
              desa,
              subCount,
              stats,
              desaSessionCount,
              klpSessionCount,
            }) => (
            <div
              key={desa.id}
              className="bg-white border border-[#DCE5E0] rounded-xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-xs font-semibold text-[#14533D]">
                    {desa.kode}
                  </div>
                  <h3 className="text-lg font-bold text-[#11221B] mt-0.5 truncate">
                    {desa.nama}
                  </h3>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditDesa(desa)}
                    aria-label={`Edit ${desa.nama}`}
                    className="p-1.5 rounded-md text-[#14533D] hover:bg-[#E8F0EC] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteDesaId(desa.id)}
                    aria-label={`Hapus ${desa.nama}`}
                    className="p-1.5 rounded-md text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#EEF3F0]">
                <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                  <div>
                    <div className="text-[#6B7E76] font-sans">Kelompok</div>
                    <div className="text-sm font-semibold text-[#0F3D2E] mt-0.5">
                      {subCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#6B7E76] font-sans">Total KK</div>
                    <div className="text-sm font-semibold text-[#0F3D2E] mt-0.5">
                      {stats.total_kk}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#6B7E76] font-sans">Total Jiwa</div>
                    <div className="text-sm font-semibold text-[#0F3D2E] mt-0.5">
                      {stats.total_jiwa}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums pt-2 border-t border-[#F4F7F5] text-[#52665E]">
                  <span className="font-sans">Tingkat Sambung:</span>
                  <span className="font-semibold text-[#14533D]">
                    {desaSessionCount} Desa · {klpSessionCount} Klp
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Master Kelompok se-Daerah */}
      <section aria-label="Daftar Seluruh Kelompok" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#14533D]" />
            <h2 className="text-base font-bold text-[#11221B]">
              Daftar Kelompok se-Daerah ({filteredKelompokRows.length})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-klp-desa"
              className="text-xs font-semibold text-[#52665E]"
            >
              Filter Desa:
            </label>
            <select
              id="filter-klp-desa"
              value={filterDesaId}
              onChange={(e) => setFilterDesaId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#CBD8D1] bg-white text-xs font-medium focus:outline-none focus:border-[#14533D]"
            >
              <option value="Semua">Semua Desa ({desaList.length})</option>
              {desaList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama}
                </option>
              ))}
            </select>
          </div>
        </div>

        {deleteKlpTarget && (
          <div
            role="dialog"
            aria-modal="true"
            className={`rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              deleteKlpTarget.stats.total_jiwa > 0
                ? 'bg-amber-50 border-amber-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  deleteKlpTarget.stats.total_jiwa > 0
                    ? 'text-amber-700'
                    : 'text-red-700'
                }`}
              />
              <div>
                {deleteKlpTarget.stats.total_jiwa > 0 ? (
                  <>
                    <h3 className="text-sm font-semibold text-amber-950">
                      Kelompok {deleteKlpTarget.klp.nama} tidak dapat dihapus
                    </h3>
                    <p className="text-xs text-amber-800 mt-0.5">
                      Masih ada {deleteKlpTarget.stats.total_jiwa} jama&apos;ah
                      terdaftar di kelompok ini. Pindahkan atau hapus jama&apos;ah
                      terlebih dahulu.
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="text-sm font-semibold text-red-900">
                      Hapus Kelompok {deleteKlpTarget.klp.nama}?
                    </h3>
                    <p className="text-xs text-red-700 mt-0.5">
                      Kelompok ini akan dihapus dari {deleteKlpTarget.desaNama}.
                    </p>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDeleteKlpId(null)}
                className="px-3 py-1.5 rounded-lg border border-[#DCE5E0] bg-white text-xs font-medium text-[#11221B] cursor-pointer"
              >
                Tutup
              </button>
              {deleteKlpTarget.stats.total_jiwa === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteKelompok(deleteKlpTarget.klp.id);
                    setConfirmDeleteKlpId(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Ya, Hapus Kelompok
                </button>
              )}
            </div>
          </div>
        )}

        <div className="bg-white border border-[#DCE5E0] rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE5E0] bg-[#F6F8F7] text-xs font-semibold text-[#52665E]">
                  <th className="py-3 px-4 w-12">No</th>
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Nama Kelompok</th>
                  <th className="py-3 px-4">Desa Naungan</th>
                  <th className="py-3 px-4 text-right">KK</th>
                  <th className="py-3 px-4 text-right">Jiwa</th>
                  <th className="py-3 px-4 text-right">L / P</th>
                  <th className="py-3 px-4">Tingkat Sambung</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0] text-sm">
                {filteredKelompokRows.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-[#52665E]">
                      Belum ada Kelompok pada filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredKelompokRows.map(
                    (
                      {
                        klp,
                        desaNama,
                        stats,
                        klpSessionCount,
                        klpRate,
                        desaSessionCount,
                        desaRate,
                      },
                      idx
                    ) => (
                    <tr key={klp.id} className="hover:bg-[#F9FBFA]">
                      <td className="py-3 px-4 font-mono text-xs text-[#6B7E76] tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F3D2E] whitespace-nowrap">
                        {klp.kode}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#11221B]">
                        {klp.nama}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#52665E]">
                        {desaNama}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {stats.total_kk}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#0F3D2E] tabular-nums">
                        {stats.total_jiwa}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-[#52665E] tabular-nums">
                        {stats.total_laki_laki} / {stats.total_perempuan}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">
                        <div className="font-semibold text-[#0F3D2E]">
                          Klp: {klpSessionCount} sesi
                          {klpSessionCount > 0 ? ` (${klpRate}%)` : ''}
                        </div>
                        <div className="text-[11px] text-[#52665E]">
                          Desa: {desaSessionCount} sesi
                          {desaSessionCount > 0 ? ` (${desaRate}%)` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditKlp(klp)}
                            aria-label={`Edit kelompok ${klp.nama}`}
                            className="p-1.5 rounded-md text-[#14533D] hover:bg-[#E8F0EC] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKlpId(klp.id)}
                            aria-label={`Hapus kelompok ${klp.nama}`}
                            className="p-1.5 rounded-md text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 3: Akun Login & Kata Sandi */}
      <section aria-label="Daftar Akun Login Wilayah" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#14533D]" />
            <h2 className="text-base font-bold text-[#11221B]">
              Akun Login &amp; Kata Sandi ({filteredAccounts.length})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-acc-role"
              className="text-xs font-semibold text-[#52665E]"
            >
              Filter Peran:
            </label>
            <select
              id="filter-acc-role"
              value={filterAccountRole}
              onChange={(e) =>
                setFilterAccountRole(e.target.value as 'Semua' | RoleLevel)
              }
              className="px-3 py-1.5 rounded-lg border border-[#CBD8D1] bg-white text-xs font-medium focus:outline-none focus:border-[#14533D]"
            >
              <option value="Semua">Semua ({accountCredentials.length})</option>
              <option value="kelompok">Kelompok</option>
              <option value="desa">Desa</option>
              <option value="daerah">Daerah</option>
            </select>
          </div>
        </div>

        <div className="bg-white border border-[#DCE5E0] rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE5E0] bg-[#F6F8F7] text-xs font-semibold text-[#52665E]">
                  <th className="py-3 px-4 w-12">No</th>
                  <th className="py-3 px-4">Peran</th>
                  <th className="py-3 px-4">Wilayah</th>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4">Kata Sandi</th>
                  <th className="py-3 px-4 text-right">Ubah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0] text-sm">
                {filteredAccounts.map((acc, idx) => (
                  <tr key={acc.id} className="hover:bg-[#F9FBFA]">
                    <td className="py-3 px-4 font-mono text-xs text-[#6B7E76] tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-[#14533D] capitalize">
                      {acc.role}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#11221B]">
                        {acc.entityNama}
                      </div>
                      <div className="text-xs text-[#52665E]">
                        {acc.entityKode}
                        {acc.parentNama ? ` · ${acc.parentNama}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F3D2E]">
                      {acc.username}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#11221B]">
                      {acc.password}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditAccount(acc)}
                        aria-label={`Ubah akun ${acc.entityNama}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-[#14533D] hover:bg-[#E8F0EC] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Ubah Sandi</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Modal Edit Akun */}
      {editingAccount && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-edit-akun-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F17]/50 backdrop-blur-[1px]"
        >
          <div className="bg-white border border-[#DCE5E0] rounded-xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBF0ED]">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#14533D]" />
                <h2
                  id="modal-edit-akun-title"
                  className="text-base font-bold text-[#11221B]"
                >
                  Ubah Akun {editingAccount.entityNama}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingAccount(null)}
                className="p-1.5 rounded-lg text-[#52665E] hover:bg-[#EEF3F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitAccount} className="p-6 space-y-4">
              {accError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                >
                  {accError}
                </div>
              )}
              <div>
                <label
                  htmlFor="input-acc-username"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Username *
                </label>
                <input
                  id="input-acc-username"
                  type="text"
                  value={accUsername}
                  onChange={(e) => setAccUsername(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="input-acc-password"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Kata Sandi Baru *
                </label>
                <input
                  id="input-acc-password"
                  type="text"
                  value={accPassword}
                  onChange={(e) => setAccPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
                  required
                />
              </div>
              <div className="pt-3 border-t border-[#EBF0ED] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingAccount(null)}
                  className="px-4 py-2 rounded-lg border border-[#DCE5E0] bg-white text-sm font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold cursor-pointer"
                >
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Desa */}
      {isDesaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-desa-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F17]/50 backdrop-blur-[1px]"
        >
          <div className="bg-white border border-[#DCE5E0] rounded-xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBF0ED]">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#14533D]" />
                <h2
                  id="modal-desa-title"
                  className="text-base font-bold text-[#11221B]"
                >
                  {editingDesa ? 'Edit Data Desa' : 'Tambah Desa Baru'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsDesaModalOpen(false)}
                className="p-1.5 rounded-lg text-[#52665E] hover:bg-[#EEF3F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitDesa} className="p-6 space-y-4">
              {desaError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                >
                  {desaError}
                </div>
              )}
              <div>
                <label
                  htmlFor="input-desa-kode"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Kode Desa *
                </label>
                <input
                  id="input-desa-kode"
                  type="text"
                  value={desaKode}
                  onChange={(e) => setDesaKode(e.target.value)}
                  placeholder="Contoh: DS-MLT"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="input-desa-nama"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Nama Desa *
                </label>
                <input
                  id="input-desa-nama"
                  type="text"
                  value={desaNama}
                  onChange={(e) => setDesaNama(e.target.value)}
                  placeholder="Contoh: Desa Anggrek"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm focus:outline-none focus:border-[#14533D]"
                  required
                />
              </div>
              <div className="pt-3 border-t border-[#EBF0ED] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsDesaModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#DCE5E0] bg-white text-sm font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingDesa ? 'Simpan Perubahan' : 'Simpan Desa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Kelompok */}
      {isKlpModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-wilayah-klp-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F17]/50 backdrop-blur-[1px]"
        >
          <div className="bg-white border border-[#DCE5E0] rounded-xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBF0ED]">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#14533D]" />
                <h2
                  id="modal-wilayah-klp-title"
                  className="text-base font-bold text-[#11221B]"
                >
                  {editingKlp ? 'Edit Data Kelompok' : 'Tambah Kelompok Baru'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsKlpModalOpen(false)}
                className="p-1.5 rounded-lg text-[#52665E] hover:bg-[#EEF3F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitKlp} className="p-6 space-y-4">
              {klpError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                >
                  {klpError}
                </div>
              )}
              <div>
                <label
                  htmlFor="input-wilayah-klp-desa"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Desa Naungan *
                </label>
                <select
                  id="input-wilayah-klp-desa"
                  value={klpDesaId}
                  onChange={(e) => setKlpDesaId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] bg-white text-sm focus:outline-none focus:border-[#14533D]"
                  required
                >
                  {desaList.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nama} ({d.kode})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="input-wilayah-klp-kode"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Kode Kelompok *
                </label>
                <input
                  id="input-wilayah-klp-kode"
                  type="text"
                  value={klpKode}
                  onChange={(e) => setKlpKode(e.target.value)}
                  placeholder="Contoh: KLP-MWR-03"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="input-wilayah-klp-nama"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Nama Kelompok *
                </label>
                <input
                  id="input-wilayah-klp-nama"
                  type="text"
                  value={klpNama}
                  onChange={(e) => setKlpNama(e.target.value)}
                  placeholder="Contoh: Mawar Selatan"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm focus:outline-none focus:border-[#14533D]"
                  required
                />
              </div>
              <div className="pt-3 border-t border-[#EBF0ED] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsKlpModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#DCE5E0] bg-white text-sm font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingKlp ? 'Simpan Perubahan' : 'Simpan Kelompok'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

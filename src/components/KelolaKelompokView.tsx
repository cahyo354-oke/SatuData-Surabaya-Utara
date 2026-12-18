import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  KeyRound,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AttendanceSession,
  DesaEntity,
  JamaahRecord,
  KelompokEntity,
  RoleAccountCredential,
} from '../types/jamaah';
import { computeDashboardStats } from '../utils/jamaahLogic';

interface KelolaKelompokViewProps {
  activeDesa: DesaEntity;
  kelompokList: KelompokEntity[];
  jamaahList: JamaahRecord[];
  sessions: AttendanceSession[];
  accountCredentials: RoleAccountCredential[];
  onUpdateAccountCredential: (
    accountId: string,
    payload: { username: string; password: string }
  ) => void;
  onSaveKelompok: (
    data: { kode: string; nama: string; desa_id: string },
    existingId?: string
  ) => void;
  onDeleteKelompok: (id: string) => void;
  onSelectKelompokToMaster?: (kelompokId: string) => void;
}

export const KelolaKelompokView: React.FC<KelolaKelompokViewProps> = ({
  activeDesa,
  kelompokList,
  jamaahList,
  sessions,
  accountCredentials,
  onUpdateAccountCredential,
  onSaveKelompok,
  onDeleteKelompok,
  onSelectKelompokToMaster,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KelompokEntity | null>(null);
  const [kode, setKode] = useState('');
  const [nama, setNama] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingAccount, setEditingAccount] =
    useState<RoleAccountCredential | null>(null);
  const [accUsername, setAccUsername] = useState('');
  const [accPassword, setAccPassword] = useState('');
  const [accError, setAccError] = useState('');

  const desaKelompok = useMemo(
    () => kelompokList.filter((k) => k.desa_id === activeDesa.id),
    [kelompokList, activeDesa.id]
  );

  const rows = useMemo(() => {
    const desaSessions = sessions.filter(
      (s) => s.tingkat_sambung === 'Desa' && s.desa_id === activeDesa.id
    );
    return desaKelompok.map((klp) => {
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

      const account = accountCredentials.find(
        (acc) => acc.role === 'kelompok' && acc.entityId === klp.id
      );
      return {
        klp,
        stats,
        sessionCount: klpSessions.length,
        klpRate,
        desaSessionCount: desaSessions.length,
        desaRate,
        account,
      };
    });
  }, [desaKelompok, jamaahList, sessions, activeDesa.id, accountCredentials]);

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

  const openAdd = () => {
    setEditingItem(null);
    const nextNum = String(desaKelompok.length + 1).padStart(2, '0');
    setKode(`${activeDesa.kode.replace('DS-', 'KLP-')}-${nextNum}`);
    setNama('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEdit = (item: KelompokEntity) => {
    setEditingItem(item);
    setKode(item.kode);
    setNama(item.nama);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedKode = kode.trim().toUpperCase();
    const trimmedNama = nama.trim();
    if (!trimmedKode || !trimmedNama) {
      setFormError('Kode Kelompok dan Nama Kelompok wajib diisi.');
      return;
    }

    const duplicateKode = kelompokList.some(
      (k) =>
        k.kode.toLowerCase() === trimmedKode.toLowerCase() &&
        k.id !== editingItem?.id
    );
    if (duplicateKode) {
      setFormError(`Kode "${trimmedKode}" sudah digunakan kelompok lain.`);
      return;
    }

    onSaveKelompok(
      {
        kode: trimmedKode,
        nama: trimmedNama,
        desa_id: activeDesa.id,
      },
      editingItem?.id
    );
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const deleteTarget = rows.find((r) => r.klp.id === confirmDeleteId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14533D] mb-1">
            Manajemen Wilayah · {activeDesa.nama} ({activeDesa.kode})
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#11221B]">
            Kelola Kelompok
          </h1>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kelompok</span>
        </button>
      </div>

      {/* Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#DCE5E0] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52665E]">Desa Naungan</p>
          <div className="mt-2 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#14533D] shrink-0" />
            <span className="text-lg font-bold text-[#0F3D2E] truncate">
              {activeDesa.nama}
            </span>
          </div>
        </div>
        <div className="bg-white border border-[#DCE5E0] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52665E]">Total Kelompok</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-semibold text-[#0F3D2E] tabular-nums">
              {desaKelompok.length}
            </span>
            <span className="text-xs text-[#52665E]">Kelompok aktif</span>
          </div>
        </div>
        <div className="bg-white border border-[#DCE5E0] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52665E]">
            Total Jama&apos;ah se-Desa
          </p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-semibold text-[#0F3D2E] tabular-nums">
              {rows.reduce((sum, r) => sum + r.stats.total_jiwa, 0)}
            </span>
            <span className="text-xs font-mono text-[#52665E] tabular-nums">
              {rows.reduce((sum, r) => sum + r.stats.total_kk, 0)} KK
            </span>
          </div>
        </div>
      </section>

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className={`rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            deleteTarget.stats.total_jiwa > 0
              ? 'bg-amber-50 border-amber-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                deleteTarget.stats.total_jiwa > 0
                  ? 'text-amber-700'
                  : 'text-red-700'
              }`}
            />
            <div>
              {deleteTarget.stats.total_jiwa > 0 ? (
                <>
                  <h2 className="text-sm font-semibold text-amber-950">
                    Kelompok {deleteTarget.klp.nama} tidak dapat dihapus
                  </h2>
                  <p className="text-xs text-amber-800 mt-0.5">
                    Masih terdapat{' '}
                    <strong className="font-mono">
                      {deleteTarget.stats.total_jiwa}
                    </strong>{' '}
                    data jama&apos;ah di kelompok ini. Pindahkan atau hapus data
                    jama&apos;ah terlebih dahulu melalui menu Data Jama&apos;ah.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-sm font-semibold text-red-900">
                    Hapus Kelompok {deleteTarget.klp.nama}?
                  </h2>
                  <p className="text-xs text-red-700 mt-0.5">
                    Kode {deleteTarget.klp.kode} akan dihapus dari daftar
                    kelompok di {activeDesa.nama}.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="px-3 py-1.5 rounded-lg border border-[#DCE5E0] bg-white text-xs font-medium text-[#11221B] hover:bg-[#F6F8F7] cursor-pointer whitespace-nowrap"
            >
              Tutup
            </button>
            {deleteTarget.stats.total_jiwa === 0 && (
              <button
                type="button"
                onClick={() => {
                  onDeleteKelompok(deleteTarget.klp.id);
                  setConfirmDeleteId(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Ya, Hapus Kelompok
              </button>
            )}
          </div>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden md:block bg-white border border-[#DCE5E0] rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DCE5E0] bg-[#F6F8F7] text-xs font-semibold text-[#52665E]">
              <th className="py-3 px-4 w-12">No</th>
              <th className="py-3 px-4">Kode</th>
              <th className="py-3 px-4">Nama Kelompok</th>
              <th className="py-3 px-4 text-right">Total KK</th>
              <th className="py-3 px-4 text-right">Total Jiwa</th>
              <th className="py-3 px-4 text-right">L / P</th>
              <th className="py-3 px-4">Tingkat Sambung</th>
              <th className="py-3 px-4">Akun Login</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF3F0] text-sm">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-10 text-center text-[#52665E]">
                  Belum ada Kelompok di {activeDesa.nama}. Klik &ldquo;Tambah
                  Kelompok&rdquo; untuk memulai.
                </td>
              </tr>
            ) : (
              rows.map(
                (
                  {
                    klp,
                    stats,
                    sessionCount,
                    klpRate,
                    desaSessionCount,
                    desaRate,
                    account,
                  },
                  idx
                ) => (
                <tr key={klp.id} className="hover:bg-[#F9FBFA] transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs text-[#6B7E76] tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#0F3D2E] whitespace-nowrap">
                    {klp.kode}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#11221B]">{klp.nama}</div>
                    {onSelectKelompokToMaster && (
                      <button
                        type="button"
                        onClick={() => onSelectKelompokToMaster(klp.id)}
                        className="text-xs text-[#14533D] hover:underline mt-0.5 cursor-pointer"
                      >
                        Lihat data jama&apos;ah
                      </button>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                    {stats.total_kk}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#0F3D2E] tabular-nums">
                    {stats.total_jiwa}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs text-[#52665E] tabular-nums">
                    {stats.total_laki_laki} / {stats.total_perempuan}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                    <div className="font-semibold text-[#0F3D2E]">
                      Klp: {sessionCount} sesi
                      {sessionCount > 0 ? ` (${klpRate}%)` : ''}
                    </div>
                    <div className="text-[11px] text-[#52665E]">
                      Desa: {desaSessionCount} sesi
                      {desaSessionCount > 0 ? ` (${desaRate}%)` : ''}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    {account && (
                      <div className="text-xs">
                        <div className="font-mono font-semibold text-[#0F3D2E]">
                          {account.username}
                        </div>
                        <div className="font-mono text-[11px] text-[#52665E]">
                          Sandi: {account.password}
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      {account && (
                        <button
                          type="button"
                          onClick={() => openEditAccount(account)}
                          aria-label={`Ubah sandi ${klp.nama}`}
                          className="p-1.5 rounded-md text-[#B45309] hover:bg-amber-50 cursor-pointer"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(klp)}
                        aria-label={`Edit kelompok ${klp.nama}`}
                        className="p-1.5 rounded-md text-[#14533D] hover:bg-[#E8F0EC] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(klp.id)}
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

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {rows.length === 0 ? (
          <div className="bg-white border border-[#DCE5E0] rounded-xl p-8 text-center text-sm text-[#52665E]">
            Belum ada Kelompok di {activeDesa.nama}.
          </div>
        ) : (
          rows.map(({ klp, stats, sessionCount, klpRate, desaSessionCount, desaRate }) => (
            <div
              key={klp.id}
              className="bg-white border border-[#DCE5E0] rounded-xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-xs font-semibold text-[#14533D]">
                    {klp.kode}
                  </div>
                  <h3 className="text-base font-bold text-[#11221B] mt-0.5">
                    {klp.nama}
                  </h3>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(klp)}
                    aria-label={`Edit kelompok ${klp.nama}`}
                    className="p-2 rounded-lg text-[#14533D] hover:bg-[#E8F0EC] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(klp.id)}
                    aria-label={`Hapus kelompok ${klp.nama}`}
                    className="p-2 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EEF3F0] text-xs font-mono tabular-nums">
                <div>
                  <div className="text-[#6B7E76] font-sans">KK</div>
                  <div className="font-semibold text-[#0F3D2E]">
                    {stats.total_kk}
                  </div>
                </div>
                <div>
                  <div className="text-[#6B7E76] font-sans">Jiwa</div>
                  <div className="font-semibold text-[#0F3D2E]">
                    {stats.total_jiwa} ({stats.total_laki_laki}L/
                    {stats.total_perempuan}P)
                  </div>
                </div>
                <div>
                  <div className="text-[#6B7E76] font-sans">Tingkat Sambung</div>
                  <div className="font-semibold text-[#0F3D2E]">
                    Klp: {sessionCount}{sessionCount > 0 ? ` (${klpRate}%)` : ''}
                  </div>
                  <div className="text-[11px] text-[#52665E]">
                    Desa: {desaSessionCount}{desaSessionCount > 0 ? ` (${desaRate}%)` : ''}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-kelompok-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F17]/50 backdrop-blur-[1px]"
        >
          <div className="bg-white border border-[#DCE5E0] rounded-xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBF0ED]">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#14533D]" />
                <h2
                  id="modal-kelompok-title"
                  className="text-base font-bold text-[#11221B]"
                >
                  {editingItem ? 'Edit Data Kelompok' : 'Tambah Kelompok Baru'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup modal kelompok"
                className="p-1.5 rounded-lg text-[#52665E] hover:bg-[#EEF3F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                >
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#52665E] mb-1">
                  Desa Naungan
                </label>
                <div className="px-3 py-2 rounded-lg bg-[#F6F8F7] border border-[#DCE5E0] text-sm font-medium text-[#11221B]">
                  {activeDesa.nama} ({activeDesa.kode})
                </div>
              </div>

              <div>
                <label
                  htmlFor="input-klp-kode"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Kode Kelompok *
                </label>
                <input
                  id="input-klp-kode"
                  type="text"
                  value={kode}
                  onChange={(e) => setKode(e.target.value)}
                  placeholder="Contoh: KLP-MLT-03"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="input-klp-nama"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Nama Kelompok *
                </label>
                <input
                  id="input-klp-nama"
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Melati Tengah"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm focus:outline-none focus:border-[#14533D]"
                  required
                />
              </div>

              <div className="pt-3 border-t border-[#EBF0ED] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#DCE5E0] bg-white hover:bg-[#F6F8F7] text-sm font-medium text-[#11221B] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingItem ? 'Simpan Perubahan' : 'Simpan Kelompok'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Akun Kelompok */}
      {editingAccount && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-klp-akun-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F17]/50 backdrop-blur-[1px]"
        >
          <div className="bg-white border border-[#DCE5E0] rounded-xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBF0ED]">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#14533D]" />
                <h2
                  id="modal-klp-akun-title"
                  className="text-base font-bold text-[#11221B]"
                >
                  Akun Login {editingAccount.entityNama}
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
                  htmlFor="input-klp-acc-username"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Username *
                </label>
                <input
                  id="input-klp-acc-username"
                  type="text"
                  value={accUsername}
                  onChange={(e) => setAccUsername(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="input-klp-acc-password"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Kata Sandi Baru *
                </label>
                <input
                  id="input-klp-acc-password"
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
    </div>
  );
};

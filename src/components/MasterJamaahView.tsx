import React, { useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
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
  formatTanggalIndonesia,
  formatWhatsappUrl,
  getEffectiveJenjang,
} from '../utils/jamaahLogic';

interface MasterJamaahViewProps {
  activeRole: RoleLevel;
  scopeTitle: string;
  jamaahList: JamaahRecord[];
  dapukanCatalog: DapukanCatalog;
  desaList: DesaEntity[];
  kelompokList: KelompokEntity[];
  initialJenjangFilter?: JenjangStatus | 'Semua';
  initialDesaFilter?: string;
  initialKelompokFilter?: string;
  onOpenAdd: () => void;
  onOpenEdit: (record: JamaahRecord) => void;
  onDelete: (id: string) => void;
  onOpenUploadModal: () => void;
  onDownloadTemplate: () => void;
  onExportAll: () => void;
}

export const MasterJamaahView: React.FC<MasterJamaahViewProps> = ({
  activeRole,
  scopeTitle,
  jamaahList,
  dapukanCatalog,
  desaList,
  kelompokList,
  initialJenjangFilter = 'Semua',
  initialDesaFilter = 'Semua',
  initialKelompokFilter = 'Semua',
  onOpenAdd,
  onOpenEdit,
  onDelete,
  onOpenUploadModal,
  onDownloadTemplate,
  onExportAll,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [desaFilter, setDesaFilter] = useState<string>(initialDesaFilter);
  const [kelompokFilter, setKelompokFilter] = useState<string>(
    initialKelompokFilter
  );
  const [jenjangFilter, setJenjangFilter] = useState<JenjangStatus | 'Semua'>(
    initialJenjangFilter
  );
  const [genderFilter, setGenderFilter] = useState<Gender | 'Semua'>('Semua');
  const [maritalFilter, setMaritalFilter] = useState<MaritalStatus | 'Semua'>(
    'Semua'
  );
  const [internalFilter, setInternalFilter] = useState<string>('Semua');
  const [eksternalFilter, setEksternalFilter] = useState<string>('Semua');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const desaMap = useMemo(
    () => new Map(desaList.map((d) => [d.id, d])),
    [desaList]
  );
  const kelompokMap = useMemo(
    () => new Map(kelompokList.map((k) => [k.id, k])),
    [kelompokList]
  );

  // Kelompok options cascade with desaFilter in Daerah role
  const availableKelompokOptions = useMemo(() => {
    if (activeRole === 'daerah' && desaFilter !== 'Semua') {
      return kelompokList.filter((k) => k.desa_id === desaFilter);
    }
    return kelompokList;
  }, [activeRole, desaFilter, kelompokList]);

  const handleDesaFilterChange = (newDesaId: string) => {
    setDesaFilter(newDesaId);
    if (
      newDesaId !== 'Semua' &&
      kelompokFilter !== 'Semua' &&
      kelompokMap.get(kelompokFilter)?.desa_id !== newDesaId
    ) {
      setKelompokFilter('Semua');
    }
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim()) count++;
    if (activeRole === 'daerah' && desaFilter !== 'Semua') count++;
    if (activeRole !== 'kelompok' && kelompokFilter !== 'Semua') count++;
    if (jenjangFilter !== 'Semua') count++;
    if (genderFilter !== 'Semua') count++;
    if (maritalFilter !== 'Semua') count++;
    if (internalFilter !== 'Semua') count++;
    if (eksternalFilter !== 'Semua') count++;
    return count;
  }, [
    activeRole,
    searchQuery,
    desaFilter,
    kelompokFilter,
    jenjangFilter,
    genderFilter,
    maritalFilter,
    internalFilter,
    eksternalFilter,
  ]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setDesaFilter('Semua');
    setKelompokFilter('Semua');
    setJenjangFilter('Semua');
    setGenderFilter('Semua');
    setMaritalFilter('Semua');
    setInternalFilter('Semua');
    setEksternalFilter('Semua');
  };

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jamaahList.filter((item) => {
      if (
        activeRole === 'daerah' &&
        desaFilter !== 'Semua' &&
        item.desa_id !== desaFilter
      ) {
        return false;
      }
      if (
        activeRole !== 'kelompok' &&
        kelompokFilter !== 'Semua' &&
        item.kelompok_id !== kelompokFilter
      ) {
        return false;
      }

      const effectiveJenjang = getEffectiveJenjang(item);
      if (jenjangFilter !== 'Semua' && effectiveJenjang !== jenjangFilter) {
        return false;
      }
      if (genderFilter !== 'Semua' && item.jenis_kelamin !== genderFilter) {
        return false;
      }
      if (
        maritalFilter !== 'Semua' &&
        item.status_pernikahan !== maritalFilter
      ) {
        return false;
      }
      if (
        internalFilter !== 'Semua' &&
        !item.dapukan_internal.includes(internalFilter)
      ) {
        return false;
      }
      if (
        eksternalFilter !== 'Semua' &&
        !item.dapukan_eksternal.includes(eksternalFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.nama_lengkap.toLowerCase().includes(q) ||
        item.nij.toLowerCase().includes(q) ||
        (item.no_kk && item.no_kk.toLowerCase().includes(q)) ||
        (item.no_wa && item.no_wa.toLowerCase().includes(q)) ||
        (item.alamat && item.alamat.toLowerCase().includes(q))
      );
    });
  }, [
    jamaahList,
    activeRole,
    desaFilter,
    kelompokFilter,
    searchQuery,
    jenjangFilter,
    genderFilter,
    maritalFilter,
    internalFilter,
    eksternalFilter,
  ]);

  const recordToDelete = jamaahList.find((j) => j.id === confirmDeleteId);

  const pageTitle =
    activeRole === 'desa'
      ? "Data Jama'ah se-Desa"
      : activeRole === 'daerah'
      ? "Data Jama'ah se-Daerah"
      : "Input & Master Data Jama'ah";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14533D] mb-1">
            Basis Data Warga · {scopeTitle} · {jamaahList.length} Terdaftar
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#11221B]">
            {pageTitle}
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onDownloadTemplate}
            title="Unduh format template CSV untuk diisi"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCE5E0] bg-white hover:bg-[#F6F8F7] text-xs font-medium text-[#11221B] cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-[#14533D]" />
            <span>Template CSV</span>
          </button>

          <button
            type="button"
            onClick={onOpenUploadModal}
            title="Upload data jama'ah via file CSV"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#14533D]/40 bg-[#E8F0EC] hover:bg-[#D8E6DE] text-xs font-semibold text-[#0F3D2E] cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Upload className="w-3.5 h-3.5 text-[#14533D]" />
            <span>Upload CSV</span>
          </button>

          <button
            type="button"
            onClick={onExportAll}
            title="Ekspor seluruh data master ke berkas CSV"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCE5E0] bg-white hover:bg-[#F6F8F7] text-xs font-medium text-[#11221B] cursor-pointer whitespace-nowrap shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#14533D]" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdd}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Jama&apos;ah</span>
          </button>
        </div>
      </div>

      {/* Multi-Category Search & Filter Toolbar */}
      <section
        aria-label="Filter Multi Kategori"
        className="bg-white border border-[#DCE5E0] rounded-xl p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EBF0ED]">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#14533D]" />
            <span className="text-xs font-semibold text-[#11221B]">
              {activeRole === 'daerah'
                ? 'Filter Berjenjang (Desa → Kelompok → Kategori)'
                : activeRole === 'desa'
                ? 'Filter Kelompok & Kategori Jama\u2019ah'
                : 'Filter Data Berbagai Kategori'}
            </span>
            {activeFilterCount > 0 && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#14533D] text-white">
                {activeFilterCount} aktif
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-[#52665E] tabular-nums">
              Menampilkan {filteredList.length} dari {jamaahList.length} jiwa
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:text-amber-950 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* 1. Search Query */}
          <div className="sm:col-span-2 relative">
            <label
              htmlFor="filter-search"
              className="block text-[11px] font-semibold text-[#52665E] mb-1"
            >
              Cari Nama / NIJ / KK / WA / Alamat
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6B7E76] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="filter-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ketik nama, NIJ, No. KK, WA, atau alamat..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#CBD8D1] text-xs focus:outline-none focus:border-[#14533D]"
              />
            </div>
          </div>

          {/* Wilayah Cascading Filters for Daerah & Desa */}
          {activeRole === 'daerah' && (
            <div>
              <label
                htmlFor="filter-desa"
                className="block text-[11px] font-semibold text-[#52665E] mb-1"
              >
                Asal Desa
              </label>
              <select
                id="filter-desa"
                value={desaFilter}
                onChange={(e) => handleDesaFilterChange(e.target.value)}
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
                htmlFor="filter-kelompok"
                className="block text-[11px] font-semibold text-[#52665E] mb-1"
              >
                Asal Kelompok
              </label>
              <select
                id="filter-kelompok"
                value={kelompokFilter}
                onChange={(e) => setKelompokFilter(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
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

          {/* Filter Jenjang */}
          <div>
            <label
              htmlFor="filter-jenjang"
              className="block text-[11px] font-semibold text-[#52665E] mb-1"
            >
              Jenjang / Usia
            </label>
            <select
              id="filter-jenjang"
              value={jenjangFilter}
              onChange={(e) =>
                setJenjangFilter(e.target.value as JenjangStatus | 'Semua')
              }
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
            >
              <option value="Semua">Semua Jenjang</option>
              {ALL_JENJANG.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Jenis Kelamin */}
          <div>
            <label
              htmlFor="filter-gender"
              className="block text-[11px] font-semibold text-[#52665E] mb-1"
            >
              Jenis Kelamin
            </label>
            <select
              id="filter-gender"
              value={genderFilter}
              onChange={(e) =>
                setGenderFilter(e.target.value as Gender | 'Semua')
              }
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
            >
              <option value="Semua">Semua Kelamin</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>

          {/* Filter Pernikahan */}
          <div>
            <label
              htmlFor="filter-pernikahan"
              className="block text-[11px] font-semibold text-[#52665E] mb-1"
            >
              Pernikahan
            </label>
            <select
              id="filter-pernikahan"
              value={maritalFilter}
              onChange={(e) =>
                setMaritalFilter(e.target.value as MaritalStatus | 'Semua')
              }
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
            >
              <option value="Semua">Semua Status</option>
              <option value="Belum Menikah">Belum Menikah</option>
              <option value="Sudah Menikah">Sudah Menikah</option>
            </select>
          </div>

          {/* Filter Dapukan Internal */}
          <div>
            <label
              htmlFor="filter-internal"
              className="block text-[11px] font-semibold text-[#52665E] mb-1"
            >
              Dapukan Internal
            </label>
            <select
              id="filter-internal"
              value={internalFilter}
              onChange={(e) => setInternalFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD8D1] text-xs bg-white focus:outline-none focus:border-[#14533D]"
            >
              <option value="Semua">Semua Internal</option>
              {dapukanCatalog.internal.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Dapukan Eksternal */}
          <div className="sm:col-span-2 md:col-span-3 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-semibold text-[#52665E]">
                Dapukan Eksternal:
              </span>
              <button
                type="button"
                onClick={() => setEksternalFilter('Semua')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                  eksternalFilter === 'Semua'
                    ? 'bg-[#14533D] text-white'
                    : 'bg-[#F6F8F7] text-[#52665E] hover:bg-[#EEF3F0]'
                }`}
              >
                Semua
              </button>
              {dapukanCatalog.eksternal.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setEksternalFilter(d)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                    eksternalFilter === d
                      ? 'bg-[#14533D] text-white'
                      : 'bg-[#F6F8F7] text-[#52665E] hover:bg-[#EEF3F0]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      {recordToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          className="bg-red-50 border border-red-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2
              id="confirm-delete-title"
              className="text-sm font-semibold text-red-900"
            >
              Hapus data {recordToDelete.nama_lengkap}?
            </h2>
            <p className="text-xs text-red-700 mt-0.5">
              NIJ {recordToDelete.nij} akan dihapus dari daftar master
              jama&apos;ah.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="px-3 py-1.5 rounded-lg border border-red-200 bg-white text-xs font-medium text-[#11221B] hover:bg-red-50 cursor-pointer whitespace-nowrap"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                onDelete(recordToDelete.id);
                setConfirmDeleteId(null);
              }}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Ya, Hapus Data
            </button>
          </div>
        </div>
      )}

      {/* Desktop Data Table */}
      <div className="hidden md:block bg-white border border-[#DCE5E0] rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCE5E0] bg-[#F6F8F7] text-xs font-semibold text-[#52665E]">
                <th className="py-3 px-3.5 w-10">No</th>
                <th className="py-3 px-3">NIJ</th>
                <th className="py-3 px-3">Nama Lengkap &amp; No. KK</th>
                <th className="py-3 px-3">No. WA &amp; Alamat</th>
                {activeRole !== 'kelompok' && (
                  <th className="py-3 px-3">
                    {activeRole === 'daerah' ? 'Desa / Kelompok' : 'Kelompok'}
                  </th>
                )}
                <th className="py-3 px-3">Gender</th>
                <th className="py-3 px-3">Tgl Lahir &amp; Usia</th>
                <th className="py-3 px-3">Pernikahan</th>
                <th className="py-3 px-3">Status / Jenjang</th>
                <th className="py-3 px-3">Dapukan Internal</th>
                <th className="py-3 px-3">Dapukan Eksternal</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F0] text-sm">
              {filteredList.length === 0 ? (
                <tr>
                  <td
                    colSpan={activeRole !== 'kelompok' ? 12 : 11}
                    className="py-12 px-4 text-center text-[#52665E]"
                  >
                    <div className="max-w-sm mx-auto space-y-2">
                      <p className="font-semibold text-[#11221B]">
                        Tidak ada data yang sesuai filter
                      </p>
                      <p className="text-xs">
                        Silakan sesuaikan kriteria pencarian atau klik tombol
                        Reset Filter di atas.
                      </p>
                      {activeFilterCount > 0 && (
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="mt-2 px-3 py-1.5 rounded-lg bg-[#E8F0EC] text-[#14533D] text-xs font-semibold hover:bg-[#D8E6DE] cursor-pointer"
                        >
                          Reset Semua Filter
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredList.map((item, idx) => {
                  const age = calculateAge(item.tanggal_lahir);
                  const jenjang = getEffectiveJenjang(item);
                  const isFemale = item.jenis_kelamin === 'Perempuan';
                  const klpName =
                    kelompokMap.get(item.kelompok_id)?.nama ||
                    item.kelompok_kode;
                  const desaName = desaMap.get(item.desa_id)?.nama || '-';

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F9FBFA] transition-colors"
                    >
                      <td className="py-3 px-3.5 font-mono text-xs text-[#6B7E76] tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs font-semibold text-[#0F3D2E] tabular-nums whitespace-nowrap">
                        {item.nij}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-[#11221B]">
                          {item.nama_lengkap}
                        </div>
                        <div className="text-xs font-mono text-[#6B7E76] tabular-nums mt-0.5">
                          KK: {item.no_kk || '-'}
                        </div>
                      </td>
                      <td className="py-3 px-3 max-w-[200px]">
                        {(() => {
                          const waUrl = formatWhatsappUrl(item.no_wa);
                          if (item.no_wa && waUrl) {
                            return (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block font-mono text-xs font-medium text-[#14533D] hover:underline tabular-nums"
                              >
                                {item.no_wa}
                              </a>
                            );
                          }
                          return (
                            <div className="font-mono text-xs text-[#52665E] tabular-nums">
                              {item.no_wa || '—'}
                            </div>
                          );
                        })()}
                        <div
                          className="text-xs text-[#52665E] truncate mt-0.5"
                          title={item.alamat || ''}
                        >
                          {item.alamat || '—'}
                        </div>
                      </td>
                      {activeRole !== 'kelompok' && (
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="text-xs font-semibold text-[#11221B]">
                            {klpName}
                          </div>
                          {activeRole === 'daerah' && (
                            <div className="text-[11px] text-[#6B7E76]">
                              {desaName}
                            </div>
                          )}
                        </td>
                      )}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                            isFemale
                              ? 'bg-rose-50 text-rose-800 border border-rose-100'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                          }`}
                        >
                          {item.jenis_kelamin || 'Laki-laki'}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="text-[#11221B] tabular-nums text-xs font-medium">
                          {formatTanggalIndonesia(item.tanggal_lahir)}
                        </div>
                        <div className="text-xs font-mono text-[#52665E] tabular-nums">
                          {age} tahun
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#3E524A] whitespace-nowrap">
                        {item.status_pernikahan}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded bg-[#E8F0EC] text-[#0F3D2E] text-xs font-semibold">
                          {jenjang}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#3E524A]">
                        {item.dapukan_internal.length > 0
                          ? item.dapukan_internal.join(', ')
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-xs text-[#3E524A]">
                        {item.dapukan_eksternal.length > 0
                          ? item.dapukan_eksternal.join(', ')
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onOpenEdit(item)}
                            aria-label={`Edit ${item.nama_lengkap}`}
                            className="p-1.5 rounded-md text-[#14533D] hover:bg-[#E8F0EC] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Hapus ${item.nama_lengkap}`}
                            className="p-1.5 rounded-md text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {filteredList.length === 0 ? (
          <div className="bg-white border border-[#DCE5E0] rounded-xl p-8 text-center text-sm text-[#52665E] space-y-2">
            <p className="font-semibold text-[#11221B]">
              Tidak ada data jama&apos;ah yang sesuai.
            </p>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-1 px-3 py-1.5 rounded-lg bg-[#E8F0EC] text-[#14533D] text-xs font-semibold hover:bg-[#D8E6DE] cursor-pointer"
              >
                Reset Semua Filter
              </button>
            )}
          </div>
        ) : (
          filteredList.map((item, idx) => {
            const age = calculateAge(item.tanggal_lahir);
            const jenjang = getEffectiveJenjang(item);
            const isFemale = item.jenis_kelamin === 'Perempuan';
            const klpName =
              kelompokMap.get(item.kelompok_id)?.nama || item.kelompok_kode;
            const desaName = desaMap.get(item.desa_id)?.nama || '-';

            return (
              <div
                key={item.id}
                className="bg-white border border-[#DCE5E0] rounded-xl p-4 space-y-3 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-mono text-[#6B7E76] tabular-nums">
                        #{idx + 1} · {item.nij}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.2 rounded ${
                          isFemale
                            ? 'bg-rose-50 text-rose-800'
                            : 'bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        {item.jenis_kelamin || 'Laki-laki'}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-[#11221B] mt-0.5">
                      {item.nama_lengkap}
                    </h3>
                    <div className="text-xs text-[#52665E] mt-1 tabular-nums">
                      {jenjang} · {age} th · {item.status_pernikahan}
                    </div>
                    {activeRole !== 'kelompok' && (
                      <div className="text-xs font-medium text-[#14533D] mt-0.5">
                        {activeRole === 'daerah'
                          ? `${desaName} · ${klpName}`
                          : klpName}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenEdit(item)}
                      aria-label={`Edit ${item.nama_lengkap}`}
                      className="p-2 rounded-lg text-[#14533D] hover:bg-[#E8F0EC] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Hapus ${item.nama_lengkap}`}
                      className="p-2 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#EEF3F0] text-xs text-[#52665E] space-y-1">
                  <div className="font-mono tabular-nums">
                    No. KK: {item.no_kk || '-'} · Lahir:{' '}
                    {formatTanggalIndonesia(item.tanggal_lahir)}
                  </div>
                  <div>
                    No. WA:{' '}
                    {(() => {
                      const waUrl = formatWhatsappUrl(item.no_wa);
                      if (item.no_wa && waUrl) {
                        return (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono font-medium text-[#14533D] hover:underline tabular-nums"
                          >
                            {item.no_wa}
                          </a>
                        );
                      }
                      return (
                        <span className="font-mono text-[#11221B]">
                          {item.no_wa || '—'}
                        </span>
                      );
                    })()}
                  </div>
                  <div>
                    Alamat:{' '}
                    <span className="text-[#11221B]">
                      {item.alamat || '—'}
                    </span>
                  </div>
                  <div>
                    Internal:{' '}
                    <span className="text-[#11221B]">
                      {item.dapukan_internal.length > 0
                        ? item.dapukan_internal.join(', ')
                        : '—'}
                    </span>
                  </div>
                  <div>
                    Eksternal:{' '}
                    <span className="text-[#11221B]">
                      {item.dapukan_eksternal.length > 0
                        ? item.dapukan_eksternal.join(', ')
                        : '—'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

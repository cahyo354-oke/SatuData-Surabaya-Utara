import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  UploadCloud,
  X,
} from 'lucide-react';
import { CsvImportCandidate, CsvImportResult } from '../types/jamaah';
import {
  calculateAge,
  formatTanggalIndonesia,
  generateJamaahTemplateCsv,
  parseJamaahCsv,
} from '../utils/jamaahLogic';

interface CsvUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmImport: (
    candidates: CsvImportCandidate[],
    mode: 'append' | 'upsert'
  ) => void;
}

export const CsvUploadModal: React.FC<CsvUploadModalProps> = ({
  isOpen,
  onClose,
  onConfirmImport,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [fileError, setFileError] = useState('');
  const [parseResult, setParseResult] = useState<CsvImportResult | null>(null);
  const [importMode, setImportMode] = useState<'append' | 'upsert'>('append');
  const [isDragging, setIsDragging] = useState(false);

  if (!isOpen) return null;

  const handleDownloadTemplate = () => {
    const csvContent = generateJamaahTemplateCsv();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'template_master_jamaah.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const processFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setFileError('Mohon pilih berkas dengan format .csv');
      return;
    }
    setFileError('');
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const res = parseJamaahCsv(text);
      setParseResult(res);
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleReset = () => {
    setFileName('');
    setFileError('');
    setParseResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImport = () => {
    if (!parseResult || parseResult.validRecords.length === 0) return;
    onConfirmImport(parseResult.validRecords, importMode);
    handleReset();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F17]/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-upload-title"
    >
      <div className="bg-white border border-[#DCE5E0] rounded-xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBF0ED]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E8F0EC] text-[#14533D] flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="csv-upload-title"
                className="text-lg font-bold text-[#11221B]"
              >
                Upload &amp; Import Data Master Jama&apos;ah
              </h2>
              <p className="text-xs text-[#52665E]">
                Impor data jama&apos;ah sekaligus menggunakan berkas CSV
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal import CSV"
            className="p-1.5 rounded-lg text-[#52665E] hover:text-[#11221B] hover:bg-[#EEF3F0] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-5 flex-1">
          {/* Download Template Banner */}
          <div className="bg-[#F6F8F7] border border-[#DCE5E0] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#11221B]">
                Belum memiliki format berkas?
              </h3>
              <p className="text-xs text-[#52665E] mt-0.5">
                Unduh template resmi berisikan contoh kolom: NIJ, Nama Lengkap,
                Jenis Kelamin, No. KK, No. WhatsApp, Alamat, Tanggal Lahir, dsb.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#CBD8D1] hover:bg-[#F2F6F4] text-xs font-semibold text-[#14533D] cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Download Template CSV</span>
            </button>
          </div>

          {fileError && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
              <span>{fileError}</span>
            </div>
          )}

          {/* Upload Drop Zone */}
          {!parseResult ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-[#14533D] bg-[#E8F0EC]/50'
                  : 'border-[#CBD8D1] hover:border-[#14533D] bg-[#FBFDFB]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="mx-auto w-12 h-12 rounded-full bg-[#E8F0EC] text-[#14533D] flex items-center justify-center mb-3">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-[#11221B]">
                Klik untuk memilih berkas CSV atau seret berkas ke sini
              </p>
              <p className="text-xs text-[#6B7E76] mt-1">
                Mendukung berkas CSV standar (pemisah koma / titik koma)
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F6F8F7] border border-[#DCE5E0]">
                <div className="flex items-center gap-2 min-w-0">
                  <FileSpreadsheet className="w-4 h-4 text-[#14533D] shrink-0" />
                  <span className="text-sm font-semibold text-[#11221B] truncate">
                    {fileName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-semibold text-red-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  Ganti Berkas
                </button>
              </div>

              {/* Status Counters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-[#E8F5EE] border border-[#14533D]/25">
                  <div className="text-xs text-[#14533D] font-medium">
                    Data Valid Siap Diimpor
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#0F3D2E] tabular-nums mt-0.5">
                    {parseResult.validRecords.length}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <div className="text-xs text-amber-900 font-medium">
                    Peringatan Tanggal
                  </div>
                  <div className="font-mono text-2xl font-bold text-amber-800 tabular-nums mt-0.5">
                    {parseResult.warnings.length}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                  <div className="text-xs text-red-900 font-medium">
                    Baris Error / Dilewati
                  </div>
                  <div className="font-mono text-2xl font-bold text-red-700 tabular-nums mt-0.5">
                    {parseResult.errors.length}
                  </div>
                </div>
              </div>

              {/* Import Mode Selector */}
              <div className="p-4 rounded-lg bg-[#F6F8F7] border border-[#DCE5E0] space-y-2">
                <span className="text-xs font-semibold text-[#11221B]">
                  Pilih Metode Impor:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <label className="flex items-start gap-2.5 p-2.5 rounded-lg border bg-white cursor-pointer hover:border-[#14533D]">
                    <input
                      type="radio"
                      name="importMode"
                      value="append"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                      className="mt-0.5 accent-[#14533D]"
                    />
                    <div>
                      <div className="font-medium text-xs text-[#11221B]">
                        Tambahkan ke data yang ada (Append)
                      </div>
                      <div className="text-[11px] text-[#6B7E76]">
                        Seluruh data baru akan ditambahkan tanpa menghapus data
                        lama.
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 p-2.5 rounded-lg border bg-white cursor-pointer hover:border-[#14533D]">
                    <input
                      type="radio"
                      name="importMode"
                      value="upsert"
                      checked={importMode === 'upsert'}
                      onChange={() => setImportMode('upsert')}
                      className="mt-0.5 accent-[#14533D]"
                    />
                    <div>
                      <div className="font-medium text-xs text-[#11221B]">
                        Perbarui jika NIJ sama (Upsert)
                      </div>
                      <div className="text-[11px] text-[#6B7E76]">
                        Jika NIJ sudah ada, data lama akan diperbarui sesuai
                        berkas CSV.
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Errors Display */}
              {parseResult.errors.length > 0 && (
                <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5 text-red-900">
                    <AlertCircle className="w-4 h-4" />
                    <span>Terdapat {parseResult.errors.length} baris yang tidak dapat diproses:</span>
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                    {parseResult.errors.slice(0, 5).map((err, i) => (
                      <li key={i}>
                        Baris {err.line}: {err.message}
                      </li>
                    ))}
                    {parseResult.errors.length > 5 && (
                      <li>...dan {parseResult.errors.length - 5} baris lainnya.</li>
                    )}
                  </ul>
                </div>
              )}

              {/* Preview Table */}
              {parseResult.validRecords.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#52665E]">
                    <span className="font-semibold text-[#11221B]">
                      Pratinjau Data (Menampilkan hingga 8 baris pertama):
                    </span>
                    <span className="font-mono tabular-nums">
                      Total: {parseResult.validRecords.length} baris
                    </span>
                  </div>

                  <div className="border border-[#DCE5E0] rounded-lg overflow-x-auto max-h-56">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F6F8F7] border-b border-[#DCE5E0] text-[#52665E] sticky top-0">
                        <tr>
                          <th className="py-2 px-3">NIJ</th>
                          <th className="py-2 px-3">Nama Lengkap</th>
                          <th className="py-2 px-3">No. WA / Alamat</th>
                          <th className="py-2 px-3">Jenis Kelamin</th>
                          <th className="py-2 px-3">Tgl Lahir &amp; Usia</th>
                          <th className="py-2 px-3">Status / Jenjang</th>
                          <th className="py-2 px-3">Dapukan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF3F0]">
                        {parseResult.validRecords.slice(0, 8).map((rec, i) => {
                          const age = calculateAge(rec.tanggal_lahir);
                          return (
                            <tr key={i} className="hover:bg-[#F9FBFA]">
                              <td className="py-2 px-3 font-mono font-medium text-[#0F3D2E]">
                                {rec.nij}
                              </td>
                              <td className="py-2 px-3 font-medium text-[#11221B]">
                                {rec.nama_lengkap}
                              </td>
                              <td className="py-2 px-3 text-[#52665E] max-w-[160px]">
                                <div className="font-mono text-[11px]">
                                  {rec.no_wa || '—'}
                                </div>
                                <div className="truncate text-[11px]">
                                  {rec.alamat || '—'}
                                </div>
                              </td>
                              <td className="py-2 px-3">
                                <span
                                  className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                    rec.jenis_kelamin === 'Perempuan'
                                      ? 'bg-rose-50 text-rose-800'
                                      : 'bg-blue-50 text-blue-800'
                                  }`}
                                >
                                  {rec.jenis_kelamin}
                                </span>
                              </td>
                              <td className="py-2 px-3 tabular-nums">
                                {formatTanggalIndonesia(rec.tanggal_lahir)} ({age} th)
                              </td>
                              <td className="py-2 px-3">
                                <span className="inline-block px-1.5 py-0.5 rounded bg-[#E8F0EC] text-[#0F3D2E] text-[10px] font-semibold">
                                  {rec.status_jenjang}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-[#52665E] truncate max-w-[140px]">
                                {[
                                  ...rec.dapukan_internal,
                                  ...rec.dapukan_eksternal,
                                ].join(', ') || '—'}
                              </td>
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
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#EBF0ED] flex items-center justify-end gap-3 bg-[#FAFCFB] rounded-b-xl">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#DCE5E0] bg-white hover:bg-[#F6F8F7] text-sm font-medium text-[#11221B] cursor-pointer whitespace-nowrap"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!parseResult || parseResult.validRecords.length === 0}
            onClick={handleImport}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] disabled:opacity-40 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              Impor {parseResult?.validRecords.length ?? 0} Data Jama&apos;ah
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

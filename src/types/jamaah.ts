export type RoleLevel = 'kelompok' | 'desa' | 'daerah';

export type MenuId =
  | 'dashboard'
  | 'master-jamaah'
  | 'pengajian'
  | 'laporan'
  | 'kelola-kelompok'
  | 'kelola-wilayah';

export type Gender = 'Laki-laki' | 'Perempuan';

export type MaritalStatus = 'Belum Menikah' | 'Sudah Menikah';

export type JenjangStatus =
  | 'Batita'
  | 'PAUD'
  | 'Caberawit Kelas 1'
  | 'Caberawit Kelas 2'
  | 'Caberawit Kelas 3'
  | 'Caberawit Kelas 4'
  | 'Caberawit Kelas 5'
  | 'Caberawit Kelas 6'
  | 'Pra Remaja'
  | 'Remaja'
  | 'Pra Nikah'
  | 'Dewasa';

export type PengajianCategory = Exclude<JenjangStatus, 'Batita'>;

export type TingkatSambung = 'Kelompok' | 'Desa' | 'Daerah';

export type AttendanceStatus = 'Hadir' | 'Sakit' | 'Ijin' | 'Alfa';

export type AbsentReason = Exclude<AttendanceStatus, 'Hadir'>;

export const ABSENT_REASONS: AbsentReason[] = ['Sakit', 'Ijin', 'Alfa'];

export const GENDER_OPTIONS: Gender[] = ['Laki-laki', 'Perempuan'];

export const ALL_JENJANG: JenjangStatus[] = [
  'Batita',
  'PAUD',
  'Caberawit Kelas 1',
  'Caberawit Kelas 2',
  'Caberawit Kelas 3',
  'Caberawit Kelas 4',
  'Caberawit Kelas 5',
  'Caberawit Kelas 6',
  'Pra Remaja',
  'Remaja',
  'Pra Nikah',
  'Dewasa',
];

export const PENGAJIAN_CATEGORIES: PengajianCategory[] = [
  'PAUD',
  'Caberawit Kelas 1',
  'Caberawit Kelas 2',
  'Caberawit Kelas 3',
  'Caberawit Kelas 4',
  'Caberawit Kelas 5',
  'Caberawit Kelas 6',
  'Pra Remaja',
  'Remaja',
  'Pra Nikah',
  'Dewasa',
];

export const TINGKAT_SAMBUNG_OPTIONS: TingkatSambung[] = [
  'Kelompok',
  'Desa',
  'Daerah',
];

export const DEFAULT_DAPUKAN_INTERNAL: string[] = [
  'Kyai',
  'Wakil Kyai',
  'Penerobos',
  'Mubaligh',
  'Tim',
  'Seksi',
];

export const DEFAULT_DAPUKAN_EKSTERNAL: string[] = [
  'Persinas',
  'Forsgi',
  'Senkom',
  'LDII',
];

/**
 * Hierarki Wilayah Supabase-ready: Daerah -> Desa -> Kelompok
 */
export interface DaerahEntity {
  id: string;
  kode: string;
  nama: string;
  created_at: string;
  updated_at: string;
}

export interface DesaEntity {
  id: string;
  daerah_id: string;
  kode: string;
  nama: string;
  created_at: string;
  updated_at: string;
}

export interface KelompokEntity {
  id: string;
  daerah_id: string;
  desa_id: string;
  kode: string;
  nama: string;
  created_at: string;
  updated_at: string;
}

/**
 * Supabase-ready entity structures (snake_case timestamps & UUID-compatible ids)
 */
export interface JamaahRecord {
  id: string;
  nij: string;
  nama_lengkap: string;
  jenis_kelamin: Gender;
  no_kk: string;
  alamat?: string;
  no_wa?: string;
  tanggal_lahir: string; // YYYY-MM-DD
  status_pernikahan: MaritalStatus;
  status_jenjang: JenjangStatus;
  is_manual_jenjang: boolean;
  dapukan_internal: string[];
  dapukan_eksternal: string[];
  daerah_id: string;
  desa_id: string;
  kelompok_id: string;
  kelompok_kode: string;
  created_at: string;
  updated_at: string;
}

export interface AttendanceSession {
  id: string;
  tanggal: string; // YYYY-MM-DD
  kategori: PengajianCategory;
  tingkat_sambung: TingkatSambung;
  present_jamaah_ids: string[];
  target_jamaah_ids: string[];
  status_by_jamaah?: Record<string, AttendanceStatus>;
  catatan?: string;
  daerah_id: string;
  desa_id?: string;
  kelompok_id?: string;
  kelompok_kode: string;
  created_at: string;
  updated_at: string;
}

export interface RawPresensiRow {
  id: string;
  tanggal: string;
  jenjang: string;
  tingkat_sambung: string;
  jamaah_id: string;
  hadir: boolean;
  created_at: string;
}

export interface DapukanCatalog {
  internal: string[];
  eksternal: string[];
}

export interface DashboardStats {
  total_kk: number;
  total_jiwa: number;
  total_laki_laki: number;
  total_perempuan: number;
  by_jenjang: Record<JenjangStatus, number>;
}

export interface GroupComparisonRow {
  id: string;
  kode: string;
  nama: string;
  parent_nama?: string;
  sub_count?: number; // jumlah kelompok (untuk level Desa)
  stats: DashboardStats;
  dapukan_internal_count: number;
  dapukan_eksternal_count: number;
  top_dapukan_summary: string;
}

export interface ReportFilter {
  startDate: string;
  endDate: string;
  jenjang: 'Semua' | PengajianCategory;
  tingkatSambung: 'Semua' | TingkatSambung;
  gender?: 'Semua' | Gender;
  desaId?: string;
  kelompokId?: string;
}

export interface AttendanceReportRow {
  jamaah_id: string;
  nij: string;
  nama_lengkap: string;
  jenis_kelamin: Gender;
  status_jenjang: JenjangStatus;
  desa_id: string;
  kelompok_id: string;
  kelompok_kode: string;
  total_pertemuan: number;
  jumlah_hadir: number;
  jumlah_sakit: number;
  jumlah_ijin: number;
  jumlah_alfa: number;
  tidak_hadir: number;
  persentase: number;
}

export interface GroupAttendanceSummary {
  group_id: string;
  kode: string;
  nama: string;
  parent_nama?: string;
  total_jamaah: number;
  total_pertemuan: number;
  total_hadir: number;
  total_slot: number;
  persentase_rata_rata: number;
}

export interface CsvImportCandidate {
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
  kelompok_kode?: string;
}

export interface CsvImportResult {
  validRecords: CsvImportCandidate[];
  errors: { line: number; message: string; raw: string }[];
  warnings: { line: number; message: string }[];
}

export interface AuthSession {
  role: RoleLevel;
  username: string;
  displayName: string;
  assignedDesaId?: string;
  assignedKelompokId?: string;
  loggedInAt: string;
}

export interface RoleAccountCredential {
  id: string; // `${role}:${entityId}`
  role: RoleLevel;
  entityId: string;
  entityKode: string;
  entityNama: string;
  parentNama?: string;
  username: string;
  password: string;
}

export interface AttendanceTrendPoint {
  id: string;
  tanggal: string;
  shortDate: string;
  kategori: PengajianCategory;
  tingkat_sambung: TingkatSambung;
  hadir: number;
  total: number;
  persentase: number;
  catatan?: string;
  kelompok_kode: string;
}

export interface JenjangAttendanceStat {
  jenjang: PengajianCategory;
  sessionCount: number;
  hadir: number;
  total: number;
  persentase: number;
}

export interface SambungAttendanceStat {
  tingkat: TingkatSambung;
  sessionCount: number;
  hadir: number;
  total: number;
  persentase: number;
}

export interface GenderAttendanceStat {
  gender: Gender;
  pesertaCount: number;
  hadir: number;
  total: number;
  persentase: number;
}

export interface AttentionParticipant {
  jamaah_id: string;
  nij: string;
  nama_lengkap: string;
  jenjang: JenjangStatus;
  kelompok_nama: string;
  desa_nama: string;
  hadir: number;
  total: number;
  persentase: number;
}

export interface AttendanceAnalytics {
  overallRate: number;
  totalSessions: number;
  totalHadirSlots: number;
  totalSakitSlots: number;
  totalIjinSlots: number;
  totalAlfaSlots: number;
  totalTargetSlots: number;
  trendPoints: AttendanceTrendPoint[];
  byJenjang: JenjangAttendanceStat[];
  byTingkatSambung: SambungAttendanceStat[];
  byGender: GenderAttendanceStat[];
  activityTiers: {
    aktifRutin: number; // >= 80%
    cukupAktif: number; // 50 - 79%
    perluPembinaan: number; // < 50%
    belumAdaSesi: number;
  };
  topJenjang: JenjangAttendanceStat | null;
  lowestJenjang: JenjangAttendanceStat | null;
  attentionParticipants: AttentionParticipant[];
  groupRates: GroupAttendanceSummary[];
}

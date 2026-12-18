import {
  AttendanceSession,
  AuthSession,
  DaerahEntity,
  DapukanCatalog,
  DEFAULT_DAPUKAN_EKSTERNAL,
  DEFAULT_DAPUKAN_INTERNAL,
  DesaEntity,
  Gender,
  JamaahRecord,
  KelompokEntity,
  RoleAccountCredential,
  RoleLevel,
} from '../types/jamaah';

const STORAGE_KEYS = {
  DAERAH: 'sima_daerah_v2',
  DESA: 'sima_desa_v2',
  KELOMPOK: 'sima_kelompok_v2',
  JAMAAH: 'sima_jamaah_records_v2',
  SESSIONS: 'sima_attendance_sessions_v2',
  DAPUKAN: 'sima_dapukan_catalog_v1',
  ROLE: 'sima_active_role_v1',
  AUTH_SESSION: 'satudata_auth_session_v1',
  ACCOUNT_CREDENTIALS: 'satudata_account_credentials_v1',
  ACTIVE_DESA: 'sima_active_desa_id_v2',
  ACTIVE_KELOMPOK: 'sima_active_kelompok_id_v2',
  LEGACY_JAMAAH_V1: 'sima_jamaah_records_v1',
  LEGACY_SESSIONS_V1: 'sima_attendance_sessions_v1',
} as const;

export const ROLE_DEMO_CREDENTIALS: Record<
  RoleLevel,
  { username: string; password: string; label: string }
> = {
  kelompok: {
    username: 'kelompok',
    password: 'kelompok354',
    label: 'Kelompok',
  },
  desa: {
    username: 'desa',
    password: 'desa354',
    label: 'Desa',
  },
  daerah: {
    username: 'daerah',
    password: 'daerah354',
    label: 'Daerah',
  },
};

export const SEED_DAERAH: DaerahEntity[] = [
  {
    id: '00000000-0000-4000-a000-000000000001',
    kode: 'DRH-SBY',
    nama: 'Daerah Surabaya Utara',
    created_at: '2026-01-01T08:00:00.000Z',
    updated_at: '2026-01-01T08:00:00.000Z',
  },
];

export const SEED_DESA: DesaEntity[] = [
  {
    id: '00000000-0000-4000-a000-000000000011',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    kode: 'DS-MLT',
    nama: 'Desa Melati',
    created_at: '2026-01-02T08:00:00.000Z',
    updated_at: '2026-01-02T08:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000000012',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    kode: 'DS-MWR',
    nama: 'Desa Mawar',
    created_at: '2026-01-02T08:05:00.000Z',
    updated_at: '2026-01-02T08:05:00.000Z',
  },
];

export const SEED_KELOMPOK: KelompokEntity[] = [
  {
    id: '00000000-0000-4000-a000-000000000101',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kode: 'KLP-MLT-01',
    nama: 'Melati Utara',
    created_at: '2026-01-03T08:00:00.000Z',
    updated_at: '2026-01-03T08:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000000102',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kode: 'KLP-MLT-02',
    nama: 'Melati Selatan',
    created_at: '2026-01-03T08:05:00.000Z',
    updated_at: '2026-01-03T08:05:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000000103',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kode: 'KLP-MWR-01',
    nama: 'Mawar Timur',
    created_at: '2026-01-03T08:10:00.000Z',
    updated_at: '2026-01-03T08:10:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000000104',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kode: 'KLP-MWR-02',
    nama: 'Mawar Barat',
    created_at: '2026-01-03T08:15:00.000Z',
    updated_at: '2026-01-03T08:15:00.000Z',
  },
];

export const SEED_JAMAAH: JamaahRecord[] = [
  // === KELOMPOK 1: Melati Utara (Desa Melati) ===
  {
    id: '00000000-0000-4000-a000-000000001001',
    nij: 'MLT1-001',
    nama_lengkap: 'H. Ahmad Fauzi',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578011205850001',
    tanggal_lahir: '1985-07-30',
    status_pernikahan: 'Sudah Menikah',
    status_jenjang: 'Dewasa',
    is_manual_jenjang: false,
    dapukan_internal: ['Kyai', 'Mubaligh'],
    dapukan_eksternal: ['Senkom'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-10T08:00:00.000Z',
    updated_at: '2026-01-10T08:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001002',
    nij: 'MLT1-002',
    nama_lengkap: 'Siti Aminah',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578011205850001',
    tanggal_lahir: '1990-10-12',
    status_pernikahan: 'Sudah Menikah',
    status_jenjang: 'Dewasa',
    is_manual_jenjang: false,
    dapukan_internal: ['Seksi'],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-10T08:05:00.000Z',
    updated_at: '2026-01-10T08:05:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001003',
    nij: 'MLT1-003',
    nama_lengkap: 'Muhammad Rizqi Ramadhan',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578011205850001',
    tanggal_lahir: '2012-06-18',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Pra Remaja',
    is_manual_jenjang: false,
    dapukan_internal: [],
    dapukan_eksternal: ['Persinas'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-10T08:10:00.000Z',
    updated_at: '2026-01-10T08:10:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001004',
    nij: 'MLT1-004',
    nama_lengkap: 'Aisyah Zahra Putri',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578011205850001',
    tanggal_lahir: '2022-08-20',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'PAUD',
    is_manual_jenjang: false,
    dapukan_internal: [],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-10T08:15:00.000Z',
    updated_at: '2026-01-10T08:15:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001005',
    nij: 'MLT1-005',
    nama_lengkap: 'Budi Santoso',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578012409820002',
    tanggal_lahir: '1982-04-14',
    status_pernikahan: 'Sudah Menikah',
    status_jenjang: 'Dewasa',
    is_manual_jenjang: false,
    dapukan_internal: ['Wakil Kyai', 'Tim'],
    dapukan_eksternal: ['Senkom'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-12T09:00:00.000Z',
    updated_at: '2026-01-12T09:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001006',
    nij: 'MLT1-006',
    nama_lengkap: 'Farhan Abdillah',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578012409820002',
    tanggal_lahir: '2007-11-05',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Remaja',
    is_manual_jenjang: false,
    dapukan_internal: ['Penerobos'],
    dapukan_eksternal: ['Persinas', 'Forsgi'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-12T09:10:00.000Z',
    updated_at: '2026-01-12T09:10:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001007',
    nij: 'MLT1-007',
    nama_lengkap: 'Nadia Kusuma Wardani',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578012409820002',
    tanggal_lahir: '2017-03-11',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Caberawit Kelas 3',
    is_manual_jenjang: false,
    dapukan_internal: [],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-12T09:15:00.000Z',
    updated_at: '2026-01-12T09:15:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001008',
    nij: 'MLT1-008',
    nama_lengkap: 'Bagas Pratama',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578010502000003',
    tanggal_lahir: '2000-02-15',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Pra Nikah',
    is_manual_jenjang: false,
    dapukan_internal: ['Mubaligh', 'Tim'],
    dapukan_eksternal: ['Forsgi'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-15T10:00:00.000Z',
    updated_at: '2026-01-15T10:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001009',
    nij: 'MLT1-009',
    nama_lengkap: 'Salma Nur Hidayah',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578010502000003',
    tanggal_lahir: '2005-04-22',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Remaja',
    is_manual_jenjang: false,
    dapukan_internal: ['Seksi'],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-15T10:15:00.000Z',
    updated_at: '2026-01-15T10:15:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001010',
    nij: 'MLT1-010',
    nama_lengkap: 'Zayd Al-Fatih',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578011906940004',
    tanggal_lahir: '2025-05-14',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Batita',
    is_manual_jenjang: false,
    dapukan_internal: [],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-02-01T07:30:00.000Z',
    updated_at: '2026-02-01T07:30:00.000Z',
  },

  // === KELOMPOK 2: Melati Selatan (Desa Melati) ===
  {
    id: '00000000-0000-4000-a000-000000001011',
    nij: 'MLT2-001',
    nama_lengkap: 'H. Eko Wijaya',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578013001780011',
    tanggal_lahir: '1978-03-21',
    status_pernikahan: 'Sudah Menikah',
    status_jenjang: 'Dewasa',
    is_manual_jenjang: false,
    dapukan_internal: ['Kyai', 'Tim'],
    dapukan_eksternal: ['Senkom'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000102',
    kelompok_kode: 'KLP-MLT-02',
    created_at: '2026-01-11T08:00:00.000Z',
    updated_at: '2026-01-11T08:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001012',
    nij: 'MLT2-002',
    nama_lengkap: 'Dewi Lestari',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578013001780011',
    tanggal_lahir: '1983-09-14',
    status_pernikahan: 'Sudah Menikah',
    status_jenjang: 'Dewasa',
    is_manual_jenjang: false,
    dapukan_internal: ['Seksi'],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000102',
    kelompok_kode: 'KLP-MLT-02',
    created_at: '2026-01-11T08:10:00.000Z',
    updated_at: '2026-01-11T08:10:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001013',
    nij: 'MLT2-003',
    nama_lengkap: 'Rafi Akbar Maulana',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578013001780011',
    tanggal_lahir: '2006-08-09',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Remaja',
    is_manual_jenjang: false,
    dapukan_internal: ['Penerobos'],
    dapukan_eksternal: ['Forsgi'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000102',
    kelompok_kode: 'KLP-MLT-02',
    created_at: '2026-01-11T08:15:00.000Z',
    updated_at: '2026-01-11T08:15:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001014',
    nij: 'MLT2-004',
    nama_lengkap: 'Hana Safira',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578011507990012',
    tanggal_lahir: '2001-12-03',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Pra Nikah',
    is_manual_jenjang: false,
    dapukan_internal: ['Mubaligh'],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000102',
    kelompok_kode: 'KLP-MLT-02',
    created_at: '2026-01-14T09:00:00.000Z',
    updated_at: '2026-01-14T09:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001015',
    nij: 'MLT2-005',
    nama_lengkap: 'Bilal Hakim',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578013001780011',
    tanggal_lahir: '2016-05-19',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Caberawit Kelas 4',
    is_manual_jenjang: false,
    dapukan_internal: [],
    dapukan_eksternal: ['Persinas'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000102',
    kelompok_kode: 'KLP-MLT-02',
    created_at: '2026-01-14T09:20:00.000Z',
    updated_at: '2026-01-14T09:20:00.000Z',
  },

  // === KELOMPOK 3: Mawar Timur (Desa Mawar) ===
  {
    id: '00000000-0000-4000-a000-000000001016',
    nij: 'MWR1-001',
    nama_lengkap: 'H. Joko Susilo',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578020102800021',
    tanggal_lahir: '1980-02-11',
    status_pernikahan: 'Sudah Menikah',
    status_jenjang: 'Dewasa',
    is_manual_jenjang: false,
    dapukan_internal: ['Kyai', 'Wakil Kyai'],
    dapukan_eksternal: ['Senkom'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kelompok_id: '00000000-0000-4000-a000-000000000103',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-01-16T08:00:00.000Z',
    updated_at: '2026-01-16T08:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001017',
    nij: 'MWR1-002',
    nama_lengkap: 'Ratna Sari',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578020102800021',
    tanggal_lahir: '1984-06-27',
    status_pernikahan: 'Sudah Menikah',
    status_jenjang: 'Dewasa',
    is_manual_jenjang: false,
    dapukan_internal: ['Seksi'],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kelompok_id: '00000000-0000-4000-a000-000000000103',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-01-16T08:10:00.000Z',
    updated_at: '2026-01-16T08:10:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001018',
    nij: 'MWR1-003',
    nama_lengkap: 'Ilham Saputra',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578020102800021',
    tanggal_lahir: '2008-01-30',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Remaja',
    is_manual_jenjang: false,
    dapukan_internal: ['Tim'],
    dapukan_eksternal: ['Persinas'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kelompok_id: '00000000-0000-4000-a000-000000000103',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-01-16T08:15:00.000Z',
    updated_at: '2026-01-16T08:15:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001019',
    nij: 'MWR1-004',
    nama_lengkap: 'Zahra Khairunnisa',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578020102800021',
    tanggal_lahir: '2013-07-08',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Pra Remaja',
    is_manual_jenjang: false,
    dapukan_internal: [],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kelompok_id: '00000000-0000-4000-a000-000000000103',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-01-16T08:20:00.000Z',
    updated_at: '2026-01-16T08:20:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001020',
    nij: 'MWR1-005',
    nama_lengkap: 'Umar Al-Farizi',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578021809920022',
    tanggal_lahir: '2024-11-12',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Batita',
    is_manual_jenjang: false,
    dapukan_internal: [],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kelompok_id: '00000000-0000-4000-a000-000000000103',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-01-18T09:00:00.000Z',
    updated_at: '2026-01-18T09:00:00.000Z',
  },

  // === KELOMPOK 4: Mawar Barat (Desa Mawar) ===
  {
    id: '00000000-0000-4000-a000-000000001021',
    nij: 'MWR2-001',
    nama_lengkap: 'Arif Rahman Hakim',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578022504870031',
    tanggal_lahir: '1987-04-05',
    status_pernikahan: 'Sudah Menikah',
    status_jenjang: 'Dewasa',
    is_manual_jenjang: false,
    dapukan_internal: ['Mubaligh', 'Tim'],
    dapukan_eksternal: ['Senkom', 'Forsgi'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kelompok_id: '00000000-0000-4000-a000-000000000104',
    kelompok_kode: 'KLP-MWR-02',
    created_at: '2026-01-20T08:00:00.000Z',
    updated_at: '2026-01-20T08:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001022',
    nij: 'MWR2-002',
    nama_lengkap: 'Nisaul Karimah',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578022504870031',
    tanggal_lahir: '1991-01-28',
    status_pernikahan: 'Sudah Menikah',
    status_jenjang: 'Dewasa',
    is_manual_jenjang: false,
    dapukan_internal: ['Seksi'],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kelompok_id: '00000000-0000-4000-a000-000000000104',
    kelompok_kode: 'KLP-MWR-02',
    created_at: '2026-01-20T08:10:00.000Z',
    updated_at: '2026-01-20T08:10:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001023',
    nij: 'MWR2-003',
    nama_lengkap: 'Dimas Aditya Putra',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578020706980032',
    tanggal_lahir: '1999-06-15',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Pra Nikah',
    is_manual_jenjang: false,
    dapukan_internal: ['Penerobos'],
    dapukan_eksternal: ['Forsgi'],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kelompok_id: '00000000-0000-4000-a000-000000000104',
    kelompok_kode: 'KLP-MWR-02',
    created_at: '2026-01-21T08:00:00.000Z',
    updated_at: '2026-01-21T08:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000001024',
    nij: 'MWR2-004',
    nama_lengkap: 'Khalisa Azzahra',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578022504870031',
    tanggal_lahir: '2021-10-09',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'PAUD',
    is_manual_jenjang: false,
    dapukan_internal: [],
    dapukan_eksternal: [],
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kelompok_id: '00000000-0000-4000-a000-000000000104',
    kelompok_kode: 'KLP-MWR-02',
    created_at: '2026-01-21T08:20:00.000Z',
    updated_at: '2026-01-21T08:20:00.000Z',
  },
];

export const SEED_SESSIONS: AttendanceSession[] = [
  {
    id: '00000000-0000-4000-a000-000000003001',
    tanggal: '2026-12-06',
    kategori: 'Dewasa',
    tingkat_sambung: 'Kelompok',
    target_jamaah_ids: [
      '00000000-0000-4000-a000-000000001001',
      '00000000-0000-4000-a000-000000001002',
      '00000000-0000-4000-a000-000000001005',
    ],
    present_jamaah_ids: [
      '00000000-0000-4000-a000-000000001001',
      '00000000-0000-4000-a000-000000001002',
      '00000000-0000-4000-a000-000000001005',
    ],
    catatan: 'Pengajian rutin Minggu pagi Melati Utara',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-12-06T09:00:00.000Z',
    updated_at: '2026-12-06T09:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000003002',
    tanggal: '2026-12-13',
    kategori: 'Dewasa',
    tingkat_sambung: 'Desa',
    target_jamaah_ids: [
      '00000000-0000-4000-a000-000000001001',
      '00000000-0000-4000-a000-000000001002',
      '00000000-0000-4000-a000-000000001005',
      '00000000-0000-4000-a000-000000001011',
      '00000000-0000-4000-a000-000000001012',
    ],
    present_jamaah_ids: [
      '00000000-0000-4000-a000-000000001001',
      '00000000-0000-4000-a000-000000001005',
      '00000000-0000-4000-a000-000000001011',
      '00000000-0000-4000-a000-000000001012',
    ],
    catatan: 'Pengajian gabungan Desa Melati',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: undefined,
    kelompok_kode: 'DS-MLT',
    created_at: '2026-12-13T10:30:00.000Z',
    updated_at: '2026-12-13T10:30:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000003003',
    tanggal: '2026-12-14',
    kategori: 'Remaja',
    tingkat_sambung: 'Kelompok',
    target_jamaah_ids: [
      '00000000-0000-4000-a000-000000001006',
      '00000000-0000-4000-a000-000000001009',
    ],
    present_jamaah_ids: [
      '00000000-0000-4000-a000-000000001006',
      '00000000-0000-4000-a000-000000001009',
    ],
    catatan: 'Pembinaan muda-mudi Melati Utara',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000011',
    kelompok_id: '00000000-0000-4000-a000-000000000101',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-12-14T20:00:00.000Z',
    updated_at: '2026-12-14T20:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000003004',
    tanggal: '2026-12-15',
    kategori: 'Dewasa',
    tingkat_sambung: 'Kelompok',
    target_jamaah_ids: [
      '00000000-0000-4000-a000-000000001016',
      '00000000-0000-4000-a000-000000001017',
    ],
    present_jamaah_ids: [
      '00000000-0000-4000-a000-000000001016',
      '00000000-0000-4000-a000-000000001017',
    ],
    catatan: 'Pengajian rutin Mawar Timur',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: '00000000-0000-4000-a000-000000000012',
    kelompok_id: '00000000-0000-4000-a000-000000000103',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-12-15T19:30:00.000Z',
    updated_at: '2026-12-15T19:30:00.000Z',
  },
  {
    id: '00000000-0000-4000-a000-000000003005',
    tanggal: '2026-12-16',
    kategori: 'Remaja',
    tingkat_sambung: 'Daerah',
    target_jamaah_ids: [
      '00000000-0000-4000-a000-000000001006',
      '00000000-0000-4000-a000-000000001009',
      '00000000-0000-4000-a000-000000001013',
      '00000000-0000-4000-a000-000000001018',
    ],
    present_jamaah_ids: [
      '00000000-0000-4000-a000-000000001006',
      '00000000-0000-4000-a000-000000001009',
      '00000000-0000-4000-a000-000000001013',
    ],
    catatan: 'Sambung Muda-Mudi se-Daerah Surabaya Utara',
    daerah_id: '00000000-0000-4000-a000-000000000001',
    desa_id: undefined,
    kelompok_id: undefined,
    kelompok_kode: 'DRH-SBY',
    created_at: '2026-12-16T19:30:00.000Z',
    updated_at: '2026-12-16T19:30:00.000Z',
  },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika kuota penuh
  }
}

function normalizeGender(rawGender?: string, name?: string): Gender {
  if (rawGender === 'Perempuan' || rawGender === 'Laki-laki') {
    return rawGender;
  }
  const n = (name || '').toLowerCase();
  if (
    n.includes('siti') ||
    n.includes('aisyah') ||
    n.includes('nadia') ||
    n.includes('salma') ||
    n.includes('putri') ||
    n.includes('dewi') ||
    n.includes('nur') ||
    n.includes('fatimah')
  ) {
    return 'Perempuan';
  }
  return 'Laki-laki';
}

export const localRepository = {
  loadDaerah(): DaerahEntity[] {
    return SEED_DAERAH;
  },
  saveDaerah(): void {},
  loadDesa(): DesaEntity[] {
    return SEED_DESA;
  },
  saveDesa(): void {},
  loadKelompok(): KelompokEntity[] {
    return SEED_KELOMPOK;
  },
  saveKelompok(): void {},
  loadJamaah(): JamaahRecord[] {
    return SEED_JAMAAH;
  },
  saveJamaah(): void {},
  loadSessions(): AttendanceSession[] {
    return SEED_SESSIONS;
  },
  saveSessions(): void {},
  loadDapukan(): DapukanCatalog {
    return {
      internal: [...DEFAULT_DAPUKAN_INTERNAL],
      eksternal: [...DEFAULT_DAPUKAN_EKSTERNAL],
    };
  },
  saveDapukan(): void {},

  loadRole(): RoleLevel | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.ROLE);
      if (raw === 'kelompok' || raw === 'desa' || raw === 'daerah') {
        return raw;
      }
      return null;
    } catch {
      return null;
    }
  },

  saveRole(role: RoleLevel | null): void {
    try {
      if (!role) {
        window.localStorage.removeItem(STORAGE_KEYS.ROLE);
      } else {
        window.localStorage.setItem(STORAGE_KEYS.ROLE, role);
      }
    } catch {
      // ignore
    }
  },

  loadActiveDesaId(desaList: DesaEntity[]): string {
    return desaList[0]?.id || '00000000-0000-4000-a000-000000000011';
  },

  saveActiveDesaId(desaId: string): void {
    try {
      window.localStorage.setItem(STORAGE_KEYS.ACTIVE_DESA, desaId);
    } catch {
      // ignore
    }
  },

  loadActiveKelompokId(kelompokList: KelompokEntity[]): string {
    return kelompokList[0]?.id || '00000000-0000-4000-a000-000000000101';
  },

  saveActiveKelompokId(kelompokId: string): void {
    try {
      window.localStorage.setItem(STORAGE_KEYS.ACTIVE_KELOMPOK, kelompokId);
    } catch {
      // ignore
    }
  },

  loadAuthSession(): AuthSession | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthSession;
      if (
        parsed &&
        (parsed.role === 'kelompok' ||
          parsed.role === 'desa' ||
          parsed.role === 'daerah') &&
        typeof parsed.username === 'string' &&
        parsed.username.length > 0
      ) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  },

  saveAuthSession(session: AuthSession | null): void {
    try {
      if (!session) {
        window.localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
        window.localStorage.removeItem(STORAGE_KEYS.ROLE);
      } else {
        window.localStorage.setItem(
          STORAGE_KEYS.AUTH_SESSION,
          JSON.stringify(session)
        );
        window.localStorage.setItem(STORAGE_KEYS.ROLE, session.role);
      }
    } catch {
      // ignore
    }
  },

  loadAccountOverrides(): Record<string, { username: string; password: string }> {
    if (typeof window === 'undefined') return {};
    return safeReadJson<Record<string, { username: string; password: string }>>(
      STORAGE_KEYS.ACCOUNT_CREDENTIALS,
      {}
    );
  },

  saveAccountOverrides(
    overrides: Record<string, { username: string; password: string }>
  ): void {
    if (typeof window === 'undefined') return;
    safeWriteJson(STORAGE_KEYS.ACCOUNT_CREDENTIALS, overrides);
  },
};

function slugifyToken(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'akun';
}

function compactPasswordToken(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function buildAccountCredentials(params: {
  daerahList: DaerahEntity[];
  desaList: DesaEntity[];
  kelompokList: KelompokEntity[];
  overrides?: Record<string, { username: string; password: string }>;
}): RoleAccountCredential[] {
  const { daerahList, desaList, kelompokList, overrides = {} } = params;
  const usedUsernames = new Set<string>();
  const usedPasswords = new Set<string>();
  const desaMap = new Map(desaList.map((d) => [d.id, d]));

  const reserveUniqueUsername = (
    preferred: string,
    fallbackSuffix: string
  ): string => {
    const base = slugifyToken(preferred);
    if (!usedUsernames.has(base)) {
      usedUsernames.add(base);
      return base;
    }
    const withSuffix = slugifyToken(`${base}-${fallbackSuffix}`);
    if (!usedUsernames.has(withSuffix)) {
      usedUsernames.add(withSuffix);
      return withSuffix;
    }
    let counter = 2;
    while (usedUsernames.has(`${base}-${counter}`)) {
      counter += 1;
    }
    const unique = `${base}-${counter}`;
    usedUsernames.add(unique);
    return unique;
  };

  const reserveUniquePassword = (baseRaw: string, index: number): string => {
    const clean = compactPasswordToken(baseRaw);
    const candidate = `${clean || 'sandi'}354`;
    if (!usedPasswords.has(candidate)) {
      usedPasswords.add(candidate);
      return candidate;
    }
    let counter = index + 1;
    while (usedPasswords.has(`${clean || 'sandi'}${354 + counter}`)) {
      counter += 1;
    }
    const unique = `${clean || 'sandi'}${354 + counter}`;
    usedPasswords.add(unique);
    return unique;
  };

  const accounts: RoleAccountCredential[] = [];

  daerahList.forEach((drh, idx) => {
    const id = `daerah:${drh.id}`;
    const override = overrides[id];
    const defaultUser = idx === 0 ? 'daerah' : slugifyToken(drh.nama);
    const username = override?.username?.trim()
      ? reserveUniqueUsername(override.username, drh.kode)
      : reserveUniqueUsername(defaultUser, drh.kode);
    const password = override?.password?.trim()
      ? override.password.trim()
      : reserveUniquePassword(idx === 0 ? 'daerah' : drh.kode, idx);

    usedPasswords.add(password);

    accounts.push({
      id,
      role: 'daerah',
      entityId: drh.id,
      entityKode: drh.kode,
      entityNama: drh.nama,
      username,
      password,
    });
  });

  desaList.forEach((desa, idx) => {
    const id = `desa:${desa.id}`;
    const override = overrides[id];
    const username = override?.username?.trim()
      ? reserveUniqueUsername(override.username, desa.kode)
      : reserveUniqueUsername(desa.nama, desa.kode);
    const password = override?.password?.trim()
      ? override.password.trim()
      : reserveUniquePassword(desa.kode || desa.nama, idx + 1);

    usedPasswords.add(password);

    accounts.push({
      id,
      role: 'desa',
      entityId: desa.id,
      entityKode: desa.kode,
      entityNama: desa.nama,
      username,
      password,
    });
  });

  kelompokList.forEach((klp, idx) => {
    const id = `kelompok:${klp.id}`;
    const override = overrides[id];
    const parentDesa = desaMap.get(klp.desa_id);
    const username = override?.username?.trim()
      ? reserveUniqueUsername(override.username, klp.kode)
      : reserveUniqueUsername(klp.nama, klp.kode);
    const password = override?.password?.trim()
      ? override.password.trim()
      : reserveUniquePassword(klp.kode || klp.nama, idx + 10);

    usedPasswords.add(password);

    accounts.push({
      id,
      role: 'kelompok',
      entityId: klp.id,
      entityKode: klp.kode,
      entityNama: klp.nama,
      parentNama: parentDesa?.nama,
      username,
      password,
    });
  });

  return accounts;
}

export function authenticateRole(params: {
  role: RoleLevel;
  username: string;
  password: string;
  accounts?: RoleAccountCredential[];
  daerahList?: DaerahEntity[];
  desaList: DesaEntity[];
  kelompokList: KelompokEntity[];
}): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const {
    role,
    username,
    password,
    accounts: providedAccounts,
    daerahList = SEED_DAERAH,
    desaList,
    kelompokList,
  } = params;

  const cleanUser = username.trim().toLowerCase();
  const cleanPass = password.trim();
  const roleLabel = ROLE_DEMO_CREDENTIALS[role].label;

  if (!cleanUser || !cleanPass) {
    return {
      ok: false,
      error: 'Username dan kata sandi wajib diisi.',
    };
  }

  const allAccounts =
    providedAccounts && providedAccounts.length > 0
      ? providedAccounts
      : buildAccountCredentials({ daerahList, desaList, kelompokList });

  const roleAccounts = allAccounts.filter((acc) => acc.role === role);

  const matchedAccount = roleAccounts.find(
    (acc) =>
      acc.username.toLowerCase() === cleanUser ||
      acc.entityKode.toLowerCase() === cleanUser
  );

  if (!matchedAccount || cleanPass !== matchedAccount.password) {
    return {
      ok: false,
      error: `Username atau kata sandi tidak sesuai untuk akses ${roleLabel}.`,
    };
  }

  if (role === 'kelompok') {
    const klp = kelompokList.find((k) => k.id === matchedAccount.entityId);
    return {
      ok: true,
      session: {
        role: 'kelompok',
        username: matchedAccount.username,
        displayName: klp ? klp.nama : matchedAccount.entityNama,
        assignedDesaId: klp?.desa_id,
        assignedKelompokId: matchedAccount.entityId,
        loggedInAt: new Date().toISOString(),
      },
    };
  }

  if (role === 'desa') {
    return {
      ok: true,
      session: {
        role: 'desa',
        username: matchedAccount.username,
        displayName: matchedAccount.entityNama,
        assignedDesaId: matchedAccount.entityId,
        loggedInAt: new Date().toISOString(),
      },
    };
  }

  return {
    ok: true,
    session: {
      role: 'daerah',
      username: matchedAccount.username,
      displayName: matchedAccount.entityNama,
      loggedInAt: new Date().toISOString(),
    },
  };
}

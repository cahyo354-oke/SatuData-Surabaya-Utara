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
  // Legacy v1 keys for smooth migration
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
    id: 'daerah-01',
    kode: 'DRH-SBY',
    nama: 'Daerah Surabaya Utara',
    created_at: '2026-01-01T08:00:00.000Z',
    updated_at: '2026-01-01T08:00:00.000Z',
  },
];

export const SEED_DESA: DesaEntity[] = [
  {
    id: 'desa-01',
    daerah_id: 'daerah-01',
    kode: 'DS-MLT',
    nama: 'Desa Melati',
    created_at: '2026-01-02T08:00:00.000Z',
    updated_at: '2026-01-02T08:00:00.000Z',
  },
  {
    id: 'desa-02',
    daerah_id: 'daerah-01',
    kode: 'DS-MWR',
    nama: 'Desa Mawar',
    created_at: '2026-01-02T08:05:00.000Z',
    updated_at: '2026-01-02T08:05:00.000Z',
  },
];

export const SEED_KELOMPOK: KelompokEntity[] = [
  {
    id: 'klp-01',
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kode: 'KLP-MLT-01',
    nama: 'Melati Utara',
    created_at: '2026-01-03T08:00:00.000Z',
    updated_at: '2026-01-03T08:00:00.000Z',
  },
  {
    id: 'klp-02',
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kode: 'KLP-MLT-02',
    nama: 'Melati Selatan',
    created_at: '2026-01-03T08:05:00.000Z',
    updated_at: '2026-01-03T08:05:00.000Z',
  },
  {
    id: 'klp-03',
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kode: 'KLP-MWR-01',
    nama: 'Mawar Timur',
    created_at: '2026-01-03T08:10:00.000Z',
    updated_at: '2026-01-03T08:10:00.000Z',
  },
  {
    id: 'klp-04',
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kode: 'KLP-MWR-02',
    nama: 'Mawar Barat',
    created_at: '2026-01-03T08:15:00.000Z',
    updated_at: '2026-01-03T08:15:00.000Z',
  },
];

export const SEED_JAMAAH: JamaahRecord[] = [
  // === KELOMPOK 1: Melati Utara (Desa Melati) ===
  {
    id: 'jm-001',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-10T08:00:00.000Z',
    updated_at: '2026-01-10T08:00:00.000Z',
  },
  {
    id: 'jm-002',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-10T08:05:00.000Z',
    updated_at: '2026-01-10T08:05:00.000Z',
  },
  {
    id: 'jm-003',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-10T08:10:00.000Z',
    updated_at: '2026-01-10T08:10:00.000Z',
  },
  {
    id: 'jm-004',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-10T08:15:00.000Z',
    updated_at: '2026-01-10T08:15:00.000Z',
  },
  {
    id: 'jm-005',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-12T09:00:00.000Z',
    updated_at: '2026-01-12T09:00:00.000Z',
  },
  {
    id: 'jm-006',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-12T09:10:00.000Z',
    updated_at: '2026-01-12T09:10:00.000Z',
  },
  {
    id: 'jm-007',
    nij: 'MLT1-007',
    nama_lengkap: 'Nadia Kusuma Wardani',
    jenis_kelamin: 'Perempuan',
    no_kk: '3578012409820002',
    tanggal_lahir: '2017-03-11',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Cabe Rawit',
    is_manual_jenjang: false,
    dapukan_internal: [],
    dapukan_eksternal: [],
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-12T09:15:00.000Z',
    updated_at: '2026-01-12T09:15:00.000Z',
  },
  {
    id: 'jm-008',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-15T10:00:00.000Z',
    updated_at: '2026-01-15T10:00:00.000Z',
  },
  {
    id: 'jm-009',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-01-15T10:15:00.000Z',
    updated_at: '2026-01-15T10:15:00.000Z',
  },
  {
    id: 'jm-010',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-02-01T07:30:00.000Z',
    updated_at: '2026-02-01T07:30:00.000Z',
  },

  // === KELOMPOK 2: Melati Selatan (Desa Melati) ===
  {
    id: 'jm-011',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-02',
    kelompok_kode: 'KLP-MLT-02',
    created_at: '2026-01-11T08:00:00.000Z',
    updated_at: '2026-01-11T08:00:00.000Z',
  },
  {
    id: 'jm-012',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-02',
    kelompok_kode: 'KLP-MLT-02',
    created_at: '2026-01-11T08:10:00.000Z',
    updated_at: '2026-01-11T08:10:00.000Z',
  },
  {
    id: 'jm-013',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-02',
    kelompok_kode: 'KLP-MLT-02',
    created_at: '2026-01-11T08:15:00.000Z',
    updated_at: '2026-01-11T08:15:00.000Z',
  },
  {
    id: 'jm-014',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-02',
    kelompok_kode: 'KLP-MLT-02',
    created_at: '2026-01-14T09:00:00.000Z',
    updated_at: '2026-01-14T09:00:00.000Z',
  },
  {
    id: 'jm-015',
    nij: 'MLT2-005',
    nama_lengkap: 'Bilal Hakim',
    jenis_kelamin: 'Laki-laki',
    no_kk: '3578013001780011',
    tanggal_lahir: '2016-05-19',
    status_pernikahan: 'Belum Menikah',
    status_jenjang: 'Cabe Rawit',
    is_manual_jenjang: false,
    dapukan_internal: [],
    dapukan_eksternal: ['Persinas'],
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-02',
    kelompok_kode: 'KLP-MLT-02',
    created_at: '2026-01-14T09:20:00.000Z',
    updated_at: '2026-01-14T09:20:00.000Z',
  },

  // === KELOMPOK 3: Mawar Timur (Desa Mawar) ===
  {
    id: 'jm-016',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kelompok_id: 'klp-03',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-01-16T08:00:00.000Z',
    updated_at: '2026-01-16T08:00:00.000Z',
  },
  {
    id: 'jm-017',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kelompok_id: 'klp-03',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-01-16T08:10:00.000Z',
    updated_at: '2026-01-16T08:10:00.000Z',
  },
  {
    id: 'jm-018',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kelompok_id: 'klp-03',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-01-16T08:15:00.000Z',
    updated_at: '2026-01-16T08:15:00.000Z',
  },
  {
    id: 'jm-019',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kelompok_id: 'klp-03',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-01-16T08:20:00.000Z',
    updated_at: '2026-01-16T08:20:00.000Z',
  },
  {
    id: 'jm-020',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kelompok_id: 'klp-03',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-01-18T09:00:00.000Z',
    updated_at: '2026-01-18T09:00:00.000Z',
  },

  // === KELOMPOK 4: Mawar Barat (Desa Mawar) ===
  {
    id: 'jm-021',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kelompok_id: 'klp-04',
    kelompok_kode: 'KLP-MWR-02',
    created_at: '2026-01-20T08:00:00.000Z',
    updated_at: '2026-01-20T08:00:00.000Z',
  },
  {
    id: 'jm-022',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kelompok_id: 'klp-04',
    kelompok_kode: 'KLP-MWR-02',
    created_at: '2026-01-20T08:10:00.000Z',
    updated_at: '2026-01-20T08:10:00.000Z',
  },
  {
    id: 'jm-023',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kelompok_id: 'klp-04',
    kelompok_kode: 'KLP-MWR-02',
    created_at: '2026-01-21T08:00:00.000Z',
    updated_at: '2026-01-21T08:00:00.000Z',
  },
  {
    id: 'jm-024',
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
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kelompok_id: 'klp-04',
    kelompok_kode: 'KLP-MWR-02',
    created_at: '2026-01-21T08:20:00.000Z',
    updated_at: '2026-01-21T08:20:00.000Z',
  },
];

export const SEED_SESSIONS: AttendanceSession[] = [
  {
    id: 'ses-001',
    tanggal: '2026-12-06',
    kategori: 'Dewasa',
    tingkat_sambung: 'Kelompok',
    target_jamaah_ids: ['jm-001', 'jm-002', 'jm-005'],
    present_jamaah_ids: ['jm-001', 'jm-002', 'jm-005'],
    catatan: 'Pengajian rutin Minggu pagi Melati Utara',
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-12-06T09:00:00.000Z',
    updated_at: '2026-12-06T09:00:00.000Z',
  },
  {
    id: 'ses-002',
    tanggal: '2026-12-13',
    kategori: 'Dewasa',
    tingkat_sambung: 'Desa',
    target_jamaah_ids: ['jm-001', 'jm-002', 'jm-005', 'jm-011', 'jm-012'],
    present_jamaah_ids: ['jm-001', 'jm-005', 'jm-011', 'jm-012'],
    catatan: 'Pengajian gabungan Desa Melati',
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: undefined,
    kelompok_kode: 'DS-MLT',
    created_at: '2026-12-13T10:30:00.000Z',
    updated_at: '2026-12-13T10:30:00.000Z',
  },
  {
    id: 'ses-003',
    tanggal: '2026-12-14',
    kategori: 'Remaja',
    tingkat_sambung: 'Kelompok',
    target_jamaah_ids: ['jm-006', 'jm-009'],
    present_jamaah_ids: ['jm-006', 'jm-009'],
    catatan: 'Pembinaan muda-mudi Melati Utara',
    daerah_id: 'daerah-01',
    desa_id: 'desa-01',
    kelompok_id: 'klp-01',
    kelompok_kode: 'KLP-MLT-01',
    created_at: '2026-12-14T20:00:00.000Z',
    updated_at: '2026-12-14T20:00:00.000Z',
  },
  {
    id: 'ses-004',
    tanggal: '2026-12-15',
    kategori: 'Dewasa',
    tingkat_sambung: 'Kelompok',
    target_jamaah_ids: ['jm-016', 'jm-017'],
    present_jamaah_ids: ['jm-016', 'jm-017'],
    catatan: 'Pengajian rutin Mawar Timur',
    daerah_id: 'daerah-01',
    desa_id: 'desa-02',
    kelompok_id: 'klp-03',
    kelompok_kode: 'KLP-MWR-01',
    created_at: '2026-12-15T19:30:00.000Z',
    updated_at: '2026-12-15T19:30:00.000Z',
  },
  {
    id: 'ses-005',
    tanggal: '2026-12-16',
    kategori: 'Remaja',
    tingkat_sambung: 'Daerah',
    target_jamaah_ids: ['jm-006', 'jm-009', 'jm-013', 'jm-018'],
    present_jamaah_ids: ['jm-006', 'jm-009', 'jm-013'],
    catatan: 'Sambung Muda-Mudi se-Daerah Surabaya Utara',
    daerah_id: 'daerah-01',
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
    // Abaikan jika kuota penyimpanan browser penuh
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

/**
 * Repository interface designed for easy swap to Supabase client later
 */
export const localRepository = {
  loadDaerah(): DaerahEntity[] {
    const existing = window.localStorage.getItem(STORAGE_KEYS.DAERAH);
    if (!existing) {
      safeWriteJson(STORAGE_KEYS.DAERAH, SEED_DAERAH);
      return SEED_DAERAH;
    }
    const parsed = safeReadJson<DaerahEntity[]>(STORAGE_KEYS.DAERAH, SEED_DAERAH);
    let changed = false;
    const migrated = parsed.map((d) => {
      if (d.nama.trim() === 'Daerah Surabaya Timur') {
        changed = true;
        return { ...d, nama: 'Daerah Surabaya Utara' };
      }
      return d;
    });
    if (changed) {
      safeWriteJson(STORAGE_KEYS.DAERAH, migrated);
    }
    return migrated;
  },

  saveDaerah(records: DaerahEntity[]): void {
    safeWriteJson(STORAGE_KEYS.DAERAH, records);
  },

  loadDesa(): DesaEntity[] {
    const existing = window.localStorage.getItem(STORAGE_KEYS.DESA);
    if (!existing) {
      safeWriteJson(STORAGE_KEYS.DESA, SEED_DESA);
      return SEED_DESA;
    }
    return safeReadJson<DesaEntity[]>(STORAGE_KEYS.DESA, SEED_DESA);
  },

  saveDesa(records: DesaEntity[]): void {
    safeWriteJson(STORAGE_KEYS.DESA, records);
  },

  loadKelompok(): KelompokEntity[] {
    const existing = window.localStorage.getItem(STORAGE_KEYS.KELOMPOK);
    if (!existing) {
      safeWriteJson(STORAGE_KEYS.KELOMPOK, SEED_KELOMPOK);
      return SEED_KELOMPOK;
    }
    return safeReadJson<KelompokEntity[]>(STORAGE_KEYS.KELOMPOK, SEED_KELOMPOK);
  },

  saveKelompok(records: KelompokEntity[]): void {
    safeWriteJson(STORAGE_KEYS.KELOMPOK, records);
  },

  loadJamaah(kelompokList: KelompokEntity[] = SEED_KELOMPOK): JamaahRecord[] {
    const existingV2 = window.localStorage.getItem(STORAGE_KEYS.JAMAAH);
    if (!existingV2) {
      // Migrasi data kustom user dari v1 (bila ada) + gabungkan seed multi-kelompok v2
      const legacyV1Raw = window.localStorage.getItem(STORAGE_KEYS.LEGACY_JAMAAH_V1);
      let initial = [...SEED_JAMAAH];
      if (legacyV1Raw) {
        try {
          const legacyRecords = JSON.parse(legacyV1Raw) as Partial<JamaahRecord>[];
          const seedIds = new Set(SEED_JAMAAH.map((s) => s.id));
          const customLegacy = legacyRecords
            .filter((r) => r.id && !seedIds.has(r.id))
            .map((r) => ({
              ...(r as JamaahRecord),
              jenis_kelamin: normalizeGender(r.jenis_kelamin, r.nama_lengkap),
              daerah_id: r.daerah_id || 'daerah-01',
              desa_id: r.desa_id || 'desa-01',
              kelompok_id: r.kelompok_id || 'klp-01',
              kelompok_kode: r.kelompok_kode || 'KLP-MLT-01',
            }));
          if (customLegacy.length > 0) {
            initial = [...customLegacy, ...SEED_JAMAAH];
          }
        } catch {
          // Abaikan error parse legacy
        }
      }
      safeWriteJson(STORAGE_KEYS.JAMAAH, initial);
      return initial;
    }

    const parsed = safeReadJson<JamaahRecord[]>(STORAGE_KEYS.JAMAAH, SEED_JAMAAH);
    const byKode = new Map(kelompokList.map((k) => [k.kode, k]));
    const byId = new Map(kelompokList.map((k) => [k.id, k]));

    return parsed.map((item) => {
      const resolvedKlp =
        byId.get(item.kelompok_id) ||
        byKode.get(item.kelompok_kode) ||
        kelompokList[0] ||
        SEED_KELOMPOK[0];
      return {
        ...item,
        jenis_kelamin: normalizeGender(item.jenis_kelamin, item.nama_lengkap),
        daerah_id: item.daerah_id || resolvedKlp.daerah_id,
        desa_id: item.desa_id || resolvedKlp.desa_id,
        kelompok_id: item.kelompok_id || resolvedKlp.id,
        kelompok_kode: item.kelompok_kode || resolvedKlp.kode,
      };
    });
  },

  saveJamaah(records: JamaahRecord[]): void {
    safeWriteJson(STORAGE_KEYS.JAMAAH, records);
  },

  loadSessions(): AttendanceSession[] {
    const existingV2 = window.localStorage.getItem(STORAGE_KEYS.SESSIONS);
    if (!existingV2) {
      const legacyRaw = window.localStorage.getItem(STORAGE_KEYS.LEGACY_SESSIONS_V1);
      let initial = [...SEED_SESSIONS];
      if (legacyRaw) {
        try {
          const legacySessions = JSON.parse(legacyRaw) as Partial<AttendanceSession>[];
          const seedIds = new Set(SEED_SESSIONS.map((s) => s.id));
          const customLegacy = legacySessions
            .filter((s) => s.id && !seedIds.has(s.id))
            .map((s) => ({
              ...(s as AttendanceSession),
              daerah_id: s.daerah_id || 'daerah-01',
              desa_id: s.tingkat_sambung === 'Daerah' ? undefined : s.desa_id || 'desa-01',
              kelompok_id:
                s.tingkat_sambung === 'Kelompok'
                  ? s.kelompok_id || 'klp-01'
                  : undefined,
              kelompok_kode: s.kelompok_kode || 'KLP-MLT-01',
            }));
          if (customLegacy.length > 0) {
            initial = [...customLegacy, ...SEED_SESSIONS];
          }
        } catch {
          // Abaikan
        }
      }
      safeWriteJson(STORAGE_KEYS.SESSIONS, initial);
      return initial;
    }

    const parsed = safeReadJson<AttendanceSession[]>(
      STORAGE_KEYS.SESSIONS,
      SEED_SESSIONS
    );
    let changed = false;
    const migrated = parsed.map((s) => {
      let nextCatatan = s.catatan;
      if (nextCatatan && nextCatatan.includes('Daerah Surabaya Timur')) {
        nextCatatan = nextCatatan.replace(
          /Daerah Surabaya Timur/g,
          'Daerah Surabaya Utara'
        );
        changed = true;
      }
      return {
        ...s,
        catatan: nextCatatan,
        daerah_id: s.daerah_id || 'daerah-01',
        desa_id:
          s.tingkat_sambung === 'Daerah' ? undefined : s.desa_id || 'desa-01',
        kelompok_id:
          s.tingkat_sambung === 'Kelompok'
            ? s.kelompok_id || 'klp-01'
            : s.kelompok_id,
      };
    });
    if (changed) {
      safeWriteJson(STORAGE_KEYS.SESSIONS, migrated);
    }
    return migrated;
  },

  saveSessions(sessions: AttendanceSession[]): void {
    safeWriteJson(STORAGE_KEYS.SESSIONS, sessions);
  },

  loadDapukan(): DapukanCatalog {
    const fallback: DapukanCatalog = {
      internal: [...DEFAULT_DAPUKAN_INTERNAL],
      eksternal: [...DEFAULT_DAPUKAN_EKSTERNAL],
    };
    const existing = window.localStorage.getItem(STORAGE_KEYS.DAPUKAN);
    if (!existing) {
      safeWriteJson(STORAGE_KEYS.DAPUKAN, fallback);
      return fallback;
    }
    const parsed = safeReadJson<DapukanCatalog>(STORAGE_KEYS.DAPUKAN, fallback);
    return {
      internal: Array.isArray(parsed.internal)
        ? parsed.internal
        : [...DEFAULT_DAPUKAN_INTERNAL],
      eksternal: Array.isArray(parsed.eksternal)
        ? parsed.eksternal
        : [...DEFAULT_DAPUKAN_EKSTERNAL],
    };
  },

  saveDapukan(catalog: DapukanCatalog): void {
    safeWriteJson(STORAGE_KEYS.DAPUKAN, catalog);
  },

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
      // Abaikan
    }
  },

  loadActiveDesaId(desaList: DesaEntity[]): string {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.ACTIVE_DESA);
      if (raw && desaList.some((d) => d.id === raw)) return raw;
    } catch {
      // ignore
    }
    return desaList[0]?.id || 'desa-01';
  },

  saveActiveDesaId(desaId: string): void {
    try {
      window.localStorage.setItem(STORAGE_KEYS.ACTIVE_DESA, desaId);
    } catch {
      // ignore
    }
  },

  loadActiveKelompokId(kelompokList: KelompokEntity[]): string {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.ACTIVE_KELOMPOK);
      if (raw && kelompokList.some((k) => k.id === raw)) return raw;
    } catch {
      // ignore
    }
    return kelompokList[0]?.id || 'klp-01';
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
        if (parsed.displayName === 'Daerah Surabaya Timur') {
          const updatedSession: AuthSession = {
            ...parsed,
            displayName: 'Daerah Surabaya Utara',
          };
          safeWriteJson(STORAGE_KEYS.AUTH_SESSION, updatedSession);
          return updatedSession;
        }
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

  // 1 Daerah (or all in daerahList)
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

  // 5 Desa (or all in desaList)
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

  // 18 Kelompok (or all in kelompokList)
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

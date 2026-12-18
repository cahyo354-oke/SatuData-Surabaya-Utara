import { supabase } from './supabaseClient';
import {
  DaerahEntity,
  DesaEntity,
  KelompokEntity,
  JamaahRecord,
  AttendanceSession,
  AttendanceStatus,
  DapukanCatalog,
  DEFAULT_DAPUKAN_INTERNAL,
  DEFAULT_DAPUKAN_EKSTERNAL,
  Gender,
  RawPresensiRow,
} from '../types/jamaah';
import {
  PresensiSessionMeta,
  buildSessionsFromPresensiRows,
  deterministicUuid,
  normalizeJenjangStatus,
} from '../utils/jamaahLogic';

const PRESENSI_STATUS_STORAGE_KEY = 'satudata_presensi_status_v1';
const PRESENSI_META_STORAGE_KEY = 'satudata_presensi_meta_v1';
const JAMAAH_EXTRA_STORAGE_KEY = 'satudata_jamaah_extra_v1';

interface JamaahExtraFields {
  alamat?: string;
  no_wa?: string;
  jenis_kelamin?: Gender;
  is_manual_jenjang?: boolean;
}

function readJamaahExtraMap(): Record<string, JamaahExtraFields> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(JAMAAH_EXTRA_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, JamaahExtraFields>;
  } catch {
    return {};
  }
}

function writeJamaahExtraMap(map: Record<string, JamaahExtraFields>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(JAMAAH_EXTRA_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}

export function readPresensiStatusMap(): Record<string, AttendanceStatus> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PRESENSI_STATUS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, AttendanceStatus>;
  } catch {
    return {};
  }
}

function writePresensiStatusMap(map: Record<string, AttendanceStatus>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PRESENSI_STATUS_STORAGE_KEY,
      JSON.stringify(map)
    );
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}

export function readPresensiMetaMap(): Record<string, PresensiSessionMeta> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PRESENSI_META_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, PresensiSessionMeta>;
  } catch {
    return {};
  }
}

function writePresensiMetaMap(map: Record<string, PresensiSessionMeta>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PRESENSI_META_STORAGE_KEY,
      JSON.stringify(map)
    );
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}

function isMissingColumnError(error: { code?: string; message?: string }): boolean {
  const msg = (error.message || '').toLowerCase();
  return (
    error.code === 'PGRST204' ||
    error.code === '42703' ||
    msg.includes('column') ||
    msg.includes('schema cache')
  );
}

export const supabaseRepository = {
  async fetchDaerah(): Promise<DaerahEntity[]> {
    try {
      const { data, error } = await supabase.from('daerah').select('*');
      if (error || !data || data.length === 0) {
        return [];
      }
      return data.map((row: any) => ({
        id: row.id,
        kode: 'DRH-SBY',
        nama: row.nama || 'Daerah Surabaya Utara',
        created_at: row.created_at || new Date().toISOString(),
        updated_at: row.created_at || new Date().toISOString(),
      }));
    } catch {
      return [];
    }
  },

  async saveDaerah(records: DaerahEntity[]): Promise<void> {
    const dbRows = records.map((r) => ({
      id: r.id,
      nama: r.nama,
      created_at: r.created_at || new Date().toISOString(),
    }));
    const { error } = await supabase
      .from('daerah')
      .upsert(dbRows, { onConflict: 'id' });
    if (error) {
      console.error('Error saving daerah to Supabase:', error);
      throw error;
    }
  },

  async fetchDesa(): Promise<DesaEntity[]> {
    try {
      const { data, error } = await supabase.from('desa').select('*');
      if (error || !data || data.length === 0) {
        return [];
      }
      return data.map((row: any, idx: number) => ({
        id: row.id,
        daerah_id: row.daerah_id || '',
        kode: `DS-${String(idx + 1).padStart(2, '0')}`,
        nama: row.nama || 'Desa',
        created_at: row.created_at || new Date().toISOString(),
        updated_at: row.created_at || new Date().toISOString(),
      }));
    } catch {
      return [];
    }
  },

  async saveDesa(records: DesaEntity[]): Promise<void> {
    const dbRows = records.map((r) => ({
      id: r.id,
      daerah_id: r.daerah_id,
      nama: r.nama,
      created_at: r.created_at || new Date().toISOString(),
    }));
    const { error } = await supabase
      .from('desa')
      .upsert(dbRows, { onConflict: 'id' });
    if (error) {
      console.error('Error saving desa to Supabase:', error);
      throw error;
    }
  },

  async deleteDesa(id: string): Promise<void> {
    const { error } = await supabase.from('desa').delete().eq('id', id);
    if (error) {
      console.error('Error deleting desa from Supabase:', error);
      throw error;
    }
  },

  async fetchKelompok(): Promise<KelompokEntity[]> {
    try {
      const { data, error } = await supabase.from('kelompok').select('*');
      if (error || !data || data.length === 0) {
        return [];
      }
      return data.map((row: any, idx: number) => ({
        id: row.id,
        daerah_id: '',
        desa_id: row.desa_id || '',
        kode: `KLP-${String(idx + 1).padStart(2, '0')}`,
        nama: row.nama || 'Kelompok',
        created_at: row.created_at || new Date().toISOString(),
        updated_at: row.created_at || new Date().toISOString(),
      }));
    } catch {
      return [];
    }
  },

  async saveKelompok(records: KelompokEntity[]): Promise<void> {
    const dbRows = records.map((r) => ({
      id: r.id,
      desa_id: r.desa_id,
      nama: r.nama,
      created_at: r.created_at || new Date().toISOString(),
    }));
    const { error } = await supabase
      .from('kelompok')
      .upsert(dbRows, { onConflict: 'id' });
    if (error) {
      console.error('Error saving kelompok to Supabase:', error);
      throw error;
    }
  },

  async deleteKelompok(id: string): Promise<void> {
    const { error } = await supabase.from('kelompok').delete().eq('id', id);
    if (error) {
      console.error('Error deleting kelompok from Supabase:', error);
      throw error;
    }
  },

  async fetchJamaah(): Promise<JamaahRecord[]> {
    try {
      const { data, error } = await supabase.from('jamaah').select('*');
      if (error || !data || data.length === 0) {
        return [];
      }
      const extraMap = readJamaahExtraMap();
      return data.map((row: any) => {
        const extra = extraMap[row.id];
        const tanggalLahir = row.tanggal_lahir || '2000-01-01';
        const statusPernikahan = row.status_pernikahan || 'Belum Menikah';
        const normalizedJenjang = normalizeJenjangStatus(
          row.status_jenjang,
          tanggalLahir,
          statusPernikahan
        );
        const resolvedGender: Gender =
          row.jenis_kelamin === 'Perempuan' || row.jenis_kelamin === 'Laki-laki'
            ? row.jenis_kelamin
            : extra?.jenis_kelamin || 'Laki-laki';
        const resolvedManualJenjang =
          typeof row.is_manual_jenjang === 'boolean'
            ? row.is_manual_jenjang
            : Boolean(extra?.is_manual_jenjang);

        return {
          id: row.id,
          nij: row.nij || '',
          nama_lengkap: row.nama || '',
          jenis_kelamin: resolvedGender,
          no_kk: row.no_kk || '',
          alamat: row.alamat ?? row.address ?? extra?.alamat ?? '',
          no_wa: row.no_wa ?? row.no_whatsapp ?? row.whatsapp ?? extra?.no_wa ?? '',
          tanggal_lahir: tanggalLahir,
          status_pernikahan: statusPernikahan,
          status_jenjang: normalizedJenjang,
          is_manual_jenjang: resolvedManualJenjang,
          dapukan_internal: Array.isArray(row.dapukan_internal)
            ? row.dapukan_internal
            : [],
          dapukan_eksternal: Array.isArray(row.dapukan_eksternal)
            ? row.dapukan_eksternal
            : [],
          daerah_id: '',
          desa_id: '',
          kelompok_id: row.kelompok_id || '',
          kelompok_kode: '',
          created_at: row.created_at || new Date().toISOString(),
          updated_at: row.created_at || new Date().toISOString(),
        };
      });
    } catch {
      return [];
    }
  },

  async saveJamaah(records: JamaahRecord[]): Promise<void> {
    const extraMap = readJamaahExtraMap();
    records.forEach((r) => {
      extraMap[r.id] = {
        alamat: (r.alamat || '').trim(),
        no_wa: (r.no_wa || '').trim(),
        jenis_kelamin: r.jenis_kelamin || 'Laki-laki',
        is_manual_jenjang: Boolean(r.is_manual_jenjang),
      };
    });
    writeJamaahExtraMap(extraMap);

    const extendedDbRows = records.map((r) => ({
      id: r.id,
      kelompok_id: r.kelompok_id,
      no_kk: r.no_kk || '',
      nij: r.nij,
      nama: r.nama_lengkap,
      alamat: (r.alamat || '').trim(),
      no_wa: (r.no_wa || '').trim(),
      tanggal_lahir: r.tanggal_lahir,
      status_pernikahan: r.status_pernikahan,
      status_jenjang: r.status_jenjang,
      dapukan_internal: r.dapukan_internal || [],
      dapukan_eksternal: r.dapukan_eksternal || [],
      created_at: r.created_at || new Date().toISOString(),
    }));

    const { error } = await supabase
      .from('jamaah')
      .upsert(extendedDbRows, { onConflict: 'id' });

    if (error && isMissingColumnError(error)) {
      const strictDbRows = records.map((r) => ({
        id: r.id,
        kelompok_id: r.kelompok_id,
        no_kk: r.no_kk || '',
        nij: r.nij,
        nama: r.nama_lengkap,
        tanggal_lahir: r.tanggal_lahir,
        status_pernikahan: r.status_pernikahan,
        status_jenjang: r.status_jenjang,
        dapukan_internal: r.dapukan_internal || [],
        dapukan_eksternal: r.dapukan_eksternal || [],
        created_at: r.created_at || new Date().toISOString(),
      }));

      const { error: fallbackError } = await supabase
        .from('jamaah')
        .upsert(strictDbRows, { onConflict: 'id' });

      if (fallbackError) {
        console.error('Error saving jamaah to Supabase:', fallbackError);
        throw fallbackError;
      }
      return;
    }

    if (error) {
      console.error('Error saving jamaah to Supabase:', error);
      throw error;
    }
  },

  async deleteJamaah(id: string): Promise<void> {
    const { error } = await supabase.from('jamaah').delete().eq('id', id);
    if (error) {
      console.error('Error deleting jamaah from Supabase:', error);
      throw error;
    }
    const extraMap = readJamaahExtraMap();
    if (extraMap[id]) {
      delete extraMap[id];
      writeJamaahExtraMap(extraMap);
    }
  },

  async fetchMasterDapukan(): Promise<DapukanCatalog> {
    const mergeUnique = (defaults: string[], fetched: string[]): string[] => {
      const seen = new Set<string>();
      const result: string[] = [];
      for (const item of [...defaults, ...fetched]) {
        const trimmed = (item || '').trim();
        if (!trimmed) continue;
        const key = trimmed.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          result.push(trimmed);
        }
      }
      return result;
    };

    const fallback: DapukanCatalog = {
      internal: [...DEFAULT_DAPUKAN_INTERNAL],
      eksternal: [...DEFAULT_DAPUKAN_EKSTERNAL],
    };
    try {
      const { data, error } = await supabase.from('master_dapukan').select('*');
      if (error || !data || data.length === 0) {
        return fallback;
      }
      const internal: string[] = [];
      const eksternal: string[] = [];
      data.forEach((row: any) => {
        if (row.jenis === 'internal') {
          internal.push(row.nama);
        } else if (row.jenis === 'eksternal') {
          eksternal.push(row.nama);
        }
      });
      return {
        internal: mergeUnique(DEFAULT_DAPUKAN_INTERNAL, internal),
        eksternal: mergeUnique(DEFAULT_DAPUKAN_EKSTERNAL, eksternal),
      };
    } catch {
      return fallback;
    }
  },

  async saveMasterDapukan(catalog: DapukanCatalog): Promise<void> {
    const rows: { id: string; jenis: 'internal' | 'eksternal'; nama: string }[] = [];

    catalog.internal.forEach((nama) => {
      const trimmed = (nama || '').trim();
      if (!trimmed) return;
      rows.push({
        id: deterministicUuid(`dapukan:internal:${trimmed.toLowerCase()}`),
        jenis: 'internal',
        nama: trimmed,
      });
    });

    catalog.eksternal.forEach((nama) => {
      const trimmed = (nama || '').trim();
      if (!trimmed) return;
      rows.push({
        id: deterministicUuid(`dapukan:eksternal:${trimmed.toLowerCase()}`),
        jenis: 'eksternal',
        nama: trimmed,
      });
    });

    if (rows.length > 0) {
      const { error } = await supabase
        .from('master_dapukan')
        .upsert(rows, { onConflict: 'id' });
      if (error) {
        console.error('Error saving master_dapukan to Supabase:', error);
        throw error;
      }
    }
  },

  async fetchPresensiRows(): Promise<RawPresensiRow[]> {
    try {
      const { data, error } = await supabase.from('presensi').select('*');
      if (error || !data || data.length === 0) {
        return [];
      }
      return data.map((row: any) => ({
        id: row.id,
        tanggal: row.tanggal || '',
        jenjang: row.jenjang || 'Dewasa',
        tingkat_sambung: row.tingkat_sambung || 'Kelompok',
        jamaah_id: row.jamaah_id || '',
        hadir: Boolean(row.hadir),
        created_at: row.created_at || new Date().toISOString(),
      }));
    } catch {
      return [];
    }
  },

  async fetchPresensi(): Promise<AttendanceSession[]> {
    try {
      const [rows, jamaahList, kelompokList, desaList, daerahList] =
        await Promise.all([
          this.fetchPresensiRows(),
          this.fetchJamaah(),
          this.fetchKelompok(),
          this.fetchDesa(),
          this.fetchDaerah(),
        ]);
      return buildSessionsFromPresensiRows(rows, {
        jamaahList,
        kelompokList,
        desaList,
        defaultDaerahId:
          daerahList[0]?.id || '00000000-0000-4000-a000-000000000001',
        statusMap: readPresensiStatusMap(),
        metaMap: readPresensiMetaMap(),
      });
    } catch {
      return [];
    }
  },

  async savePresensi(sessions: AttendanceSession[]): Promise<void> {
    const rows: {
      id: string;
      tanggal: string;
      jenjang: string;
      tingkat_sambung: string;
      jamaah_id: string;
      hadir: boolean;
      created_at: string;
    }[] = [];

    const savedStatusMap = readPresensiStatusMap();
    const savedMetaMap = readPresensiMetaMap();

    sessions.forEach((sess) => {
      const scopeId =
        sess.tingkat_sambung === 'Kelompok'
          ? sess.kelompok_id || 'unknown-klp'
          : sess.tingkat_sambung === 'Desa'
          ? sess.desa_id || 'unknown-desa'
          : sess.daerah_id || 'daerah';

      const sessionKey = `${sess.tanggal}|${sess.kategori}|${sess.tingkat_sambung}|${scopeId}`;
      savedMetaMap[sessionKey] = {
        desa_id: sess.desa_id,
        kelompok_id: sess.kelompok_id,
        catatan: sess.catatan,
      };

      const targetSet = new Set(sess.target_jamaah_ids);
      const presentSet = new Set(sess.present_jamaah_ids);
      const allIds = Array.from(new Set([...targetSet, ...presentSet]));

      allIds.forEach((jamaahId) => {
        const isPresent = presentSet.has(jamaahId);
        const explicitStatus = sess.status_by_jamaah?.[jamaahId];
        const statusValue: AttendanceStatus = isPresent
          ? 'Hadir'
          : explicitStatus === 'Sakit' || explicitStatus === 'Ijin'
          ? explicitStatus
          : 'Alfa';

        const scopedDetailKey = `${sessionKey}|${jamaahId}`;
        const legacyDetailKey = `${sess.tanggal}|${sess.kategori}|${sess.tingkat_sambung}|${jamaahId}`;
        savedStatusMap[scopedDetailKey] = statusValue;
        savedStatusMap[legacyDetailKey] = statusValue;

        rows.push({
          id: deterministicUuid(
            `presensi:${sess.tanggal}|${sess.kategori}|${sess.tingkat_sambung}|${scopeId}|${jamaahId}`
          ),
          tanggal: sess.tanggal,
          jenjang: sess.kategori,
          tingkat_sambung: sess.tingkat_sambung,
          jamaah_id: jamaahId,
          hadir: isPresent,
          created_at: sess.created_at || new Date().toISOString(),
        });
      });
    });

    writePresensiStatusMap(savedStatusMap);
    writePresensiMetaMap(savedMetaMap);

    if (rows.length > 0) {
      const { error } = await supabase
        .from('presensi')
        .upsert(rows, { onConflict: 'id' });
      if (error) {
        console.error('Error saving presensi to Supabase:', error);
        throw error;
      }
    }
  },

  async deletePresensi(id: string): Promise<void> {
    const { error } = await supabase.from('presensi').delete().eq('id', id);
    if (error) {
      console.error('Error deleting presensi from Supabase:', error);
      throw error;
    }
  },
};

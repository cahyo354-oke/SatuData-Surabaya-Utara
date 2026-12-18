import { supabase } from './supabaseClient';
import {
  DaerahEntity,
  DesaEntity,
  KelompokEntity,
  JamaahRecord,
  AttendanceSession,
  DapukanCatalog,
  DEFAULT_DAPUKAN_INTERNAL,
  DEFAULT_DAPUKAN_EKSTERNAL,
} from '../types/jamaah';
import { SEED_DAERAH, SEED_DESA, SEED_KELOMPOK, SEED_JAMAAH, SEED_SESSIONS } from './storage';

export const supabaseRepository = {
  async fetchDaerah(): Promise<DaerahEntity[]> {
    try {
      const { data, error } = await supabase.from('daerah').select('*');
      if (error || !data || data.length === 0) {
        return SEED_DAERAH;
      }
      return data.map((row: any) => ({
        id: row.id,
        kode: 'DRH-SBY',
        nama: row.nama || 'Daerah Surabaya Utara',
        created_at: row.created_at || new Date().toISOString(),
        updated_at: row.created_at || new Date().toISOString(),
      }));
    } catch {
      return SEED_DAERAH;
    }
  },

  async saveDaerah(records: DaerahEntity[]): Promise<void> {
    try {
      const dbRows = records.map((r) => ({
        id: r.id,
        nama: r.nama,
        created_at: r.created_at || new Date().toISOString(),
      }));
      await supabase.from('daerah').upsert(dbRows, { onConflict: 'id' });
    } catch (err) {
      console.error('Error saving daerah to Supabase:', err);
    }
  },

  async fetchDesa(): Promise<DesaEntity[]> {
    try {
      const { data, error } = await supabase.from('desa').select('*');
      if (error || !data || data.length === 0) {
        return SEED_DESA;
      }
      return data.map((row: any, idx: number) => ({
        id: row.id,
        daerah_id: row.daerah_id || '00000000-0000-4000-a000-000000000001',
        kode: `DS-0${idx + 1}`,
        nama: row.nama || 'Desa',
        created_at: row.created_at || new Date().toISOString(),
        updated_at: row.created_at || new Date().toISOString(),
      }));
    } catch {
      return SEED_DESA;
    }
  },

  async saveDesa(records: DesaEntity[]): Promise<void> {
    try {
      const dbRows = records.map((r) => ({
        id: r.id,
        daerah_id: r.daerah_id,
        nama: r.nama,
        created_at: r.created_at || new Date().toISOString(),
      }));
      await supabase.from('desa').upsert(dbRows, { onConflict: 'id' });
    } catch (err) {
      console.error('Error saving desa to Supabase:', err);
    }
  },

  async deleteDesa(id: string): Promise<void> {
    try {
      await supabase.from('desa').delete().eq('id', id);
    } catch (err) {
      console.error('Error deleting desa from Supabase:', err);
    }
  },

  async fetchKelompok(): Promise<KelompokEntity[]> {
    try {
      const { data, error } = await supabase.from('kelompok').select('*');
      if (error || !data || data.length === 0) {
        return SEED_KELOMPOK;
      }
      return data.map((row: any, idx: number) => ({
        id: row.id,
        daerah_id: '00000000-0000-4000-a000-000000000001',
        desa_id: row.desa_id || '00000000-0000-4000-a000-000000000011',
        kode: `KLP-0${idx + 1}`,
        nama: row.nama || 'Kelompok',
        created_at: row.created_at || new Date().toISOString(),
        updated_at: row.created_at || new Date().toISOString(),
      }));
    } catch {
      return SEED_KELOMPOK;
    }
  },

  async saveKelompok(records: KelompokEntity[]): Promise<void> {
    try {
      const dbRows = records.map((r) => ({
        id: r.id,
        desa_id: r.desa_id,
        nama: r.nama,
        created_at: r.created_at || new Date().toISOString(),
      }));
      await supabase.from('kelompok').upsert(dbRows, { onConflict: 'id' });
    } catch (err) {
      console.error('Error saving kelompok to Supabase:', err);
    }
  },

  async deleteKelompok(id: string): Promise<void> {
    try {
      await supabase.from('kelompok').delete().eq('id', id);
    } catch (err) {
      console.error('Error deleting kelompok from Supabase:', err);
    }
  },

  async fetchJamaah(): Promise<JamaahRecord[]> {
    try {
      const { data, error } = await supabase.from('jamaah').select('*');
      if (error || !data || data.length === 0) {
        return SEED_JAMAAH;
      }
      return data.map((row: any) => ({
        id: row.id,
        nij: row.nij || '',
        nama_lengkap: row.nama || '',
        jenis_kelamin: 'Laki-laki',
        no_kk: row.no_kk || '',
        tanggal_lahir: row.tanggal_lahir || '2000-01-01',
        status_pernikahan: row.status_pernikahan || 'Belum Menikah',
        status_jenjang: row.status_jenjang || 'Dewasa',
        is_manual_jenjang: false,
        dapukan_internal: Array.isArray(row.dapukan_internal) ? row.dapukan_internal : [],
        dapukan_eksternal: Array.isArray(row.dapukan_eksternal) ? row.dapukan_eksternal : [],
        daerah_id: '00000000-0000-4000-a000-000000000001',
        desa_id: '00000000-0000-4000-a000-000000000011',
        kelompok_id: row.kelompok_id || '00000000-0000-4000-a000-000000000101',
        kelompok_kode: 'KLP-01',
        created_at: row.created_at || new Date().toISOString(),
        updated_at: row.created_at || new Date().toISOString(),
      }));
    } catch {
      return SEED_JAMAAH;
    }
  },

  async saveJamaah(records: JamaahRecord[]): Promise<void> {
    try {
      const dbRows = records.map((r) => ({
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
      await supabase.from('jamaah').upsert(dbRows, { onConflict: 'id' });
    } catch (err) {
      console.error('Error saving jamaah to Supabase:', err);
    }
  },

  async deleteJamaah(id: string): Promise<void> {
    try {
      await supabase.from('jamaah').delete().eq('id', id);
    } catch (err) {
      console.error('Error deleting jamaah from Supabase:', err);
    }
  },

  async fetchMasterDapukan(): Promise<DapukanCatalog> {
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
        internal: internal.length > 0 ? internal : fallback.internal,
        eksternal: eksternal.length > 0 ? eksternal : fallback.eksternal,
      };
    } catch {
      return fallback;
    }
  },

  async saveMasterDapukan(catalog: DapukanCatalog): Promise<void> {
    try {
      const rows: any[] = [];
      const defaultInternal = DEFAULT_DAPUKAN_INTERNAL;
      const defaultEksternal = DEFAULT_DAPUKAN_EKSTERNAL;

      catalog.internal.forEach((nama, idx) => {
        const trimmed = (nama || '').trim();
        if (!trimmed) return;
        const id =
          idx < defaultInternal.length
            ? `00000000-0000-4000-a000-${String(idx + 1).padStart(12, '0')}`
            : crypto.randomUUID();
        rows.push({
          id,
          jenis: 'internal',
          nama: trimmed,
        });
      });

      catalog.eksternal.forEach((nama, idx) => {
        const trimmed = (nama || '').trim();
        if (!trimmed) return;
        const id =
          idx < defaultEksternal.length
            ? `00000000-0001-4000-a000-${String(idx + 1).padStart(12, '0')}`
            : crypto.randomUUID();
        rows.push({
          id,
          jenis: 'eksternal',
          nama: trimmed,
        });
      });

      if (rows.length > 0) {
        await supabase.from('master_dapukan').upsert(rows, { onConflict: 'id' });
      }
    } catch (err) {
      console.error('Error saving master_dapukan to Supabase:', err);
    }
  },

  async fetchPresensi(): Promise<AttendanceSession[]> {
    try {
      const { data, error } = await supabase.from('presensi').select('*');
      if (error || !data || data.length === 0) {
        return SEED_SESSIONS;
      }
      const sessionMap = new Map<string, { tanggal: string; jenjang: any; tingkat_sambung: any; target_ids: string[]; present_ids: string[]; created_at: string }>();

      data.forEach((row: any) => {
        const key = `${row.tanggal}|${row.jenjang}|${row.tingkat_sambung}`;
        if (!sessionMap.has(key)) {
          sessionMap.set(key, {
            tanggal: row.tanggal,
            jenjang: row.jenjang,
            tingkat_sambung: row.tingkat_sambung || 'Kelompok',
            target_ids: [],
            present_ids: [],
            created_at: row.created_at || new Date().toISOString(),
          });
        }
        const sess = sessionMap.get(key)!;
        if (row.jamaah_id && !sess.target_ids.includes(row.jamaah_id)) {
          sess.target_ids.push(row.jamaah_id);
        }
        if (row.hadir && row.jamaah_id && !sess.present_ids.includes(row.jamaah_id)) {
          sess.present_ids.push(row.jamaah_id);
        }
      });

      const sessions: AttendanceSession[] = Array.from(sessionMap.entries()).map(([, sess], idx) => ({
        id: `00000000-0000-4000-a000-${String(idx + 1).padStart(12, '0')}`,
        tanggal: sess.tanggal,
        kategori: sess.jenjang,
        tingkat_sambung: sess.tingkat_sambung,
        target_jamaah_ids: sess.target_ids,
        present_jamaah_ids: sess.present_ids,
        catatan: `Sambung ${sess.tingkat_sambung} ${sess.jenjang}`,
        daerah_id: '00000000-0000-4000-a000-000000000001',
        kelompok_kode: 'DRH-SBY',
        created_at: sess.created_at,
        updated_at: sess.created_at,
      }));

      return sessions.length > 0 ? sessions : SEED_SESSIONS;
    } catch {
      return SEED_SESSIONS;
    }
  },

  async savePresensi(sessions: AttendanceSession[]): Promise<void> {
    try {
      const rows: any[] = [];
      sessions.forEach((sess, sIdx) => {
        const targetSet = new Set(sess.target_jamaah_ids);
        const presentSet = new Set(sess.present_jamaah_ids);
        const allIds = Array.from(new Set([...targetSet, ...presentSet]));

        allIds.forEach((jamaahId, jIdx) => {
          rows.push({
            id: `00000000-0000-4000-a000-${String(sIdx * 100 + jIdx + 1).padStart(12, '0')}`,
            tanggal: sess.tanggal,
            jenjang: sess.kategori,
            tingkat_sambung: sess.tingkat_sambung,
            jamaah_id: jamaahId,
            hadir: presentSet.has(jamaahId),
            created_at: sess.created_at || new Date().toISOString(),
          });
        });
      });

      if (rows.length > 0) {
        await supabase.from('presensi').upsert(rows, { onConflict: 'id' });
      }
    } catch (err) {
      console.error('Error saving presensi to Supabase:', err);
    }
  },

  async deletePresensi(id: string): Promise<void> {
    try {
      await supabase.from('presensi').delete().eq('id', id);
    } catch (err) {
      console.error('Error deleting presensi from Supabase:', err);
    }
  },
};

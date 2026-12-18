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
      return data as DaerahEntity[];
    } catch {
      return SEED_DAERAH;
    }
  },

  async saveDaerah(records: DaerahEntity[]): Promise<void> {
    try {
      await supabase.from('daerah').upsert(records, { onConflict: 'id' });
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
      return data as DesaEntity[];
    } catch {
      return SEED_DESA;
    }
  },

  async saveDesa(records: DesaEntity[]): Promise<void> {
    try {
      await supabase.from('desa').upsert(records, { onConflict: 'id' });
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
      return data as KelompokEntity[];
    } catch {
      return SEED_KELOMPOK;
    }
  },

  async saveKelompok(records: KelompokEntity[]): Promise<void> {
    try {
      await supabase.from('kelompok').upsert(records, { onConflict: 'id' });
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
      return data as JamaahRecord[];
    } catch {
      return SEED_JAMAAH;
    }
  },

  async saveJamaah(records: JamaahRecord[]): Promise<void> {
    try {
      await supabase.from('jamaah').upsert(records, { onConflict: 'id' });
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
        if (row.type === 'internal' || row.jenis === 'internal') {
          internal.push(row.name || row.nama);
        } else if (row.type === 'eksternal' || row.jenis === 'eksternal') {
          eksternal.push(row.name || row.nama);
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
      catalog.internal.forEach((name) => {
        rows.push({ id: `int-${name}`, type: 'internal', name });
      });
      catalog.eksternal.forEach((name) => {
        rows.push({ id: `ext-${name}`, type: 'eksternal', name });
      });
      await supabase.from('master_dapukan').upsert(rows, { onConflict: 'id' });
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
      return data as AttendanceSession[];
    } catch {
      return SEED_SESSIONS;
    }
  },

  async savePresensi(sessions: AttendanceSession[]): Promise<void> {
    try {
      await supabase.from('presensi').upsert(sessions, { onConflict: 'id' });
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

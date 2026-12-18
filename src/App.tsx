import { useEffect, useMemo, useState } from 'react';
import {
  AttendanceSession,
  AttendanceStatus,
  AuthSession,
  CsvImportCandidate,
  DaerahEntity,
  DapukanCatalog,
  DEFAULT_DAPUKAN_EKSTERNAL,
  DEFAULT_DAPUKAN_INTERNAL,
  DesaEntity,
  JamaahRecord,
  JenjangStatus,
  KelompokEntity,
  MenuId,
  PengajianCategory,
  RawPresensiRow,
  RoleLevel,
  TingkatSambung,
} from './types/jamaah';
import {
  buildAccountCredentials,
  localRepository,
} from './services/storage';
import {
  readPresensiMetaMap,
  readPresensiStatusMap,
  supabaseRepository,
} from './services/supabaseRepository';
import {
  buildSessionsFromPresensiRows,
  computeAttendanceAnalytics,
  computeDashboardStats,
  computeDesaComparisons,
  computeKelompokComparisons,
  generateAllJamaahCsv,
  generateJamaahTemplateCsv,
} from './utils/jamaahLogic';
import { RoleLoginScreen } from './components/RoleLoginScreen';
import { TopBar } from './components/TopBar';
import { SidebarDrawer } from './components/SidebarDrawer';
import { DashboardView } from './components/DashboardView';
import { MasterJamaahView } from './components/MasterJamaahView';
import { JamaahModal, JamaahSaveInput } from './components/JamaahModal';
import { CsvUploadModal } from './components/CsvUploadModal';
import { PengajianView } from './components/PengajianView';
import { LaporanView } from './components/LaporanView';
import { KelolaKelompokView } from './components/KelolaKelompokView';
import { KelolaWilayahView } from './components/KelolaWilayahView';

const VALID_MENUS_BY_ROLE: Record<RoleLevel, MenuId[]> = {
  kelompok: ['dashboard', 'master-jamaah', 'pengajian', 'laporan'],
  desa: [
    'dashboard',
    'master-jamaah',
    'pengajian',
    'laporan',
    'kelola-kelompok',
  ],
  daerah: [
    'dashboard',
    'master-jamaah',
    'pengajian',
    'laporan',
    'kelola-wilayah',
  ],
};

export default function App() {
  const [authSession, setAuthSession] = useState<AuthSession | null>(() => {
    if (typeof window !== 'undefined') {
      return localRepository.loadAuthSession();
    }
    return null;
  });
  const activeRole = authSession?.role ?? null;

  const [daerahList, setDaerahList] = useState<DaerahEntity[]>([]);
  const [rawDesaList, setRawDesaList] = useState<DesaEntity[]>([]);
  const [rawKelompokList, setRawKelompokList] = useState<KelompokEntity[]>([]);

  const [activeDesaId, setActiveDesaId] = useState<string>('');
  const [activeKelompokId, setActiveKelompokId] = useState<string>('');

  const [activeMenu, setActiveMenu] = useState<MenuId>('dashboard');
  const [masterJenjangFilter, setMasterJenjangFilter] = useState<
    JenjangStatus | 'Semua'
  >('Semua');
  const [masterDesaFilter, setMasterDesaFilter] = useState<string>('Semua');
  const [masterKelompokFilter, setMasterKelompokFilter] =
    useState<string>('Semua');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [rawJamaahList, setRawJamaahList] = useState<JamaahRecord[]>([]);
  const [rawPresensiRows, setRawPresensiRows] = useState<RawPresensiRow[]>([]);
  const [presensiVersion, setPresensiVersion] = useState(0);
  const [dapukanCatalog, setDapukanCatalog] = useState<DapukanCatalog>({
    internal: [...DEFAULT_DAPUKAN_INTERNAL],
    eksternal: [...DEFAULT_DAPUKAN_EKSTERNAL],
  });

  useEffect(() => {
    supabaseRepository.fetchDaerah().then(setDaerahList);
    supabaseRepository.fetchDesa().then((res) => {
      setRawDesaList(res);
      if (res.length > 0) setActiveDesaId((prev) => prev || res[0].id);
    });
    supabaseRepository.fetchKelompok().then((res) => {
      setRawKelompokList(res);
      if (res.length > 0) setActiveKelompokId((prev) => prev || res[0].id);
    });
    supabaseRepository.fetchJamaah().then(setRawJamaahList);
    supabaseRepository.fetchPresensiRows().then(setRawPresensiRows);
    supabaseRepository.fetchMasterDapukan().then(setDapukanCatalog);
  }, []);

  const defaultDaerahId = daerahList[0]?.id || '00000000-0000-4000-a000-000000000001';

  const desaList = useMemo(
    () =>
      rawDesaList.map((d) => ({
        ...d,
        daerah_id: d.daerah_id || defaultDaerahId,
      })),
    [rawDesaList, defaultDaerahId]
  );

  const kelompokList = useMemo(() => {
    const desaMap = new Map(desaList.map((d) => [d.id, d]));
    return rawKelompokList.map((k) => ({
      ...k,
      daerah_id: desaMap.get(k.desa_id)?.daerah_id || defaultDaerahId,
    }));
  }, [rawKelompokList, desaList, defaultDaerahId]);

  const jamaahList = useMemo(() => {
    const klpMap = new Map(kelompokList.map((k) => [k.id, k]));
    return rawJamaahList.map((j) => {
      const klp = klpMap.get(j.kelompok_id);
      return {
        ...j,
        daerah_id: klp?.daerah_id || j.daerah_id || defaultDaerahId,
        desa_id: klp?.desa_id || j.desa_id || '',
        kelompok_kode: klp?.kode || j.kelompok_kode || '-',
      };
    });
  }, [rawJamaahList, kelompokList, defaultDaerahId]);

  const sessions = useMemo(
    () =>
      buildSessionsFromPresensiRows(rawPresensiRows, {
        jamaahList,
        kelompokList,
        desaList,
        defaultDaerahId,
        statusMap: readPresensiStatusMap(),
        metaMap: readPresensiMetaMap(),
      }),
    [
      rawPresensiRows,
      jamaahList,
      kelompokList,
      desaList,
      defaultDaerahId,
      presensiVersion,
    ]
  );

  const [isJamaahModalOpen, setIsJamaahModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [editingJamaah, setEditingJamaah] = useState<JamaahRecord | null>(null);
  const [accountOverrides, setAccountOverrides] = useState<
    Record<string, { username: string; password: string }>
  >(() => localRepository.loadAccountOverrides());

  const accountCredentials = useMemo(
    () =>
      buildAccountCredentials({
        daerahList,
        desaList,
        kelompokList,
        overrides: accountOverrides,
      }),
    [daerahList, desaList, kelompokList, accountOverrides]
  );

  const handleUpdateAccountCredential = (
    accountId: string,
    payload: { username: string; password: string }
  ) => {
    setAccountOverrides((prev) => {
      const next = {
        ...prev,
        [accountId]: {
          username: payload.username.trim().toLowerCase(),
          password: payload.password.trim(),
        },
      };
      localRepository.saveAccountOverrides(next);
      return next;
    });
  };



  const activeDaerah = useMemo(
    () =>
      daerahList[0] || {
        id: '00000000-0000-4000-a000-000000000001',
        kode: 'DRH-SBY',
        nama: 'Daerah Surabaya Utara',
        created_at: '',
        updated_at: '',
      },
    [daerahList]
  );

  const activeDesa = useMemo(() => {
    const targetId =
      activeRole === 'desa' && authSession?.assignedDesaId
        ? authSession.assignedDesaId
        : activeDesaId;
    return desaList.find((d) => d.id === targetId) || desaList[0];
  }, [activeRole, authSession, desaList, activeDesaId]);

  const activeKelompok = useMemo(() => {
    const targetId =
      activeRole === 'kelompok' && authSession?.assignedKelompokId
        ? authSession.assignedKelompokId
        : activeKelompokId;
    return kelompokList.find((k) => k.id === targetId) || kelompokList[0];
  }, [activeRole, authSession, kelompokList, activeKelompokId]);

  const scopeTitle = useMemo(() => {
    if (activeRole === 'desa') {
      return activeDesa
        ? `${activeDesa.nama} (${activeDesa.kode})`
        : 'Tingkat Desa';
    }
    if (activeRole === 'daerah') {
      return `${activeDaerah.nama} (${activeDaerah.kode})`;
    }
    return activeKelompok
      ? `Kelompok ${activeKelompok.nama} (${activeKelompok.kode})`
      : 'Tingkat Kelompok';
  }, [activeRole, activeDesa, activeDaerah, activeKelompok]);

  // Scoped data slices per active role
  const scopedJamaahList = useMemo(() => {
    if (activeRole === 'kelompok' && activeKelompok) {
      return jamaahList.filter((j) => j.kelompok_id === activeKelompok.id);
    }
    if (activeRole === 'desa' && activeDesa) {
      return jamaahList.filter((j) => j.desa_id === activeDesa.id);
    }
    return jamaahList;
  }, [activeRole, activeKelompok, activeDesa, jamaahList]);

  const scopedSessions = useMemo(() => {
    if (activeRole === 'kelompok' && activeKelompok) {
      return sessions.filter(
        (s) =>
          s.tingkat_sambung === 'Kelompok' &&
          s.kelompok_id === activeKelompok.id
      );
    }
    if (activeRole === 'desa' && activeDesa) {
      return sessions.filter(
        (s) =>
          s.desa_id === activeDesa.id &&
          (s.tingkat_sambung === 'Desa' || s.tingkat_sambung === 'Kelompok')
      );
    }
    return sessions;
  }, [activeRole, activeKelompok, activeDesa, sessions]);

  const laporanSessions = useMemo(() => {
    if (activeRole === 'kelompok' && activeKelompok) {
      return sessions.filter(
        (s) =>
          s.tingkat_sambung === 'Daerah' ||
          (s.tingkat_sambung === 'Desa' && s.desa_id === activeKelompok.desa_id) ||
          (s.tingkat_sambung === 'Kelompok' &&
            s.kelompok_id === activeKelompok.id)
      );
    }
    if (activeRole === 'desa' && activeDesa) {
      return sessions.filter(
        (s) =>
          s.tingkat_sambung === 'Daerah' || s.desa_id === activeDesa.id
      );
    }
    return sessions;
  }, [activeRole, activeKelompok, activeDesa, sessions]);

  const scopedKelompokList = useMemo(() => {
    if (activeRole === 'desa' && activeDesa) {
      return kelompokList.filter((k) => k.desa_id === activeDesa.id);
    }
    return kelompokList;
  }, [activeRole, activeDesa, kelompokList]);

  const dashboardStats = useMemo(
    () => computeDashboardStats(scopedJamaahList),
    [scopedJamaahList]
  );

  const comparisonRows = useMemo(() => {
    if (activeRole === 'desa') {
      return computeKelompokComparisons(
        scopedJamaahList,
        scopedKelompokList,
        desaList
      );
    }
    if (activeRole === 'daerah') {
      return computeDesaComparisons(jamaahList, desaList, kelompokList);
    }
    return [];
  }, [
    activeRole,
    scopedJamaahList,
    scopedKelompokList,
    desaList,
    jamaahList,
    kelompokList,
  ]);

  const dashboardAnalytics = useMemo(() => {
    if (!activeRole) {
      return computeAttendanceAnalytics([], [], {
        activeRole: 'kelompok',
        desaList,
        kelompokList,
      });
    }
    return computeAttendanceAnalytics(scopedJamaahList, laporanSessions, {
      activeRole,
      desaList,
      kelompokList,
      activeDesaId: activeDesa?.id,
    });
  }, [
    activeRole,
    scopedJamaahList,
    laporanSessions,
    desaList,
    kelompokList,
    activeDesa,
  ]);

  const handleLoginSuccess = (session: AuthSession) => {
    setAuthSession(session);
    localRepository.saveAuthSession(session);
    if (session.assignedDesaId) {
      setActiveDesaId(session.assignedDesaId);
    }
    if (session.assignedKelompokId) {
      setActiveKelompokId(session.assignedKelompokId);
    }
    if (!VALID_MENUS_BY_ROLE[session.role].includes(activeMenu)) {
      setActiveMenu('dashboard');
    } else {
      setActiveMenu('dashboard');
    }
    setMasterJenjangFilter('Semua');
    setMasterDesaFilter('Semua');
    setMasterKelompokFilter('Semua');
  };

  const handleLogoutRole = () => {
    setAuthSession(null);
    localRepository.saveAuthSession(null);
    setIsDrawerOpen(false);
  };

  const handleNavigate = (
    menu: MenuId,
    jenjangFilter?: JenjangStatus,
    groupFilter?: { desaId?: string; kelompokId?: string }
  ) => {
    setActiveMenu(menu);
    if (menu === 'master-jamaah') {
      setMasterJenjangFilter(jenjangFilter ?? 'Semua');
      setMasterDesaFilter(groupFilter?.desaId ?? 'Semua');
      setMasterKelompokFilter(groupFilter?.kelompokId ?? 'Semua');
    }
  };

  const handleOpenAddJamaah = () => {
    setEditingJamaah(null);
    setIsJamaahModalOpen(true);
  };

  const handleOpenEditJamaah = (record: JamaahRecord) => {
    setEditingJamaah(record);
    setIsJamaahModalOpen(true);
  };

  const handleSaveJamaah = async (data: JamaahSaveInput, existingId?: string) => {
    const now = new Date().toISOString();
    const targetKlp =
      kelompokList.find((k) => k.id === data.kelompok_id) ||
      activeKelompok ||
      kelompokList[0];

    const resolvedDaerahId = targetKlp?.daerah_id || activeDaerah.id;
    const resolvedDesaId = targetKlp?.desa_id || activeDesa?.id || '00000000-0000-4000-a000-000000000011';
    const resolvedKelompokId = targetKlp?.id || data.kelompok_id;
    const resolvedKelompokKode = targetKlp?.kode || 'KLP-MLT-01';

    let recordToSave: JamaahRecord;
    if (existingId) {
      const existing = jamaahList.find((j) => j.id === existingId);
      recordToSave = {
        ...(existing || ({} as JamaahRecord)),
        ...data,
        id: existingId,
        daerah_id: resolvedDaerahId,
        desa_id: resolvedDesaId,
        kelompok_id: resolvedKelompokId,
        kelompok_kode: resolvedKelompokKode,
        created_at: existing?.created_at || now,
        updated_at: now,
      };
    } else {
      recordToSave = {
        ...(data as any),
        id: crypto.randomUUID(),
        daerah_id: resolvedDaerahId,
        desa_id: resolvedDesaId,
        kelompok_id: resolvedKelompokId,
        kelompok_kode: resolvedKelompokKode,
        created_at: now,
        updated_at: now,
      };
    }

    await supabaseRepository.saveJamaah([recordToSave]);
    const updated = await supabaseRepository.fetchJamaah();
    setRawJamaahList(updated);
    setIsJamaahModalOpen(false);
    setEditingJamaah(null);
  };

  const handleDeleteJamaah = async (id: string) => {
    await supabaseRepository.deleteJamaah(id);
    const updated = await supabaseRepository.fetchJamaah();
    setRawJamaahList(updated);
  };

  const handleAddCustomDapukan = (
    type: 'internal' | 'eksternal',
    name: string
  ): boolean => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    const current = dapukanCatalog[type];
    if (current.some((x) => x.toLowerCase() === trimmed.toLowerCase())) {
      return false;
    }
    const nextCatalog = {
      ...dapukanCatalog,
      [type]: [...current, trimmed],
    };
    setDapukanCatalog(nextCatalog);
    supabaseRepository.saveMasterDapukan(nextCatalog);
    return true;
  };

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

  const handleExportAllJamaah = () => {
    const csvContent = generateAllJamaahCsv(
      scopedJamaahList,
      kelompokList,
      desaList
    );
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `master_jamaah_${activeRole}_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const defaultKelompokForContext = useMemo(() => {
    if (activeRole === 'kelompok' && activeKelompok) return activeKelompok.id;
    if (activeRole === 'desa' && activeDesa) {
      return (
        kelompokList.find((k) => k.desa_id === activeDesa.id)?.id ||
        kelompokList[0]?.id ||
        'klp-01'
      );
    }
    return activeKelompok?.id || kelompokList[0]?.id || 'klp-01';
  }, [activeRole, activeKelompok, activeDesa, kelompokList]);

  const handleBatchImport = async (
    candidates: CsvImportCandidate[],
    mode: 'append' | 'upsert'
  ) => {
    const now = new Date().toISOString();
    const updatedList = [...jamaahList];
    const newInternal = new Set<string>();
    const newEksternal = new Set<string>();

    const fallbackKlp =
      kelompokList.find((k) => k.id === defaultKelompokForContext) ||
      kelompokList[0];

    const recordsToSave: JamaahRecord[] = [];

    candidates.forEach((cand) => {
      cand.dapukan_internal.forEach((d) => {
        if (
          !dapukanCatalog.internal.some(
            (x) => x.toLowerCase() === d.toLowerCase()
          )
        ) {
          newInternal.add(d);
        }
      });
      cand.dapukan_eksternal.forEach((d) => {
        if (
          !dapukanCatalog.eksternal.some(
            (x) => x.toLowerCase() === d.toLowerCase()
          )
        ) {
          newEksternal.add(d);
        }
      });

      const resolvedKlp =
        (cand.kelompok_kode &&
          kelompokList.find(
            (k) => k.kode.toLowerCase() === cand.kelompok_kode?.toLowerCase()
          )) ||
        fallbackKlp;

      if (mode === 'upsert') {
        const existingIdx = updatedList.findIndex(
          (j) => j.nij.trim().toLowerCase() === cand.nij.trim().toLowerCase()
        );
        if (existingIdx >= 0) {
          const existing = updatedList[existingIdx];
          const merged: JamaahRecord = {
            ...existing,
            ...cand,
            updated_at: now,
          };
          updatedList[existingIdx] = merged;
          recordsToSave.push(merged);
          return;
        }
      }

      const newRecord: JamaahRecord = {
        ...cand,
        id: crypto.randomUUID(),
        daerah_id: resolvedKlp?.daerah_id || activeDaerah.id,
        desa_id: resolvedKlp?.desa_id || activeDesa?.id || '00000000-0000-4000-a000-000000000011',
        kelompok_id: resolvedKlp?.id || '00000000-0000-4000-a000-000000000101',
        kelompok_kode: resolvedKlp?.kode || 'KLP-MLT-01',
        created_at: now,
        updated_at: now,
      };
      updatedList.push(newRecord);
      recordsToSave.push(newRecord);
    });

    if (recordsToSave.length > 0) {
      await supabaseRepository.saveJamaah(recordsToSave);
    }

    if (newInternal.size > 0 || newEksternal.size > 0) {
      const nextCatalog = {
        internal: [...dapukanCatalog.internal, ...Array.from(newInternal)],
        eksternal: [...dapukanCatalog.eksternal, ...Array.from(newEksternal)],
      };
      setDapukanCatalog(nextCatalog);
      await supabaseRepository.saveMasterDapukan(nextCatalog);
    }

    const fetchedJamaah = await supabaseRepository.fetchJamaah();
    setRawJamaahList(fetchedJamaah);
  };

  const handleSaveSession = async (payload: {
    tanggal: string;
    kategori: PengajianCategory;
    tingkat_sambung: TingkatSambung;
    desa_id?: string;
    kelompok_id?: string;
    target_jamaah_ids: string[];
    present_jamaah_ids: string[];
    status_by_jamaah: Record<string, AttendanceStatus>;
    catatan: string;
  }) => {
    const now = new Date().toISOString();
    const resolvedKlp =
      payload.tingkat_sambung === 'Kelompok'
        ? kelompokList.find(
            (k) => k.id === (payload.kelompok_id || activeKelompok?.id)
          ) || activeKelompok
        : undefined;
    const resolvedDesa =
      payload.tingkat_sambung === 'Daerah'
        ? undefined
        : payload.tingkat_sambung === 'Desa'
        ? desaList.find((d) => d.id === (payload.desa_id || activeDesa?.id)) ||
          activeDesa
        : desaList.find(
            (d) =>
              d.id ===
              (resolvedKlp?.desa_id || payload.desa_id || activeDesa?.id)
          ) || activeDesa;

    const sessionDesaId =
      payload.tingkat_sambung === 'Daerah' ? undefined : resolvedDesa?.id;
    const sessionKelompokId =
      payload.tingkat_sambung === 'Kelompok' ? resolvedKlp?.id : undefined;
    const sessionKode =
      payload.tingkat_sambung === 'Daerah'
        ? activeDaerah.kode
        : payload.tingkat_sambung === 'Desa'
        ? resolvedDesa?.kode || 'DS-01'
        : resolvedKlp?.kode || 'KLP-01';

    const existing = sessions.find((s) => {
      if (
        s.tanggal !== payload.tanggal ||
        s.kategori !== payload.kategori ||
        s.tingkat_sambung !== payload.tingkat_sambung
      ) {
        return false;
      }
      if (payload.tingkat_sambung === 'Kelompok') {
        return s.kelompok_id === sessionKelompokId;
      }
      if (payload.tingkat_sambung === 'Desa') {
        return s.desa_id === sessionDesaId;
      }
      return s.daerah_id === activeDaerah.id;
    });

    const { desa_id: _d, kelompok_id: _k, ...sessionFields } = payload;

    const sessionToSave: AttendanceSession = existing
      ? {
          ...existing,
          ...sessionFields,
          desa_id: sessionDesaId,
          kelompok_id: sessionKelompokId,
          kelompok_kode: sessionKode,
          updated_at: now,
        }
      : {
          id: crypto.randomUUID(),
          ...sessionFields,
          daerah_id: activeDaerah.id,
          desa_id: sessionDesaId,
          kelompok_id: sessionKelompokId,
          kelompok_kode: sessionKode,
          created_at: now,
          updated_at: now,
        };

    await supabaseRepository.savePresensi([sessionToSave]);
    const fetchedRows = await supabaseRepository.fetchPresensiRows();
    setPresensiVersion((v) => v + 1);
    setRawPresensiRows(fetchedRows);
  };

  // Desa & Kelompok CRUD Handlers
  const handleSaveKelompok = async (
    data: { kode: string; nama: string; desa_id: string },
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    let recordToSave: KelompokEntity;
    if (existingId) {
      const existing = kelompokList.find((k) => k.id === existingId);
      recordToSave = {
        ...(existing || ({} as KelompokEntity)),
        ...data,
        id: existingId,
        daerah_id: activeDaerah.id,
        created_at: existing?.created_at || now,
        updated_at: now,
      };
    } else {
      recordToSave = {
        id: crypto.randomUUID(),
        daerah_id: activeDaerah.id,
        desa_id: data.desa_id,
        kode: data.kode,
        nama: data.nama,
        created_at: now,
        updated_at: now,
      };
    }

    await supabaseRepository.saveKelompok([recordToSave]);
    const fetched = await supabaseRepository.fetchKelompok();
    setRawKelompokList(fetched);
  };

  const handleDeleteKelompok = async (id: string) => {
    await supabaseRepository.deleteKelompok(id);
    const fetched = await supabaseRepository.fetchKelompok();
    setRawKelompokList(fetched);
    if (activeKelompokId === id && fetched.length > 0) {
      setActiveKelompokId(fetched[0].id);
    }
  };

  const handleSaveDesa = async (
    data: { kode: string; nama: string },
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    let recordToSave: DesaEntity;
    if (existingId) {
      const existing = desaList.find((d) => d.id === existingId);
      recordToSave = {
        ...(existing || ({} as DesaEntity)),
        ...data,
        id: existingId,
        daerah_id: activeDaerah.id,
        created_at: existing?.created_at || now,
        updated_at: now,
      };
    } else {
      recordToSave = {
        id: crypto.randomUUID(),
        daerah_id: activeDaerah.id,
        kode: data.kode,
        nama: data.nama,
        created_at: now,
        updated_at: now,
      };
    }

    await supabaseRepository.saveDesa([recordToSave]);
    const fetched = await supabaseRepository.fetchDesa();
    setRawDesaList(fetched);
  };

  const handleDeleteDesa = async (id: string) => {
    await supabaseRepository.deleteDesa(id);
    const fetched = await supabaseRepository.fetchDesa();
    setRawDesaList(fetched);
    if (activeDesaId === id && fetched.length > 0) {
      setActiveDesaId(fetched[0].id);
    }
  };

  if (!activeRole || !authSession) {
    return (
      <RoleLoginScreen
        daerahList={daerahList}
        desaList={desaList}
        kelompokList={kelompokList}
        accounts={accountCredentials}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-[#11221B] flex flex-col">
      <TopBar
        activeRole={activeRole}
        userDisplayName={authSession.displayName}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onLogout={handleLogoutRole}
      />

      <SidebarDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        activeRole={activeRole}
        userDisplayName={authSession.displayName}
        activeMenu={activeMenu}
        scopeTitle={scopeTitle}
        desaList={desaList}
        kelompokList={kelompokList}
        activeDesaId={activeDesa?.id || ''}
        activeKelompokId={activeKelompok?.id || ''}
        onChangeDesa={(id) => setActiveDesaId(id)}
        onChangeKelompok={(id) => setActiveKelompokId(id)}
        onSelectMenu={(menu) => handleNavigate(menu)}
        onLogout={handleLogoutRole}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeMenu === 'dashboard' && (
          <DashboardView
            activeRole={activeRole}
            scopeTitle={scopeTitle}
            stats={dashboardStats}
            sessions={scopedSessions}
            analytics={dashboardAnalytics}
            desaList={desaList}
            kelompokList={kelompokList}
            activeDesaId={activeDesa?.id || ''}
            activeKelompokId={activeKelompok?.id || ''}
            onChangeDesa={(id) => setActiveDesaId(id)}
            onChangeKelompok={(id) => setActiveKelompokId(id)}
            comparisonRows={comparisonRows}
            onNavigate={handleNavigate}
            onQuickAddJamaah={() => {
              handleNavigate('master-jamaah');
              handleOpenAddJamaah();
            }}
          />
        )}

        {activeMenu === 'master-jamaah' && (
          <MasterJamaahView
            key={`${activeRole}-${activeDesa?.id}-${activeKelompok?.id}-${masterJenjangFilter}-${masterDesaFilter}-${masterKelompokFilter}`}
            activeRole={activeRole}
            scopeTitle={scopeTitle}
            jamaahList={scopedJamaahList}
            dapukanCatalog={dapukanCatalog}
            desaList={desaList}
            kelompokList={scopedKelompokList}
            initialJenjangFilter={masterJenjangFilter}
            initialDesaFilter={masterDesaFilter}
            initialKelompokFilter={masterKelompokFilter}
            onOpenAdd={handleOpenAddJamaah}
            onOpenEdit={handleOpenEditJamaah}
            onDelete={handleDeleteJamaah}
            onOpenUploadModal={() => setIsUploadModalOpen(true)}
            onDownloadTemplate={handleDownloadTemplate}
            onExportAll={handleExportAllJamaah}
          />
        )}

        {activeMenu === 'pengajian' && (
          <PengajianView
            activeRole={activeRole}
            scopeTitle={scopeTitle}
            jamaahList={scopedJamaahList}
            sessions={sessions}
            desaList={desaList}
            kelompokList={kelompokList}
            activeDesaId={activeDesa?.id || ''}
            activeKelompokId={activeKelompok?.id || ''}
            onSaveSession={handleSaveSession}
            onOpenLaporan={() => handleNavigate('laporan')}
          />
        )}

        {activeMenu === 'laporan' && (
          <LaporanView
            activeRole={activeRole}
            scopeTitle={scopeTitle}
            jamaahList={scopedJamaahList}
            sessions={laporanSessions}
            desaList={desaList}
            kelompokList={kelompokList}
            activeDesaId={activeDesa?.id || ''}
          />
        )}

        {activeMenu === 'kelola-kelompok' &&
          activeRole === 'desa' &&
          activeDesa && (
            <KelolaKelompokView
              activeDesa={activeDesa}
              kelompokList={kelompokList}
              jamaahList={jamaahList}
              sessions={sessions}
              accountCredentials={accountCredentials}
              onUpdateAccountCredential={handleUpdateAccountCredential}
              onSaveKelompok={handleSaveKelompok}
              onDeleteKelompok={handleDeleteKelompok}
              onSelectKelompokToMaster={(kelompokId) =>
                handleNavigate('master-jamaah', undefined, { kelompokId })
              }
            />
          )}

        {activeMenu === 'kelola-wilayah' && activeRole === 'daerah' && (
          <KelolaWilayahView
            activeDaerah={activeDaerah}
            desaList={desaList}
            kelompokList={kelompokList}
            jamaahList={jamaahList}
            sessions={sessions}
            accountCredentials={accountCredentials}
            onUpdateAccountCredential={handleUpdateAccountCredential}
            onSaveDesa={handleSaveDesa}
            onDeleteDesa={handleDeleteDesa}
            onSaveKelompok={handleSaveKelompok}
            onDeleteKelompok={handleDeleteKelompok}
          />
        )}
      </main>

      <JamaahModal
        isOpen={isJamaahModalOpen}
        activeRole={activeRole}
        editingRecord={editingJamaah}
        dapukanCatalog={dapukanCatalog}
        desaList={desaList}
        kelompokList={
          activeRole === 'desa' ? scopedKelompokList : kelompokList
        }
        defaultKelompokId={defaultKelompokForContext}
        onAddCustomDapukan={handleAddCustomDapukan}
        onClose={() => {
          setIsJamaahModalOpen(false);
          setEditingJamaah(null);
        }}
        onSave={handleSaveJamaah}
      />

      <CsvUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onConfirmImport={handleBatchImport}
      />
    </div>
  );
}

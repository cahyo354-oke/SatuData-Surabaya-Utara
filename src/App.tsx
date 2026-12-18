import { useEffect, useMemo, useState } from 'react';
import {
  AttendanceSession,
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
  RoleLevel,
  TingkatSambung,
} from './types/jamaah';
import {
  buildAccountCredentials,
  SEED_DAERAH,
  SEED_DESA,
  SEED_KELOMPOK,
  SEED_JAMAAH,
  SEED_SESSIONS,
  localRepository,
} from './services/storage';
import { supabaseRepository } from './services/supabaseRepository';
import {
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

  const [daerahList, setDaerahList] = useState<DaerahEntity[]>(SEED_DAERAH);
  const [desaList, setDesaList] = useState<DesaEntity[]>(SEED_DESA);
  const [kelompokList, setKelompokList] = useState<KelompokEntity[]>(SEED_KELOMPOK);

  const [activeDesaId, setActiveDesaId] = useState<string>('desa-01');
  const [activeKelompokId, setActiveKelompokId] = useState<string>('klp-01');

  const [activeMenu, setActiveMenu] = useState<MenuId>('dashboard');
  const [masterJenjangFilter, setMasterJenjangFilter] = useState<
    JenjangStatus | 'Semua'
  >('Semua');
  const [masterDesaFilter, setMasterDesaFilter] = useState<string>('Semua');
  const [masterKelompokFilter, setMasterKelompokFilter] =
    useState<string>('Semua');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [jamaahList, setJamaahList] = useState<JamaahRecord[]>(SEED_JAMAAH);
  const [sessions, setSessions] = useState<AttendanceSession[]>(SEED_SESSIONS);
  const [dapukanCatalog, setDapukanCatalog] = useState<DapukanCatalog>({
    internal: [...DEFAULT_DAPUKAN_INTERNAL],
    eksternal: [...DEFAULT_DAPUKAN_EKSTERNAL],
  });

  useEffect(() => {
    supabaseRepository.fetchDaerah().then(setDaerahList);
    supabaseRepository.fetchDesa().then((res) => {
      setDesaList(res);
      if (res.length > 0) setActiveDesaId(res[0].id);
    });
    supabaseRepository.fetchKelompok().then((res) => {
      setKelompokList(res);
      if (res.length > 0) setActiveKelompokId(res[0].id);
    });
    supabaseRepository.fetchJamaah().then(setJamaahList);
    supabaseRepository.fetchPresensi().then(setSessions);
    supabaseRepository.fetchMasterDapukan().then(setDapukanCatalog);
  }, []);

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

  useEffect(() => {
    if (daerahList.length > 0) supabaseRepository.saveDaerah(daerahList);
  }, [daerahList]);

  useEffect(() => {
    if (desaList.length > 0) supabaseRepository.saveDesa(desaList);
  }, [desaList]);

  useEffect(() => {
    if (kelompokList.length > 0) supabaseRepository.saveKelompok(kelompokList);
  }, [kelompokList]);

  useEffect(() => {
    if (jamaahList.length > 0) supabaseRepository.saveJamaah(jamaahList);
  }, [jamaahList]);

  useEffect(() => {
    if (sessions.length > 0) supabaseRepository.savePresensi(sessions);
  }, [sessions]);

  useEffect(() => {
    supabaseRepository.saveMasterDapukan(dapukanCatalog);
  }, [dapukanCatalog]);

  const activeDaerah = useMemo(
    () =>
      daerahList[0] || {
        id: 'daerah-01',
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

  const handleSaveJamaah = (data: JamaahSaveInput, existingId?: string) => {
    const now = new Date().toISOString();
    const targetKlp =
      kelompokList.find((k) => k.id === data.kelompok_id) ||
      activeKelompok ||
      kelompokList[0];

    const resolvedDaerahId = targetKlp?.daerah_id || activeDaerah.id;
    const resolvedDesaId = targetKlp?.desa_id || activeDesa?.id || 'desa-01';
    const resolvedKelompokId = targetKlp?.id || data.kelompok_id;
    const resolvedKelompokKode = targetKlp?.kode || 'KLP-MLT-01';

    if (existingId) {
      setJamaahList((prev) =>
        prev.map((item) =>
          item.id === existingId
            ? {
                ...item,
                ...data,
                daerah_id: resolvedDaerahId,
                desa_id: resolvedDesaId,
                kelompok_id: resolvedKelompokId,
                kelompok_kode: resolvedKelompokKode,
                updated_at: now,
              }
            : item
        )
      );
    } else {
      const newRecord: JamaahRecord = {
        ...data,
        id: crypto.randomUUID(),
        daerah_id: resolvedDaerahId,
        desa_id: resolvedDesaId,
        kelompok_id: resolvedKelompokId,
        kelompok_kode: resolvedKelompokKode,
        created_at: now,
        updated_at: now,
      };
      setJamaahList((prev) => [newRecord, ...prev]);
    }
    setIsJamaahModalOpen(false);
    setEditingJamaah(null);
  };

  const handleDeleteJamaah = (id: string) => {
    setJamaahList((prev) => prev.filter((item) => item.id !== id));
    supabaseRepository.deleteJamaah(id);
  };

  const handleAddCustomDapukan = (
    type: 'internal' | 'eksternal',
    name: string
  ): boolean => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    setDapukanCatalog((prev) => {
      const current = prev[type];
      if (current.some((x) => x.toLowerCase() === trimmed.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        [type]: [...current, trimmed],
      };
    });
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

  const handleBatchImport = (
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

    candidates.forEach((cand, idx) => {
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
          updatedList[existingIdx] = {
            ...updatedList[existingIdx],
            ...cand,
            updated_at: now,
          };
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
    });

    setJamaahList(updatedList);

    if (newInternal.size > 0 || newEksternal.size > 0) {
      setDapukanCatalog((prev) => ({
        internal: [...prev.internal, ...Array.from(newInternal)],
        eksternal: [...prev.eksternal, ...Array.from(newEksternal)],
      }));
    }
  };

  const handleSaveSession = (payload: {
    tanggal: string;
    kategori: PengajianCategory;
    tingkat_sambung: TingkatSambung;
    target_jamaah_ids: string[];
    present_jamaah_ids: string[];
    catatan: string;
  }) => {
    const now = new Date().toISOString();
    const sessionDesaId =
      payload.tingkat_sambung === 'Daerah'
        ? undefined
        : payload.tingkat_sambung === 'Desa'
        ? activeDesa?.id
        : activeKelompok?.desa_id;
    const sessionKelompokId =
      payload.tingkat_sambung === 'Kelompok' ? activeKelompok?.id : undefined;
    const sessionKode =
      payload.tingkat_sambung === 'Daerah'
        ? activeDaerah.kode
        : payload.tingkat_sambung === 'Desa'
        ? activeDesa?.kode || 'DS-MLT'
        : activeKelompok?.kode || 'KLP-MLT-01';

    setSessions((prev) => {
      const existingIdx = prev.findIndex((s) => {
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

      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          ...payload,
          updated_at: now,
        };
        return updated;
      }

      const created: AttendanceSession = {
        id: crypto.randomUUID(),
        ...payload,
        daerah_id: activeDaerah.id,
        desa_id: sessionDesaId,
        kelompok_id: sessionKelompokId,
        kelompok_kode: sessionKode,
        created_at: now,
        updated_at: now,
      };
      return [created, ...prev];
    });
  };

  // Desa & Kelompok CRUD Handlers
  const handleSaveKelompok = (
    data: { kode: string; nama: string; desa_id: string },
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      setKelompokList((prev) =>
        prev.map((k) =>
          k.id === existingId ? { ...k, ...data, updated_at: now } : k
        )
      );
      // Sync kode/desa on existing jamaah
      setJamaahList((prev) =>
        prev.map((j) =>
          j.kelompok_id === existingId
            ? {
                ...j,
                desa_id: data.desa_id,
                kelompok_kode: data.kode,
                updated_at: now,
              }
            : j
        )
      );
    } else {
      const created: KelompokEntity = {
        id: crypto.randomUUID(),
        daerah_id: activeDaerah.id,
        desa_id: data.desa_id,
        kode: data.kode,
        nama: data.nama,
        created_at: now,
        updated_at: now,
      };
      setKelompokList((prev) => [...prev, created]);
    }
  };

  const handleDeleteKelompok = (id: string) => {
    setKelompokList((prev) => {
      const next = prev.filter((k) => k.id !== id);
      if (activeKelompokId === id && next.length > 0) {
        setActiveKelompokId(next[0].id);
      }
      return next;
    });
    supabaseRepository.deleteKelompok(id);
  };

  const handleSaveDesa = (
    data: { kode: string; nama: string },
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      setDesaList((prev) =>
        prev.map((d) =>
          d.id === existingId ? { ...d, ...data, updated_at: now } : d
        )
      );
    } else {
      const created: DesaEntity = {
        id: crypto.randomUUID(),
        daerah_id: activeDaerah.id,
        kode: data.kode,
        nama: data.nama,
        created_at: now,
        updated_at: now,
      };
      setDesaList((prev) => [...prev, created]);
    }
  };

  const handleDeleteDesa = (id: string) => {
    setDesaList((prev) => {
      const next = prev.filter((d) => d.id !== id);
      if (activeDesaId === id && next.length > 0) {
        setActiveDesaId(next[0].id);
      }
      return next;
    });
    supabaseRepository.deleteDesa(id);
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

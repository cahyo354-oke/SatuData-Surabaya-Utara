import React, { useEffect } from 'react';
import {
  Building2,
  CheckSquare,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  DesaEntity,
  KelompokEntity,
  MenuId,
  RoleLevel,
} from '../types/jamaah';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeRole: RoleLevel;
  userDisplayName: string;
  activeMenu: MenuId;
  scopeTitle: string;
  desaList: DesaEntity[];
  kelompokList: KelompokEntity[];
  activeDesaId: string;
  activeKelompokId: string;
  onChangeDesa: (desaId: string) => void;
  onChangeKelompok: (kelompokId: string) => void;
  onSelectMenu: (menu: MenuId) => void;
  onLogout: () => void;
}

interface MenuItemConfig {
  id: MenuId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MENUS_BY_ROLE: Record<RoleLevel, MenuItemConfig[]> = {
  kelompok: [
    {
      id: 'dashboard',
      label: 'Dashboard',
      subtitle: 'Ringkasan statistik & analisis',
      icon: LayoutDashboard,
    },
    {
      id: 'master-jamaah',
      label: "Master Data Jama'ah",
      subtitle: 'Input, edit & kelola dapukan',
      icon: Users,
    },
    {
      id: 'pengajian',
      label: 'Pengajian (Presensi)',
      subtitle: 'Absensi cepat per jenjang',
      icon: CheckSquare,
    },
    {
      id: 'laporan',
      label: 'Laporan Rekapitulasi',
      subtitle: 'Grafik, persentase & CSV',
      icon: FileSpreadsheet,
    },
  ],
  desa: [
    {
      id: 'dashboard',
      label: 'Dashboard Desa',
      subtitle: 'Rekap KK, jiwa & analisis hadir',
      icon: LayoutDashboard,
    },
    {
      id: 'master-jamaah',
      label: "Data Jama'ah se-Desa",
      subtitle: 'Semua kelompok & filter lengkap',
      icon: Users,
    },
    {
      id: 'pengajian',
      label: 'Pengajian (Sambung Desa)',
      subtitle: 'Presensi gabungan se-Desa',
      icon: CheckSquare,
    },
    {
      id: 'laporan',
      label: 'Laporan Kehadiran Desa',
      subtitle: 'Grafik per kelompok & CSV',
      icon: FileSpreadsheet,
    },
    {
      id: 'kelola-kelompok',
      label: 'Kelola Kelompok',
      subtitle: 'Tambah, ubah & hapus kelompok',
      icon: Building2,
    },
  ],
  daerah: [
    {
      id: 'dashboard',
      label: 'Dashboard Daerah',
      subtitle: 'Agregat wilayah & analisis hadir',
      icon: LayoutDashboard,
    },
    {
      id: 'master-jamaah',
      label: "Data Jama'ah se-Daerah",
      subtitle: 'Database terpusat Desa & Kelompok',
      icon: Users,
    },
    {
      id: 'pengajian',
      label: 'Pengajian (Sambung Daerah)',
      subtitle: 'Presensi sambung tingkat Daerah',
      icon: CheckSquare,
    },
    {
      id: 'laporan',
      label: 'Laporan Kehadiran Daerah',
      subtitle: 'Grafik antar Desa & Kelompok',
      icon: FileSpreadsheet,
    },
    {
      id: 'kelola-wilayah',
      label: 'Kelola Desa & Kelompok',
      subtitle: 'Manajemen struktur wilayah Daerah',
      icon: MapIcon,
    },
  ],
};

const ROLE_TITLES: Record<RoleLevel, string> = {
  kelompok: 'Kelompok',
  desa: 'Desa',
  daerah: 'Daerah',
};

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({
  isOpen,
  onClose,
  activeRole,
  userDisplayName,
  activeMenu,
  scopeTitle,
  desaList,
  kelompokList,
  activeDesaId,
  activeKelompokId,
  onChangeDesa,
  onChangeKelompok,
  onSelectMenu,
  onLogout,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleMenuClick = (menu: MenuId) => {
    onSelectMenu(menu);
    onClose();
  };

  const currentMenus = MENUS_BY_ROLE[activeRole];

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 no-print ${
        isOpen
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0B1F17]/50 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside
        aria-label="Navigasi Utama"
        className={`fixed inset-y-0 left-0 w-76 max-w-[85vw] bg-[#0F3D2E] text-white flex flex-col justify-between shadow-2xl transform transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between px-5 h-14 border-b border-white/10">
            <span className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap truncate">
              SatuData Surabaya Utara
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup menu navigasi"
              className="p-2 -mr-2 rounded-lg text-emerald-100/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Authenticated Role Summary (No instant role switching) */}
          <div className="px-5 py-4 border-b border-white/10 space-y-3">
            <div className="flex items-start gap-2.5 bg-[#09291E] p-3 rounded-lg border border-white/10">
              <ShieldCheck className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">
                  {ROLE_TITLES[activeRole]}
                </div>
                <div className="text-[11px] text-emerald-200/80 truncate mt-0.5">
                  {userDisplayName}
                </div>
              </div>
            </div>

            <div className="text-xs text-emerald-100/85 bg-[#09291E] px-2.5 py-1.5 rounded-md border border-white/10 truncate">
              {scopeTitle}
            </div>
          </div>

          {/* Dynamic Menu List */}
          <nav className="px-3 py-4 space-y-1">
            {currentMenus.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleMenuClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#195E47] text-white'
                      : 'text-emerald-100/80 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium leading-tight truncate">
                      {item.label}
                    </div>
                    <div className="text-xs text-emerald-200/65 truncate mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer action */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <p className="text-[11px] text-emerald-200/70 leading-snug">
            Untuk berpindah peran, keluar terlebih dahulu lalu masuk melalui
            halaman login peran tujuan.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-emerald-100 bg-white/8 hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar &amp; Ganti Peran</span>
          </button>
        </div>
      </aside>
    </div>
  );
};

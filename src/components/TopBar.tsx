import React from 'react';
import { LogOut, Menu } from 'lucide-react';
import { RoleLevel } from '../types/jamaah';

interface TopBarProps {
  activeRole: RoleLevel;
  userDisplayName: string;
  onOpenDrawer: () => void;
  onLogout: () => void;
}

const ROLE_LABELS: Record<RoleLevel, string> = {
  kelompok: 'Kelompok',
  desa: 'Desa',
  daerah: 'Daerah',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeRole,
  userDisplayName,
  onOpenDrawer,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#DCE5E0] px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
      {/* Zone 1: Hamburger + Brand */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Buka menu navigasi"
          className="p-2 -ml-2 rounded-lg text-[#11221B] hover:bg-[#EEF3F0] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14533D]"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-[#0F3D2E] truncate">
          SatuData Surabaya Utara
        </span>
      </div>

      {/* Zone 3: Signed-in Role Label + Logout Action */}
      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden sm:inline text-xs font-medium text-[#52665E] whitespace-nowrap">
          {userDisplayName} · Peran {ROLE_LABELS[activeRole]}
        </span>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCE5E0] bg-white hover:bg-[#F6F8F7] text-xs sm:text-sm font-medium text-[#11221B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <LogOut className="w-3.5 h-3.5 text-[#14533D]" />
          <span>Keluar</span>
        </button>
      </div>
    </header>
  );
};

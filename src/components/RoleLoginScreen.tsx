import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lock,
  Map as MapIcon,
  Users,
} from 'lucide-react';
import {
  AuthSession,
  DaerahEntity,
  DesaEntity,
  KelompokEntity,
  RoleAccountCredential,
  RoleLevel,
} from '../types/jamaah';
import { authenticateRole } from '../services/storage';

interface RoleLoginScreenProps {
  daerahList: DaerahEntity[];
  desaList: DesaEntity[];
  kelompokList: KelompokEntity[];
  accounts: RoleAccountCredential[];
  onLoginSuccess: (session: AuthSession) => void;
}

const ROLE_CARDS: {
  id: RoleLevel;
  title: string;
  buttonLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'kelompok',
    title: 'Kelompok',
    buttonLabel: 'Login Kelompok',
    icon: Users,
  },
  {
    id: 'desa',
    title: 'Desa',
    buttonLabel: 'Login Desa',
    icon: Building2,
  },
  {
    id: 'daerah',
    title: 'Daerah',
    buttonLabel: 'Login Daerah',
    icon: MapIcon,
  },
];

export const RoleLoginScreen: React.FC<RoleLoginScreenProps> = ({
  daerahList,
  desaList,
  kelompokList,
  accounts,
  onLoginSuccess,
}) => {
  const [selectedRole, setSelectedRole] = useState<RoleLevel | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showAccountList, setShowAccountList] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const roleAccounts = useMemo(() => {
    if (!selectedRole) return [];
    return accounts.filter((acc) => acc.role === selectedRole);
  }, [accounts, selectedRole]);

  const selectedAccount = useMemo(() => {
    const clean = username.trim().toLowerCase();
    return (
      roleAccounts.find(
        (acc) =>
          acc.username.toLowerCase() === clean ||
          acc.entityKode.toLowerCase() === clean
      ) || null
    );
  }, [roleAccounts, username]);

  const handleChooseRole = (role: RoleLevel) => {
    const firstAccount = accounts.find((acc) => acc.role === role);
    setSelectedRole(role);
    setUsername(firstAccount?.username || '');
    setPassword('');
    setShowPassword(false);
    setShowAccountList(false);
    setErrorMessage('');
  };

  const handleSelectAccountFromDropdown = (nextUsername: string) => {
    setUsername(nextUsername);
    setPassword('');
    setErrorMessage('');
  };

  const handleFillAccountPassword = () => {
    if (!selectedRole) return;
    const target = selectedAccount || roleAccounts[0];
    if (!target) return;
    setUsername(target.username);
    setPassword(target.password);
    setErrorMessage('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;

    const result = authenticateRole({
      role: selectedRole,
      username,
      password,
      accounts,
      daerahList,
      desaList,
      kelompokList,
    });

    if (result.ok) {
      setErrorMessage('');
      onLoginSuccess(result.session);
    } else {
      setErrorMessage(result.error);
    }
  };

  if (selectedRole) {
    const activeRoleInfo = ROLE_CARDS.find((r) => r.id === selectedRole)!;
    const RoleIcon = activeRoleInfo.icon;
    const dropdownValue = selectedAccount?.username || '';
    const referenceTarget = selectedAccount || roleAccounts[0];

    return (
      <div className="min-h-screen bg-[#F6F8F7] flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-md space-y-5">
          <button
            type="button"
            onClick={() => setSelectedRole(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14533D] hover:text-[#0F3D2E] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Pilih Peran</span>
          </button>

          <div className="bg-white border border-[#DCE5E0] rounded-xl p-6 sm:p-7 shadow-sm space-y-6">
            <div className="flex items-center gap-3.5 pb-5 border-b border-[#EBF0ED]">
              <div className="w-11 h-11 rounded-lg flex items-center justify-center bg-[#14533D] text-white shrink-0">
                <RoleIcon className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-[#11221B]">
                  Login {activeRoleInfo.title}
                </h1>
                <p className="text-xs text-[#52665E] mt-0.5">
                  {roleAccounts.length} akun {activeRoleInfo.title} terdaftar
                </p>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Peran Selector */}
              <div>
                <span className="block text-xs font-semibold text-[#11221B] mb-1.5">
                  Peran
                </span>
                <div
                  role="tablist"
                  aria-label="Pilih Peran Login"
                  className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#F6F8F7] border border-[#DCE5E0]"
                >
                  {ROLE_CARDS.map((r) => {
                    const isActive = r.id === selectedRole;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleChooseRole(r.id)}
                        className={`px-2.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#14533D] text-white shadow-xs'
                            : 'text-[#52665E] hover:text-[#11221B] hover:bg-white/70'
                        }`}
                      >
                        {r.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Username Selector + Input */}
              <div className="space-y-2">
                <label
                  htmlFor="login-account-select"
                  className="block text-xs font-semibold text-[#11221B]"
                >
                  Username ({roleAccounts.length} {activeRoleInfo.title})
                </label>
                <select
                  id="login-account-select"
                  value={dropdownValue}
                  onChange={(e) => handleSelectAccountFromDropdown(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#CBD8D1] text-sm bg-white focus:outline-none focus:border-[#14533D]"
                >
                  <option value="">-- Pilih username atau ketik di bawah --</option>
                  {roleAccounts.map((acc) => (
                    <option key={acc.id} value={acc.username}>
                      {acc.username} — {acc.entityNama}
                      {acc.parentNama ? ` (${acc.parentNama})` : ''}
                    </option>
                  ))}
                </select>

                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  aria-label="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={`Ketik username ${activeRoleInfo.title.toLowerCase()}`}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#CBD8D1] text-sm font-mono focus:outline-none focus:border-[#14533D]"
                  required
                />
              </div>

              {/* Password Input */}
              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#11221B] mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi akun"
                    className="w-full pl-3 pr-10 py-2.5 rounded-lg border border-[#CBD8D1] text-sm focus:outline-none focus:border-[#14533D]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#52665E] hover:text-[#11221B] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>Masuk sebagai {activeRoleInfo.title}</span>
              </button>
            </form>

            {/* Account Credentials Helper */}
            {referenceTarget && (
              <div className="pt-4 border-t border-[#EBF0ED] space-y-3 text-xs text-[#52665E]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-semibold text-[#11221B] truncate">
                      Akun Terpilih: {referenceTarget.entityNama}
                    </div>
                    <div className="font-mono text-[11px] truncate">
                      User:{' '}
                      <strong className="text-[#0F3D2E]">
                        {referenceTarget.username}
                      </strong>{' '}
                      · Pass:{' '}
                      <strong className="text-[#0F3D2E]">
                        {referenceTarget.password}
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillAccountPassword}
                    className="px-3 py-1.5 rounded-lg border border-[#CBD8D1] bg-[#F6F8F7] hover:bg-[#EEF3F0] text-xs font-semibold text-[#14533D] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Isi Otomatis
                  </button>
                </div>

                {roleAccounts.length > 1 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowAccountList((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#14533D] hover:underline cursor-pointer"
                    >
                      <span>
                        Lihat semua username &amp; sandi ({roleAccounts.length})
                      </span>
                      {showAccountList ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {showAccountList && (
                      <div className="mt-2 max-h-44 overflow-y-auto rounded-lg border border-[#DCE5E0] bg-[#F6F8F7] divide-y divide-[#EBF0ED]">
                        {roleAccounts.map((acc) => (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => {
                              setUsername(acc.username);
                              setPassword(acc.password);
                              setErrorMessage('');
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-[#EEF3F0] flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-[#11221B] truncate">
                                {acc.entityNama}
                              </div>
                              <div className="font-mono text-[11px] text-[#52665E] truncate">
                                {acc.username}
                              </div>
                            </div>
                            <span className="font-mono text-[11px] font-semibold text-[#0F3D2E] shrink-0">
                              {acc.password}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F7] flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#11221B] text-balance">
            Login
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ROLE_CARDS.map((role) => {
            const Icon = role.icon;
            return (
              <div
                key={role.id}
                className="flex flex-col justify-between bg-white border border-[#14533D]/25 rounded-xl p-6 shadow-sm hover:border-[#14533D]/50 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[#14533D] text-white">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-[#14533D]">
                      Login Terpisah
                    </span>
                  </div>

                  <h2 className="text-lg font-semibold text-[#11221B]">
                    {role.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => handleChooseRole(role.id)}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap bg-[#D97706] hover:bg-[#B45309] text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14533D]"
                >
                  <span>{role.buttonLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

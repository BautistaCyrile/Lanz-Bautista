import React, { useState } from 'react';
import { Shield, User as UserIcon, LogOut, Trophy, CheckSquare, History, Users, RefreshCw, ClipboardCheck, Menu, X, ChevronDown, Package, Database, Lock } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  currentUser: User | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  pendingAssessmentsCount: number;
  pendingSupplyRequestsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  onOpenAuth,
  onLogout,
  pendingAssessmentsCount,
  pendingSupplyRequestsCount
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Database Admin Password Modal state
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleNavClick = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    setLeftDrawerOpen(false);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ' educlean' || passwordInput.trim() === 'educlean') {
      setActiveTab('database_admin');
      setIsPasswordModalOpen(false);
      setLeftDrawerOpen(false);
      setPasswordInput('');
      setPasswordError(null);
    } else {
      setPasswordError('Incorrect password. Access denied.');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#6B0D28] border-b border-amber-400 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Burger Toggle & Brand */}
          <div className="flex items-center space-x-2.5">
            {currentUser && (
              <button
                id="btn-left-drawer-toggle"
                type="button"
                onClick={() => setLeftDrawerOpen(true)}
                className="p-2 bg-[#4C0519] hover:bg-[#800020] active:scale-95 text-amber-300 border border-amber-400/40 hover:border-amber-400 rounded-xl transition-all duration-200 flex items-center justify-center cursor-pointer shadow-sm"
                aria-label="Open navigation menu"
                title="Open navigation menu"
              >
                <Menu className="w-5 h-5 text-amber-300" />
              </button>
            )}

            {/* Logo & Brand */}
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-2 cursor-pointer" onClick={() => handleNavClick(currentUser?.role === 'admin' ? 'admin' : 'my_chores')}>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center shadow-sm text-white font-black text-base sm:text-lg border border-amber-200">
                  🏫
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-extrabold text-base sm:text-lg tracking-tight text-white">
                      Edu<span className="text-amber-300">Clean</span>
                    </span>
                    <span className="hidden xs:inline-block text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#4C0519] text-amber-300 border border-amber-400/40">
                      Campus
                    </span>
                  </div>
                  <p className="text-[10px] text-amber-100/80 hidden md:block font-medium">School Sanitation Operations</p>
                </div>
              </div>
            </div>
          </div>



          {/* User Profile / Auth Action & Mobile Toggle */}
          <div className="flex items-center space-x-2">
            {currentUser ? (
              <div className="flex items-center space-x-2">
                {currentUser.role === 'staff' && (
                  <div className="hidden sm:flex items-center bg-[#4C0519] border border-amber-400/40 rounded-lg px-2.5 py-1 space-x-2">
                    <div className="flex items-center space-x-1 text-[11px] text-amber-300 font-bold">
                      <span>✨</span>
                      <span>{currentUser.points} pts</span>
                    </div>
                    <div className="h-3 w-px bg-amber-400/30" />
                    <div className="flex items-center space-x-1 text-[11px] text-amber-200 font-bold">
                      <span>🔥</span>
                      <span>{currentUser.streak}d</span>
                    </div>
                  </div>
                )}

                {/* User Profile Dropdown Button */}
                <div className="relative">
                  <button
                    id="btn-user-profile-menu"
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center space-x-2 bg-[#4C0519] hover:bg-[#5B061E] active:bg-[#3D0313] border border-amber-400/40 hover:border-amber-400 px-2.5 py-1.5 rounded-xl shadow-sm transition-all text-left cursor-pointer"
                  >
                    <div className={`w-6 h-6 rounded-md ${currentUser.avatarColor || 'bg-amber-600'} text-white flex items-center justify-center text-[11px] font-bold shadow-sm shrink-0`}>
                      {currentUser.role === 'admin' ? <Shield className="w-3 h-3" /> : currentUser.name.charAt(0)}
                    </div>
                    <div className="text-left hidden sm:block">
                      <div className="flex items-center space-x-1.5">
                        <p className="text-xs font-bold text-white leading-tight">{currentUser.name}</p>
                        {currentUser.role === 'admin' && (
                          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-blue-600 text-white uppercase border border-blue-400 shadow-sm">
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="text-[9px] text-amber-300 font-mono font-semibold">
                        {currentUser.role === 'admin' ? 'DIRECTOR' : `@${currentUser.username}`}
                      </p>
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-amber-300 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <>
                      {/* Invisible backdrop to dismiss dropdown on click outside */}
                      <div className="fixed inset-0 z-40" onClick={() => setUserDropdownOpen(false)} />

                      <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-2xl border border-stone-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                        <div className="px-4 py-3 border-b border-stone-100 bg-stone-50/80">
                          <div className="flex items-center space-x-2.5">
                            <div className={`w-8 h-8 rounded-xl ${currentUser.avatarColor || 'bg-[#6B0D28]'} text-white flex items-center justify-center text-xs font-bold shadow-sm shrink-0`}>
                              {currentUser.role === 'admin' ? <Shield className="w-4 h-4" /> : currentUser.name.charAt(0)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center space-x-1.5">
                                <p className="text-xs font-extrabold text-stone-900 truncate">{currentUser.name}</p>
                                {currentUser.role === 'admin' && (
                                  <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-blue-600 text-white uppercase border border-blue-400">
                                    Admin
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-stone-500 font-mono font-bold">
                                {currentUser.role === 'admin' ? 'Facilities Director' : `@${currentUser.username}`}
                              </p>
                            </div>
                          </div>

                          {currentUser.role === 'staff' && (
                            <div className="mt-2.5 pt-2 border-t border-stone-200/60 flex items-center justify-between text-xs font-bold">
                              <span className="flex items-center space-x-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                                <span>✨</span>
                                <span>{currentUser.points} pts</span>
                              </span>
                              <span className="flex items-center space-x-1 text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200/60">
                                <span>🔥</span>
                                <span>{currentUser.streak}d streak</span>
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="p-1.5">
                          <button
                            id="btn-dropdown-logout"
                            type="button"
                            onClick={() => {
                              setUserDropdownOpen(false);
                              onLogout();
                            }}
                            className="w-full text-left px-3.5 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center space-x-2.5 group cursor-pointer"
                          >
                            <div className="w-7 h-7 rounded-lg bg-rose-100 group-hover:bg-rose-200 text-rose-600 flex items-center justify-center transition-colors">
                              <LogOut className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-rose-700">Log Out</p>
                              <p className="text-[10px] text-rose-500/80 font-normal">End current session</p>
                            </div>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <button
                id="btn-login-header"
                onClick={onOpenAuth}
                className="flex items-center space-x-1.5 bg-amber-400 hover:bg-amber-300 text-[#4C0519] text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm transition-all"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Sign In / Register</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Left Fluid Drawer Menu & Backdrop */}
      {currentUser && (
        <>
          {/* Backdrop Overlay */}
          <div
            className={`fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm transition-opacity duration-300 ${
              leftDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
            onClick={() => setLeftDrawerOpen(false)}
          />

          {/* Left Sliding Drawer Panel */}
          <aside
            id="fluid-left-sidebar-drawer"
            className={`fixed top-0 left-0 bottom-0 z-50 w-72 sm:w-80 bg-[#4C0519] text-white shadow-2xl border-r border-amber-400/40 flex flex-col transform transition-transform duration-300 ease-in-out ${
              leftDrawerOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            {/* Drawer Header */}
            <div className="p-4 border-b border-amber-400/30 flex items-center justify-between bg-[#3D0313]">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center shadow-sm text-white font-black text-base border border-amber-200">
                  🏫
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <h2 className="font-extrabold text-base text-white leading-tight">
                      Edu<span className="text-amber-300">Clean</span>
                    </h2>
                    {currentUser?.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsPasswordModalOpen(true);
                          setPasswordInput('');
                          setPasswordError(null);
                        }}
                        className={`p-1 rounded-md transition-all duration-200 cursor-pointer ${
                          activeTab === 'database_admin'
                            ? 'text-amber-300 bg-[#4C0519] border border-amber-400/40 shadow-sm'
                            : 'text-amber-200/30 hover:text-amber-300 hover:bg-[#4C0519]/40'
                        }`}
                        title="Database Admin"
                        aria-label="Database Admin"
                      >
                        <Database className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-amber-300/90 font-mono">Sanitation Operations</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLeftDrawerOpen(false)}
                className="w-8 h-8 rounded-xl bg-[#6B0D28] hover:bg-[#800020] text-amber-300 flex items-center justify-center transition-colors border border-amber-400/30 cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* User Quick Info */}
            <div className="p-4 bg-[#6B0D28]/60 border-b border-amber-400/20">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-2xl ${currentUser.avatarColor || 'bg-amber-600'} text-white flex items-center justify-center font-bold text-sm shadow-md shrink-0 border border-amber-300/40`}>
                  {currentUser.role === 'admin' ? <Shield className="w-5 h-5 text-white" /> : currentUser.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-1.5">
                    <p className="text-xs font-black text-white truncate">{currentUser.name}</p>
                    {currentUser.role === 'admin' && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-blue-600 text-white uppercase border border-blue-400 shadow-sm">
                        Admin
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-amber-300 font-mono font-bold">
                    {currentUser.role === 'admin' ? 'Facilities Director' : `@${currentUser.username}`}
                  </p>
                </div>
              </div>

              {currentUser.role === 'staff' && (
                <div className="mt-3 pt-2.5 border-t border-amber-400/20 flex items-center justify-between text-xs font-extrabold">
                  <span className="flex items-center space-x-1.5 bg-[#4C0519] text-amber-300 px-2.5 py-1 rounded-lg border border-amber-400/30">
                    <span>✨</span>
                    <span>{currentUser.points} Points</span>
                  </span>
                  <span className="flex items-center space-x-1.5 bg-[#4C0519] text-amber-200 px-2.5 py-1 rounded-lg border border-amber-400/30">
                    <span>🔥</span>
                    <span>{currentUser.streak}d Streak</span>
                  </span>
                </div>
              )}
            </div>

            {/* Navigation Options List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              <p className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-amber-300/80 font-bold">
                Navigation &amp; Operations
              </p>

              {currentUser.role === 'admin' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleNavClick('admin')}
                    className={`w-full px-3.5 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                      activeTab === 'admin'
                        ? 'bg-amber-400 text-[#4C0519] shadow-md'
                        : 'text-amber-100 hover:bg-[#6B0D28]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Shield className="w-4 h-4 text-amber-300" />
                      <span>Admin Hub</span>
                    </div>
                    {pendingAssessmentsCount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-black bg-rose-600 text-white rounded-full">
                        {pendingAssessmentsCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick('staff_monitor')}
                    className={`w-full px-3.5 py-3 rounded-xl text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                      activeTab === 'staff_monitor'
                        ? 'bg-amber-400 text-[#4C0519] shadow-md'
                        : 'text-amber-100 hover:bg-[#6B0D28]'
                    }`}
                  >
                    <Users className="w-4 h-4 text-amber-300" />
                    <span>Custodial Crew Activity</span>
                  </button>
                </>
              )}

              {/* Core Links Requested: Assigned Tasks, Inspections, Leaderboards, Audit Log */}
              {currentUser?.role === 'staff' && (
                <>
                  <button
                    id="drawer-nav-assigned-tasks"
                    type="button"
                    onClick={() => handleNavClick('my_chores')}
                    className={`w-full px-3.5 py-3 rounded-xl text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                      activeTab === 'my_chores'
                        ? 'bg-amber-400 text-[#4C0519] shadow-md'
                        : 'text-amber-100 hover:bg-[#6B0D28]'
                    }`}
                  >
                    <CheckSquare className="w-4 h-4 text-amber-300" />
                    <span>Assigned Tasks</span>
                  </button>

                  <button
                    id="drawer-nav-inspections"
                    type="button"
                    onClick={() => handleNavClick('assessments')}
                    className={`w-full px-3.5 py-3 rounded-xl text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                      activeTab === 'assessments'
                        ? 'bg-amber-400 text-[#4C0519] shadow-md'
                        : 'text-amber-100 hover:bg-[#6B0D28]'
                    }`}
                  >
                    <ClipboardCheck className="w-4 h-4 text-amber-300" />
                    <span>Inspections</span>
                  </button>
                </>
              )}

              <button
                id="drawer-nav-leaderboard"
                type="button"
                onClick={() => handleNavClick('leaderboard')}
                className={`w-full px-3.5 py-3 rounded-xl text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                  activeTab === 'leaderboard'
                    ? 'bg-amber-400 text-[#4C0519] shadow-md'
                    : 'text-amber-100 hover:bg-[#6B0D28]'
                }`}
              >
                <Trophy className="w-4 h-4 text-amber-300" />
                <span>Leaderboards</span>
              </button>

              <button
                id="drawer-nav-supplies"
                type="button"
                onClick={() => handleNavClick('supplies')}
                className={`w-full px-3.5 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                  activeTab === 'supplies'
                    ? 'bg-amber-400 text-[#4C0519] shadow-md'
                    : 'text-amber-100 hover:bg-[#6B0D28]'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Package className="w-4 h-4 text-amber-300" />
                  <span>Supply Management</span>
                </div>
                {(pendingSupplyRequestsCount || 0) > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-black bg-amber-500 text-[#4C0519] rounded-full">
                    {pendingSupplyRequestsCount}
                  </span>
                )}
              </button>

              <button
                id="drawer-nav-audit-log"
                type="button"
                onClick={() => handleNavClick('history')}
                className={`w-full px-3.5 py-3 rounded-xl text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                  activeTab === 'history'
                    ? 'bg-amber-400 text-[#4C0519] shadow-md'
                    : 'text-amber-100 hover:bg-[#6B0D28]'
                }`}
              >
                <History className="w-4 h-4 text-amber-300" />
                <span>Audit Log</span>
              </button>
            </div>

            {/* Drawer Footer */}
            <div className="p-3 border-t border-amber-400/20 bg-[#3D0313]">
              <button
                id="drawer-nav-logout"
                type="button"
                onClick={() => {
                  setLeftDrawerOpen(false);
                  onLogout();
                }}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-300 hover:text-white bg-rose-950/50 hover:bg-rose-900 border border-rose-500/30 transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-rose-400" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Database Admin Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-stone-200 animate-in zoom-in-95 text-stone-900">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-3 text-[#6B0D28]">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-[#6B0D28]" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-stone-900">Database Access</h3>
                  <p className="text-[11px] text-stone-500">Security password required</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Admin Security Password
                </label>
                <input
                  type="password"
                  autoFocus
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (passwordError) setPasswordError(null);
                  }}
                  placeholder="Enter password..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#6B0D28] text-xs font-semibold text-stone-900 placeholder:text-stone-400"
                />
                {passwordError && (
                  <p className="mt-1.5 text-[11px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                    {passwordError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6B0D28] hover:bg-[#800020] text-amber-300 font-bold text-xs shadow-md border border-amber-400/40 transition-colors cursor-pointer"
                >
                  Unlock Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};

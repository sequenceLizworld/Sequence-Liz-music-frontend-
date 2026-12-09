import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Music,
  Search,
  BarChart3,
  Heart,
  Video,
  Tv,
  Users,
  MessageSquare,
  Trophy,
  Sliders,
  Film,
  Sparkles,
  User,
  Upload,
  LayoutDashboard,
  Wallet,
  Settings,
  FileText,
  HelpCircle,
  RotateCcw,
  LogOut,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../store/authStore';
import { env } from '../../config/env';
import { PersistentPlayer } from './PersistentPlayer';

export const MAIN_NAV_ITEMS = [
  { to: '/', label: 'Artist Music', icon: Music, phase: 'Phase 1' },
  { to: '/discover', label: 'Discover & Search', icon: Search, phase: 'Phase 2' },
  { to: '/charts', label: 'Music Charts', icon: BarChart3, phase: 'Phase 2' },
  { to: '/favourites', label: 'Favourite Songs', icon: Heart, phase: 'Phase 2' },
  { to: '/videos', label: 'Artist Videos', icon: Video, phase: 'Phase 2' },
  { to: '/shows', label: 'Watch Shows / YouTube', icon: Tv, phase: 'Phase 2' },
  { to: '/family', label: 'SEQUENCE FAMILY', icon: Users, phase: 'Phase 3' },
  { to: '/chats', label: 'Private Chats', icon: MessageSquare, phase: 'Phase 3' },
  { to: '/family-charts', label: 'Family Charts', icon: Trophy, phase: 'Phase 3' },
  { to: '/studio', label: 'Sequence Liz Studio', icon: Sliders, phase: 'Phase 4' },
  { to: '/picture-to-video', label: 'Sequence Liz Picture to Video', icon: Film, phase: 'Phase 4' },
  { to: '/purchased-ai', label: 'Purchased AI Creations', icon: Sparkles, phase: 'Phase 4' },
  { to: '/profile', label: 'Profile', icon: User, phase: 'Phase 1' },
  { to: '/upload', label: 'Upload Music / Video', icon: Upload, phase: 'Phase 2' },
  { to: '/artist-dashboard', label: 'Artist Dashboard', icon: LayoutDashboard, phase: 'Phase 2' },
  { to: '/earn', label: 'Earnings & Withdrawals', icon: Wallet, phase: 'Phase 5' },
  { to: '/settings', label: 'Settings', icon: Settings, phase: 'Phase 1' },
  { to: '/terms', label: 'Terms and Conditions', icon: FileText, phase: 'Phase 1' },
  { to: '/help', label: 'Help', icon: HelpCircle, phase: 'Phase 1' },
] as const;

export const AppShell: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleRestart = () => {
    setDrawerOpen(false);
    navigate('/');
    window.location.reload();
  };

  const handleLogout = async () => {
    setDrawerOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 rounded-xl border border-zinc-800 text-zinc-200 hover:bg-zinc-900 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <span className="font-bold tracking-tight text-amber-400">{env.appName}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300">
            {user?.displayName} ({user?.role})
          </span>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-zinc-800 bg-zinc-950 p-3 space-y-1 overflow-y-auto">
          {MAIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}

          {user?.role === 'SUPER_ADMIN' && (
            <NavLink
              to="/super-admin"
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  isActive
                    ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                    : 'text-sky-400 hover:bg-zinc-900'
                }`
              }
            >
              <Shield className="h-4 w-4 shrink-0" />
              <span>Super Admin Command Centre</span>
            </NavLink>
          )}

          <div className="pt-2 mt-2 border-t border-zinc-800 space-y-1">
            <button
              type="button"
              onClick={handleRestart}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restart</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Log Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/70"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-zinc-950 border-r border-zinc-800 p-4 flex flex-col overflow-y-auto z-10">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800">
                <span className="font-bold text-amber-400">{env.appName}</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 text-zinc-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="space-y-1 flex-1">
                {MAIN_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                          isActive
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            : 'text-zinc-300 hover:bg-zinc-900'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}

                {user?.role === 'SUPER_ADMIN' && (
                  <NavLink
                    to="/super-admin"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-sky-400 hover:bg-zinc-900"
                  >
                    <Shield className="h-4 w-4 shrink-0" />
                    <span>Super Admin Command Centre</span>
                  </NavLink>
                )}

                <div className="pt-2 mt-2 border-t border-zinc-800 space-y-1">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-zinc-300 hover:bg-zinc-900"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Restart</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              </nav>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 pb-28 max-w-6xl mx-auto w-full">
          <Outlet />
        </main>
      </div>

      <PersistentPlayer />
    </div>
  );
};

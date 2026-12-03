import {
  ChevronDown,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { logoutAdminApi } from '../../services/api';
import { useAdminAuth } from './ProtectedAdminRoute';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Articles', to: '/admin/dashboard/articles', icon: FileText },
  { label: 'Categories', to: '/admin/dashboard/categories', icon: FolderOpen },
  { label: 'Messages', to: '/admin/dashboard/messages', icon: Mail },
  { label: 'Newsletter', to: '/admin/dashboard/newsletters', icon: Users },
  { label: 'Admin Profile', to: '/admin/dashboard/profile', icon: User },
];

export default function AdminLayout() {
  const { admin, setAdmin } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const currentNav =
    ADMIN_NAV.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to))) ||
    ADMIN_NAV[0];

  const handleLogout = async () => {
    await logoutAdminApi();
    setAdmin(null);
    setProfileMenuOpen(false);
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FFF9F5] text-[#292329] flex flex-col">
      {/* Independent Admin Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#A66B83]/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((p) => !p)}
              aria-label="Toggle admin sidebar"
              className="lg:hidden p-2 rounded-xl hover:bg-[#F8EDEF] text-[#292329] cursor-pointer"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/admin/dashboard" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8EDEF] text-[#A66B83] border border-[#A66B83]/20">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="leading-none">
                <span className="font-editorial text-xl font-semibold text-[#292329]">
                  Glow<span className="text-[#A66B83]">Nest</span>
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B5E68] mt-0.5">
                  Admin Studio &middot; {currentNav.label}
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex text-xs font-medium text-[#6B5E68] hover:text-[#A66B83] transition-colors"
            >
              View Public Site &rarr;
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((p) => !p)}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFF9F5] border border-[#A66B83]/20 pl-1.5 pr-3 py-1 text-xs font-medium text-[#292329] hover:bg-[#F8EDEF]/60 cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#A66B83] text-white font-semibold">
                  {admin?.name?.charAt(0).toUpperCase() || 'A'}
                </span>
                <span className="hidden sm:inline font-semibold">{admin?.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#6B5E68]" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white border border-[#A66B83]/15 shadow-lg py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#F8EDEF]">
                    <p className="text-xs font-semibold text-[#292329] truncate">{admin?.name}</p>
                    <p className="text-[11px] text-[#6B5E68] truncate">{admin?.email}</p>
                  </div>
                  <Link
                    to="/admin/dashboard/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block px-4 py-2 text-xs text-[#292329] hover:bg-[#F8EDEF]/60"
                  >
                    Admin Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar + Main Content */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <aside className={`lg:col-span-3 ${sidebarOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="rounded-3xl bg-white border border-[#A66B83]/15 p-4 sticky top-24 shadow-xs">
              <nav className="space-y-1" aria-label="Admin sidebar navigation">
                {ADMIN_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#F8EDEF] text-[#A66B83]'
                            : 'text-[#292329] hover:bg-[#FFF9F5]'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}

                <div className="pt-2 mt-2 border-t border-[#F8EDEF]">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Logout</span>
                  </button>
                </div>
              </nav>
            </div>
          </aside>

          <main className="lg:col-span-9 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  MessageSquareText,
  Users,
  BarChart3,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import EstateXLogo from '../../assets/EstateXLogo';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', end: true, icon: LayoutDashboard },
  { label: 'Properties', to: '/admin/properties', end: false, icon: Building2 },
  { label: 'Enquiries', to: '/admin/enquiries', end: false, icon: MessageSquareText },
  { label: 'Agents', to: '/admin/agents', end: false, icon: Users },
  { label: 'Analytics', to: '/admin/analytics', end: false, icon: BarChart3 },
];

const ROUTE_TITLES = {
  '/admin': 'Dashboard Overview',
  '/admin/properties': 'Property Inventory',
  '/admin/enquiries': 'Enquiries & Leads',
  '/admin/agents': 'Advisors & Assignments',
  '/admin/analytics': 'Performance Analytics',
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const currentTitle = ROUTE_TITLES[location.pathname] || 'Console';

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#DFE3E8]">
      {/* Compact Brand Header */}
      <div className="h-12 px-4 border-b border-[#DFE3E8] flex items-center justify-between shrink-0">
        <Link to="/admin" className="flex items-center">
          <EstateXLogo className="scale-90 origin-left" />
        </Link>
        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5E6670] bg-[#F4F5F7] border border-[#DFE3E8] px-1.5 py-0.5 rounded-[3px]">
          Console
        </span>
      </div>

      {/* Navigation */}
      <div className="px-3 pt-4 pb-2">
        <p className="px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7A828C] mb-1.5">
          Management
        </p>
        <nav className="space-y-0.5" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-2.5 py-2 text-[13px] rounded-[4px] transition-colors ${
                    isActive
                      ? 'bg-[#2D537E]/10 text-[#2D537E] font-semibold'
                      : 'text-[#3C424A] font-medium hover:bg-[#F4F5F7] hover:text-[#14171A]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="flex-1" />

      {/* Bottom Workspace Controls */}
      <div className="p-3 border-t border-[#DFE3E8] space-y-2 bg-[#FAFAFB]">
        <Link
          to="/"
          className="flex items-center justify-between px-2.5 py-1.5 text-[12.5px] font-medium text-[#3C424A] bg-white border border-[#DFE3E8] hover:border-[#B8C0CC] rounded-[4px] transition-colors"
        >
          <span>Public Website</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#7A828C]" />
        </Link>

        <div className="px-2.5 py-1.5">
          <p className="text-[12px] font-semibold text-[#14171A] truncate">
            {admin?.name || 'Administrator'}
          </p>
          <p className="text-[11px] text-[#7A828C] truncate">{admin?.email}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[12.5px] font-medium text-[#525860] hover:text-[#B91C1C] hover:bg-red-50/70 rounded-[4px] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-shell min-h-screen bg-[#F7F8FA] text-[#14171A] flex">
      {/* Compact Fixed Desktop Sidebar (220px) */}
      <aside className="hidden lg:block w-[220px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#14171A]/35"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[230px] h-full bg-white">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-3 right-3 p-1 text-[#525860] hover:text-[#14171A]"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Top Utility Header */}
        <header className="sticky top-0 z-30 h-12 bg-white border-b border-[#DFE3E8] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-1.5 -ml-1.5 text-[#3C424A] hover:text-[#14171A]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-[12.5px] text-[#7A828C] truncate">
              <span className="hidden sm:inline">EstateX</span>
              <span className="hidden sm:inline">/</span>
              <span className="font-semibold text-[#14171A] truncate">{currentTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-[12px] text-[#5E6670] shrink-0">
            <span className="hidden md:inline">Chennai Brokerage Operations</span>
            <Link
              to="/admin/properties?new=1"
              className="bg-[#2D537E] hover:bg-[#213E60] text-white text-[12px] font-medium px-3 py-1.5 rounded-[4px] transition-colors"
            >
              + Add Property
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

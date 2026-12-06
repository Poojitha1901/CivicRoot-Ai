import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, FileEdit, MapPinned, ClipboardList, BrainCircuit, Users2,
  Building2, Settings, HelpCircle, LogOut, ClipboardCheck,
} from 'lucide-react';
import { useAuth, Role } from '../../hooks/useAuth';

interface SidebarProps {
  role?: Role;
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem { label: string; path: string; icon: any }

function getNav(role?: Role): NavItem[] {
  if (role === 'admin') return [
    { label: 'Dashboard', path: '/admin/dashboard', icon: Home },
    { label: 'Report an Issue', path: '/report/new', icon: FileEdit },
    { label: 'Live City Map', path: '/map', icon: MapPinned },
    { label: 'All Complaints', path: '/admin/complaints', icon: ClipboardList },
    { label: 'AI Analytics', path: '/admin/analytics', icon: BrainCircuit },
    { label: 'Community', path: '/community', icon: Users2 },
    { label: 'Departments', path: '/admin/departments', icon: Building2 },
    { label: 'Verification', path: '/admin/verification', icon: ClipboardCheck },
    { label: 'Settings', path: '/settings', icon: Settings },
    { label: 'Help & Support', path: '/help', icon: HelpCircle },
  ];
  if (role === 'officer') return [
    { label: 'Dashboard', path: '/officer/dashboard', icon: Home },
    { label: 'Live City Map', path: '/map', icon: MapPinned },
    { label: 'All Complaints', path: '/feed', icon: ClipboardList },
    { label: 'Resolution Evidence', path: '/officer/resolution', icon: ClipboardCheck },
    { label: 'Settings', path: '/settings', icon: Settings },
    { label: 'Help & Support', path: '/help', icon: HelpCircle },
  ];
  return [
    { label: 'Dashboard', path: '/citizen/dashboard', icon: Home },
    { label: 'Report an Issue', path: '/report/new', icon: FileEdit },
    { label: 'Live City Map', path: '/map', icon: MapPinned },
    { label: 'My Reports', path: '/reports', icon: ClipboardList },
    { label: 'AI Analytics', path: '/admin/analytics', icon: BrainCircuit },
    { label: 'Community', path: '/community', icon: Users2 },
    { label: 'Departments', path: '/admin/departments', icon: Building2 },
    { label: 'Settings', path: '/settings', icon: Settings },
    { label: 'Help & Support', path: '/help', icon: HelpCircle },
  ];
}

export default function Sidebar({ role, mobileOpen, onCloseMobile }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const navItems = getNav(role);

  const handleLogout = () => { onCloseMobile(); logout(); navigate('/login'); };

  const content = (
    <div className="h-full flex flex-col bg-[#2D5A3D] text-white w-[220px]">
      {/* Brand */}
      <div className="px-5 pt-6 pb-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0">
          <span className="text-lg">🌿</span>
        </div>
        <div className="min-w-0">
          <p className="text-[15px] font-bold leading-tight">CivicRoot AI</p>
          <p className="text-[10px] text-white/50 mt-0.5">Smart City. Stronger Together.</p>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all
                ${active
                  ? 'bg-white text-[#2D5A3D] shadow-sm'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom user section */}
      <div className="px-3 pb-4 pt-3 mt-auto border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-9 h-9 rounded-full bg-white/20 text-white flex items-center justify-center text-sm font-bold uppercase shrink-0">
            {user?.name?.[0] || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate leading-tight">{user?.name || 'User'}</p>
            <p className="text-[11px] text-white/50 capitalize">{user?.role || 'citizen'}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-[13px] font-medium text-white/60 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut className="w-[18px] h-[18px]" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block shrink-0 h-screen sticky top-0">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={onCloseMobile} />
          <div className="absolute left-0 top-0 bottom-0">{content}</div>
        </div>
      )}
    </>
  );
}

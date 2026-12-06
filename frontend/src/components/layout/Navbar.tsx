import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, LogOut, ChevronDown, LogIn, Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useState } from 'react';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const getNavItems = () => {
    if (user?.role === 'admin') return [
      { label: 'Overview', path: '/admin' },
      { label: 'Complaints', path: '/admin/complaints' },
      { label: 'City Map', path: '/map' },
    ];
    if (user?.role === 'officer') return [
      { label: 'Dashboard', path: '/officer' },
      { label: 'Map', path: '/map' },
    ];
    return [
      { label: 'Feed', path: '/feed' },
      { label: 'Map', path: '/map' },
      { label: 'Community', path: '/community' },
      { label: 'My Reports', path: '/reports' },
    ];
  };

  const navItems = getNavItems();

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const isActive = (path: string) =>
    location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  return (
    <nav className="h-13 bg-white border-b border-border flex items-center justify-between px-6 sticky top-0 z-50" style={{ height: '52px' }}>
      {/* Brand */}
      <div className="flex items-center gap-7">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
            <Leaf className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold text-text-primary tracking-tight">CivicRoot AI</span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-0.5">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors
                ${isActive(item.path)
                  ? 'text-primary bg-primary-pale'
                  : 'text-text-secondary hover:text-text-primary hover:bg-gray-50'
                }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2.5">
        {user ? (
          <>
            <Link
              to="/report/new"
              className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-white text-[13px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Report
            </Link>

            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-1.5"
              >
                <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center uppercase">
                  {user.name?.[0] || 'U'}
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-text-muted transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                  <div className="absolute top-full right-0 mt-2 w-52 bg-white border border-border rounded-xl shadow-lg shadow-black/5 z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-sm font-semibold text-text-primary truncate">{user.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded
                          ${user.role === 'admin' ? 'bg-orange-100 text-orange-600' : user.role === 'officer' ? 'bg-blue-50 text-blue-600' : 'bg-primary-pale text-primary'}`}>
                          {user.role}
                        </span>
                        {user.department && <span className="text-[11px] text-text-muted truncate">{user.department}</span>}
                      </div>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-[13px] text-critical hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-white text-[13px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign in
          </Link>
        )}
      </div>
    </nav>
  );
}

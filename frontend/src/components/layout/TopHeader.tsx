import { useState } from 'react';
import { Menu, Search, Bell, MapPin, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface TopHeaderProps {
  onOpenMobileSidebar: () => void;
}

export default function TopHeader({ onOpenMobileSidebar }: TopHeaderProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/feed?q=${encodeURIComponent(query.trim())}` : '/feed');
  };

  return (
    <header className="h-[60px] bg-white border-b border-[#E8E8E8] flex items-center justify-between px-5 md:px-8 sticky top-0 z-40">
      {/* Left: mobile menu + location */}
      <div className="flex items-center gap-4 min-w-0">
        <button onClick={onOpenMobileSidebar} className="md:hidden w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center text-text-secondary">
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2 bg-gray-50 border border-[#E8E8E8] rounded-full px-4 py-2 cursor-pointer hover:border-primary transition-colors">
          <MapPin className="w-4 h-4 text-[#2D5A3D]" />
          <span className="text-sm font-semibold text-text-primary">Bengaluru</span>
          <ChevronDown className="w-4 h-4 text-text-muted" />
        </div>
      </div>

      {/* Center: search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-6">
        <div className="relative">
          <Search className="w-5 h-5 text-text-muted absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for issues..."
            className="w-full h-11 pl-12 pr-4 rounded-full border border-[#E8E8E8] bg-gray-50 text-sm focus:outline-none focus:border-primary focus:bg-white transition-colors"
          />
        </div>
      </form>

      {/* Right: notif + avatar */}
      <div className="flex items-center gap-4">
        <button className="relative w-10 h-10 rounded-full border border-[#E8E8E8] bg-white hover:bg-gray-50 flex items-center justify-center transition-colors">
          <Bell className="w-5 h-5 text-text-secondary" />
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#2D5A3D] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">2</span>
        </button>
        <div className="w-10 h-10 rounded-full bg-[#2D5A3D] text-white flex items-center justify-center text-sm font-bold uppercase cursor-pointer border-2 border-[#2D5A3D]/20">
          {user?.name?.[0] || 'U'}
        </div>
      </div>
    </header>
  );
}

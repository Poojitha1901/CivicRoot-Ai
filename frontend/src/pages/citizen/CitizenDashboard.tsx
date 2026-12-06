import { Link } from 'react-router-dom';
import {
  ArrowRight, FileText, Clock, CheckCircle2, AlertTriangle,
  MapPin, BarChart3, Users2, ChevronRight,
} from 'lucide-react';
import { getAllComplaints, getStats } from '../../services/complaints';
import { useAuth } from '../../hooks/useAuth';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [22, 36],
  iconAnchor: [11, 36],
});

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const h = Math.floor(ms / 3600000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

const STATUS_BADGE: Record<string, string> = {
  Submitted: 'bg-orange-100 text-orange-700',
  'Under Review': 'bg-orange-100 text-orange-700',
  Assigned: 'bg-blue-100 text-blue-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Resolved: 'bg-green-100 text-green-700',
  Verified: 'bg-green-100 text-green-700',
  'Awaiting Verification': 'bg-yellow-100 text-yellow-700',
};

export default function CitizenDashboard() {
  const { user } = useAuth();
  const complaints = getAllComplaints();
  const stats = getStats();
  const recent = complaints.slice(0, 3);
  const topCategory = Object.entries(
    complaints.reduce((a, c) => { a[c.uiCategory] = (a[c.uiCategory] || 0) + 1; return a; }, {} as Record<string, number>)
  ).sort(([, a], [, b]) => b - a)[0];
  const communityCount = new Set(complaints.map(c => c.reportedBy)).size;

  return (
    <div className="bg-[#F5F6F8] min-h-[calc(100vh-60px)]">
      <div className="px-5 md:px-8 py-6 space-y-6 max-w-[1400px] mx-auto">

        {/* ── Hero Banner ─────────────────────────────────────────────── */}
        <div className="relative rounded-2xl overflow-hidden h-[200px] md:h-[220px]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#1B3D2B] via-[#2A5A3B] to-[#3B7A4E]" />
          {/* Decorative city silhouette overlay */}
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 1200 300\'%3E%3Cpath d=\'M0 300 L0 180 L40 180 L40 140 L60 140 L60 120 L80 100 L100 120 L120 120 L120 80 L140 80 L140 60 L160 40 L180 60 L200 60 L200 100 L240 100 L240 140 L260 140 L260 160 L300 160 L300 120 L320 120 L340 90 L360 90 L380 120 L400 120 L400 160 L440 160 L440 130 L480 100 L520 130 L560 130 L560 170 L600 170 L600 140 L640 110 L680 110 L700 80 L720 110 L760 110 L760 150 L800 150 L800 180 L850 180 L850 160 L900 140 L950 160 L1000 160 L1000 180 L1050 180 L1050 200 L1100 200 L1100 180 L1150 180 L1200 180 L1200 300 Z\' fill=\'white\'/%3E%3C/svg%3E")', backgroundRepeat: 'repeat-x', backgroundPosition: 'bottom', backgroundSize: 'auto 100%' }} />
          <div className="relative z-10 h-full flex flex-col justify-center px-8 md:px-10">
            <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight">
              Welcome back, {user?.name?.split(' ')[0] || 'Citizen'}!
            </h1>
            <p className="text-white/80 text-sm md:text-base mt-2 max-w-md">
              Together, let's build a cleaner, safer and better Bengaluru.
            </p>
            <div className="flex flex-wrap gap-3 mt-5">
              <Link
                to="/report/new"
                className="inline-flex items-center gap-2 bg-white text-[#2D5A3D] text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-green-50 transition-colors shadow-sm"
              >
                <FileText className="w-4 h-4" />
                Report an Issue
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/map"
                className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/30 text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-white/25 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                Explore Map
              </Link>
            </div>
          </div>
          {/* Tagline on right */}
          <div className="absolute right-8 bottom-6 hidden lg:block text-right">
            <p className="text-2xl font-bold text-white/90 italic leading-tight">
              Stronger City.<br />Together.
            </p>
          </div>
        </div>

        {/* ── Metric Cards ────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Complaints', value: stats.total, icon: FileText, iconBg: 'bg-blue-50', iconColor: 'text-blue-600' },
            { label: 'In Progress', value: stats.inProgress, icon: Clock, iconBg: 'bg-orange-50', iconColor: 'text-orange-500' },
            { label: 'Resolved', value: stats.resolved, icon: CheckCircle2, iconBg: 'bg-green-50', iconColor: 'text-green-600' },
            { label: 'High Priority', value: stats.critical, icon: AlertTriangle, iconBg: 'bg-red-50', iconColor: 'text-red-500' },
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-2xl border border-[#E8E8E8] px-5 py-5 flex items-center gap-4 hover:shadow-sm transition-shadow cursor-pointer">
              <div className={`w-12 h-12 rounded-full ${item.iconBg} flex items-center justify-center shrink-0`}>
                <item.icon className={`w-5 h-5 ${item.iconColor}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-3xl font-bold text-text-primary leading-none">{item.value}</p>
                <p className="text-xs text-text-secondary mt-1">{item.label}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-text-muted shrink-0" />
            </div>
          ))}
        </div>

        {/* ── City Overview + Recent Complaints ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-5">

          {/* City Overview */}
          <div className="bg-white rounded-2xl border border-[#E8E8E8] overflow-hidden">
            <div className="px-6 py-4 flex items-center justify-between border-b border-[#E8E8E8]">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#2D5A3D]" />
                <h2 className="text-lg font-bold text-text-primary">City Overview</h2>
              </div>
              <Link to="/map" className="text-sm font-semibold text-[#2D5A3D] hover:underline flex items-center gap-1">
                View Full Map <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="h-[340px] relative">
              <MapContainer center={[12.9716, 77.5946]} zoom={12} className="w-full h-full" zoomControl={false}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {complaints.slice(0, 6).map((c) => (
                  <Marker key={c.id} position={[c.lat, c.lon]} icon={markerIcon} />
                ))}
              </MapContainer>
              {/* Legend */}
              <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center gap-4 text-[11px] font-medium text-text-secondary shadow-sm border border-white/50 z-[400]">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500" />Critical</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-400" />High</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />Medium</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-500" />Low</span>
              </div>
            </div>
          </div>

          {/* Recent Complaints */}
          <div className="bg-white rounded-2xl border border-[#E8E8E8] overflow-hidden flex flex-col">
            <div className="px-6 py-4 flex items-center justify-between border-b border-[#E8E8E8]">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#2D5A3D]" />
                <h2 className="text-lg font-bold text-text-primary">Recent Complaints</h2>
              </div>
              <Link to="/feed" className="text-sm font-semibold text-[#2D5A3D] hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex-1 divide-y divide-[#F0F0F0]">
              {recent.map((c) => (
                <Link key={c.id} to={`/issues/${c.id}`} className="flex items-start gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                  <img src={c.imageUrl} alt={c.title} className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E8E8E8]" />
                  <div className="flex-1 min-w-0 py-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-text-primary leading-snug">{c.title}</p>
                      <span className="text-[11px] text-text-muted shrink-0">{timeAgo(c.reportedAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="flex items-center gap-1 text-xs text-text-secondary">
                        <MapPin className="w-3 h-3 text-text-muted" />
                        {c.locality}, Bengaluru
                      </span>
                    </div>
                    <div className="mt-2">
                      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${STATUS_BADGE[c.status] || 'bg-gray-100 text-text-muted'}`}>
                        {c.status}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ── AI Insights + Community ─────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* AI Insights */}
          <div className="bg-white rounded-2xl border border-[#E8E8E8] px-6 py-5">
            <div className="flex items-center gap-2 mb-5">
              <BarChart3 className="w-5 h-5 text-[#2D5A3D]" />
              <h2 className="text-lg font-bold text-text-primary">AI Insights</h2>
            </div>
            <div className="flex items-center gap-6">
              {/* Circular accuracy indicator */}
              <div className="relative w-24 h-24 shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="42" stroke="#E8E8E8" strokeWidth="8" fill="none" />
                  <circle
                    cx="50" cy="50" r="42"
                    stroke="#2D5A3D"
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 42}`}
                    strokeDashoffset={`${2 * Math.PI * 42 * (1 - 0.92)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold text-[#2D5A3D]">92%</span>
                </div>
              </div>
              <div className="border-l border-[#E8E8E8] pl-6">
                <p className="text-sm font-bold text-text-primary">Prediction Accuracy</p>
                <p className="text-xs text-green-600 font-medium mt-0.5">↑ 2%</p>
                <div className="mt-4">
                  <p className="text-[11px] text-text-muted uppercase tracking-wider font-semibold">Top Issue Category</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                    <span className="text-base font-bold text-text-primary">{topCategory?.[0] || 'Roads & Infrastructure'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Community */}
          <div className="bg-white rounded-2xl border border-[#E8E8E8] px-6 py-5">
            <div className="flex items-center gap-2 mb-5">
              <Users2 className="w-5 h-5 text-[#2D5A3D]" />
              <h2 className="text-lg font-bold text-text-primary">Our Community</h2>
            </div>
            <div className="flex items-center gap-5">
              {/* Avatar stack */}
              <div className="flex -space-x-3">
                {['bg-blue-400', 'bg-orange-400', 'bg-green-500', 'bg-purple-500', 'bg-pink-400'].map((bg, i) => (
                  <div key={i} className={`w-10 h-10 rounded-full ${bg} border-2 border-white flex items-center justify-center text-white text-xs font-bold`}>
                    {String.fromCharCode(65 + i)}
                  </div>
                ))}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-text-primary">
                  <span className="font-bold">+{communityCount > 1 ? '1.2K' : communityCount}</span> citizens are part of CivicRoot community
                </p>
                <Link to="/community" className="inline-flex items-center gap-1.5 mt-3 bg-[#2D5A3D] text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#245032] transition-colors">
                  Join Community <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// Need this import for the Recent Complaints section
import { ClipboardList } from 'lucide-react';

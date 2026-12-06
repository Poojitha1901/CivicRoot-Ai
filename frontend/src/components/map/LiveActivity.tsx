import { AlertTriangle, Activity, CheckCircle, TrendingUp, Camera } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LiveActivityProps {
  openCount?: number;
  inProgressCount?: number;
  resolvedCount?: number;
  newCount?: number;
}

export default function LiveActivity({
  openCount = 0,
  inProgressCount = 0,
  resolvedCount = 0,
  newCount = 0,
}: LiveActivityProps) {
  return (
    <div className="bg-white border-l border-border h-[calc(100vh-3.5rem)] flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <h2 className="font-bold text-text-primary text-sm">Live Activity</h2>
        </div>
        <p className="text-[11px] text-text-secondary">Snapshot · current view</p>
      </div>

      <div className="p-4 flex-1">
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-white border border-border rounded-xl p-3">
            <div className="flex items-center gap-1.5 text-warning mb-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Open</span>
            </div>
            <div className="text-xl font-bold text-text-primary">{openCount}</div>
          </div>

          <div className="bg-white border border-border rounded-xl p-3">
            <div className="flex items-center gap-1.5 text-info mb-1">
              <Activity className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">In Progress</span>
            </div>
            <div className="text-xl font-bold text-text-primary">{inProgressCount}</div>
          </div>

          <div className="bg-white border border-border rounded-xl p-3">
            <div className="flex items-center gap-1.5 text-primary mb-1">
              <CheckCircle className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Resolved</span>
            </div>
            <div className="text-xl font-bold text-text-primary">{resolvedCount}</div>
          </div>

          <div className="bg-white border border-border rounded-xl p-3">
            <div className="flex items-center gap-1.5 text-critical mb-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Critical</span>
            </div>
            <div className="text-xl font-bold text-text-primary">{newCount}</div>
          </div>
        </div>

        {/* Marker legend */}
        <div className="border-t border-border pt-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-3">Map Legend</p>
          <div className="space-y-2">
            {[
              { color: '#EF4444', label: 'Critical' },
              { color: '#F97316', label: 'Open / High' },
              { color: '#2563EB', label: 'In Progress' },
              { color: '#4CAF50', label: 'Resolved' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ background: item.color }} />
                <span className="text-[11px] text-text-secondary">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 mt-auto border-t border-border">
        <Link
          to="/report/new"
          className="w-full bg-primary hover:bg-primary-hover text-white py-2.5 rounded-lg text-[13px] font-medium transition-colors flex items-center justify-center gap-2"
        >
          <Camera className="w-4 h-4" />
          Report an issue
        </Link>
      </div>
    </div>
  );
}

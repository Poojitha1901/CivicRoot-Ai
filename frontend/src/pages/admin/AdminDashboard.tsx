import { MapPin, ExternalLink, Brain, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { getAllComplaints, getStats, getByLocality } from '../../services/complaints';

const STATUS_STYLE: Record<string, string> = {
  Submitted: 'text-warning bg-warning-pale',
  'Under Review': 'text-warning bg-warning-pale',
  Assigned: 'text-info bg-info-pale',
  'In Progress': 'text-info bg-info-pale',
  Resolved: 'text-primary bg-primary-pale',
  Verified: 'text-primary bg-primary-pale',
  Rejected: 'text-critical bg-critical-pale',
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const complaints = getAllComplaints();
  const stats = getStats();
  const localities = getByLocality();
  const hotspots = Object.entries(localities).sort(([, a], [, b]) => b - a).slice(0, 6);

  const underlyingIds = new Set(complaints.map(c => c.underlyingIssueId).filter(Boolean));
  const clusters = Array.from(underlyingIds).map(uid => {
    const linked = complaints.filter(c => c.underlyingIssueId === uid);
    return { id: uid, count: linked.length, title: linked[0]?.title || '', category: linked[0]?.uiCategory || '' };
  }).filter(cl => cl.count > 1);

  return (
    <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] px-4 py-6">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-bold text-text-primary">Admin Overview</h1>
            <p className="text-sm text-text-secondary mt-0.5">Welcome, {user?.name} · Bengaluru, Karnataka</p>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <div className="text-center"><p className="text-xl font-bold text-text-primary">{stats.total}</p><p className="text-xs text-text-muted">Reports</p></div>
            <div className="text-center"><p className="text-xl font-bold text-critical">{stats.critical}</p><p className="text-xs text-text-muted">Critical</p></div>
            <div className="text-center"><p className="text-xl font-bold text-info">{stats.inProgress}</p><p className="text-xs text-text-muted">In progress</p></div>
            <div className="text-center"><p className="text-xl font-bold text-primary">{stats.resolved}</p><p className="text-xs text-text-muted">Resolved</p></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* AI Duplicate Clusters */}
          <div className="bg-white border border-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold text-text-primary">Duplicate Clusters</h2>
            </div>
            {clusters.length > 0 ? (
              <div className="space-y-3">
                {clusters.map((cl) => (
                  <div key={cl.id} className="border border-border rounded-lg p-3">
                    <div className="flex justify-between items-start mb-1">
                      <p className="text-xs font-semibold text-text-primary leading-snug">{cl.title.length > 60 ? cl.title.slice(0,60) + '…' : cl.title}</p>
                      <span className="text-[10px] font-bold text-info bg-info-pale px-1.5 py-0.5 rounded ml-2 shrink-0">{cl.count}</span>
                    </div>
                    <p className="text-[11px] text-text-muted">{cl.category} · AI spatial cluster</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted">No duplicate clusters detected.</p>
            )}
          </div>

          {/* Locality Hotspots */}
          <div className="bg-white border border-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-warning" />
              <h2 className="text-sm font-semibold text-text-primary">Locality Hotspots</h2>
            </div>
            <div className="space-y-3">
              {hotspots.map(([area, count]) => (
                <div key={area} className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-medium text-text-primary truncate">{area}</span>
                      <span className="text-xs text-text-muted ml-2 shrink-0">{count}</span>
                    </div>
                    <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-warning rounded-full" style={{ width: `${(count / stats.total) * 100}%` }} />
                    </div>
                  </div>
                  <button onClick={() => navigate('/map')} className="text-text-muted hover:text-primary shrink-0">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Department Load */}
          <div className="bg-white border border-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-text-primary mb-4">Department Load</h2>
            <div className="space-y-3">
              {Object.entries(
                complaints.reduce((acc, c) => {
                  acc[c.department] = (acc[c.department] || 0) + 1;
                  return acc;
                }, {} as Record<string, number>)
              ).sort(([,a],[,b]) => b - a).slice(0,6).map(([dept, count]) => (
                <div key={dept} className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-medium text-text-primary truncate">{dept}</span>
                      <span className="text-xs text-text-muted ml-2 shrink-0">{count}</span>
                    </div>
                    <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-info rounded-full" style={{ width: `${(count / stats.total) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* All complaints table */}
        <div className="bg-white border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary">All Complaints</h2>
            <span className="text-xs text-text-muted">{complaints.length} total</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-5 py-3 text-[11px] font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap">ID</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-text-muted uppercase tracking-wider">Issue</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap">Category</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap">Location</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap">Status</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap">Priority</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/issues/${c.id}`)}>
                    <td className="px-5 py-3 font-mono text-[11px] text-text-muted whitespace-nowrap">{c.id}</td>
                    <td className="px-5 py-3">
                      <p className="text-sm font-medium text-text-primary max-w-[200px] truncate">{c.title}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-text-secondary whitespace-nowrap">{c.uiCategory}</td>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-1 text-xs text-text-secondary whitespace-nowrap">
                        <MapPin className="w-3 h-3 text-primary shrink-0" />{c.locality}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-[10px] font-semibold px-2 py-1 rounded-md whitespace-nowrap ${STATUS_STYLE[c.status] || 'text-text-muted bg-gray-50'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-bold whitespace-nowrap ${c.priority === 'Critical' ? 'text-critical' : c.priority === 'High' ? 'text-warning' : 'text-text-secondary'}`}>
                        {c.priority}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="text-xs text-primary font-medium hover:underline">View</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

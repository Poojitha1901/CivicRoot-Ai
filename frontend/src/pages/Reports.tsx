import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, MapPin } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getComplaintsByUser, Complaint } from '../services/complaints';

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const d = Math.floor(ms / 86400000);
  if (d < 1) return 'Today';
  if (d < 30) return `${d}d ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

const STATUS_STYLE: Record<string, string> = {
  Submitted: 'text-warning bg-warning-pale border-orange-200',
  'Under Review': 'text-warning bg-warning-pale border-orange-200',
  Assigned: 'text-info bg-info-pale border-blue-200',
  'In Progress': 'text-info bg-info-pale border-blue-200',
  Resolved: 'text-primary bg-primary-pale border-green-200',
  Verified: 'text-primary bg-primary-pale border-green-200',
  Rejected: 'text-critical bg-critical-pale border-red-200',
};

const TABS = ['Active', 'Pending', 'Resolved', 'Rejected'];
const TAB_STATUSES: Record<string, Complaint['status'][]> = {
  Active: ['Submitted', 'Under Review', 'Assigned', 'In Progress'],
  Pending: ['Submitted', 'Under Review'],
  Resolved: ['Resolved', 'Verified'],
  Rejected: ['Rejected'],
};

export default function Reports() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('Active');
  const complaints = useMemo(() => getComplaintsByUser(user?.id || ''), [user?.id]);
  const filtered = complaints.filter((c) => TAB_STATUSES[activeTab]?.includes(c.status));

  const counts = {
    total: complaints.length,
    active: complaints.filter(c => ['Submitted', 'Under Review', 'Assigned', 'In Progress'].includes(c.status)).length,
    resolved: complaints.filter(c => ['Resolved', 'Verified'].includes(c.status)).length,
    rejected: complaints.filter(c => c.status === 'Rejected').length,
  };

  return (
    <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] px-4 py-6">
      <div className="max-w-4xl mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-text-primary">My Reports</h1>
            <p className="text-sm text-text-secondary mt-0.5">{counts.total} submissions · {counts.active} active</p>
          </div>
          <Link to="/report/new" className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-3.5 py-2 rounded-lg transition-colors">
            <Plus className="w-4 h-4" /> New Report
          </Link>
        </div>

        {/* Summary row */}
        {counts.total > 0 && (
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Total', value: counts.total, color: 'text-text-primary' },
              { label: 'Active', value: counts.active, color: 'text-info' },
              { label: 'Resolved', value: counts.resolved, color: 'text-primary' },
              { label: 'Rejected', value: counts.rejected, color: 'text-critical' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white border border-border rounded-xl px-4 py-3 text-center">
                <p className={`text-xl font-bold ${color}`}>{value}</p>
                <p className="text-xs text-text-muted mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 px-1 mr-4 text-sm font-medium transition-colors relative
                ${activeTab === tab ? 'text-primary' : 'text-text-secondary hover:text-text-primary'}`}
            >
              {tab}
              {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full" />}
            </button>
          ))}
        </div>

        {/* List or empty */}
        {filtered.length > 0 ? (
          <div className="space-y-3">
            {filtered.map((c) => (
              <Link key={c.id} to={`/issues/${c.id}`} className="block bg-white border border-border rounded-xl p-4 hover:border-gray-300 transition-colors">
                <div className="flex items-start gap-4">
                  <img src={c.imageUrl} alt={c.title} className="w-16 h-16 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-mono text-[10px] text-text-muted">{c.id}</span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${STATUS_STYLE[c.status] || ''}`}>{c.status}</span>
                      <span className={`text-[10px] font-bold ${c.priority === 'Critical' ? 'text-critical' : c.priority === 'High' ? 'text-warning' : 'text-text-muted'}`}>
                        {c.priority}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-text-primary truncate">{c.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-text-muted">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-primary" />{c.locality}, {c.city}</span>
                      <span>{timeAgo(c.reportedAt)}</span>
                      <span className="text-text-secondary">{c.uiCategory}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-border rounded-xl p-12 flex flex-col items-center text-center">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Plus className="w-5 h-5 text-text-muted" />
            </div>
            {counts.total === 0 ? (
              <>
                <h3 className="text-sm font-semibold text-text-primary mb-1">You haven't reported yet</h3>
                <p className="text-sm text-text-secondary mb-4">Submit your first civic issue to start tracking.</p>
                <Link to="/report/new" className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                  Report an Issue
                </Link>
              </>
            ) : (
              <>
                <h3 className="text-sm font-semibold text-text-primary mb-1">No {activeTab.toLowerCase()} reports</h3>
                <p className="text-sm text-text-secondary">Switch tabs to view other reports.</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

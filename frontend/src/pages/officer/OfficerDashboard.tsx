import { Clock, MapPin, Building2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { getAllComplaints } from '../../services/complaints';

const STATUS_STYLE: Record<string, string> = {
  Submitted: 'text-warning bg-warning-pale border-orange-200',
  'Under Review': 'text-warning bg-warning-pale border-orange-200',
  Assigned: 'text-info bg-info-pale border-blue-200',
  'In Progress': 'text-info bg-info-pale border-blue-200',
  Resolved: 'text-primary bg-primary-pale border-green-200',
  Verified: 'text-primary bg-primary-pale border-green-200',
};

export default function OfficerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const all = getAllComplaints();
  const deptKey = (user?.department || 'Roads').split(' ')[0].toLowerCase();
  const assigned = all.filter(c => c.department.toLowerCase().includes(deptKey));

  const counts = {
    total: assigned.length,
    pending: assigned.filter(c => ['Submitted', 'Under Review'].includes(c.status)).length,
    inProgress: assigned.filter(c => ['Assigned', 'In Progress'].includes(c.status)).length,
    resolved: assigned.filter(c => ['Resolved', 'Verified'].includes(c.status)).length,
  };

  return (
    <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] px-4 py-6">
      <div className="max-w-4xl mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Building2 className="w-5 h-5 text-info" />
              {user?.department || 'Department'} Dashboard
            </h1>
            <p className="text-sm text-text-secondary mt-0.5">Officer {user?.name}</p>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <div className="text-center"><p className="text-xl font-bold text-text-primary">{counts.total}</p><p className="text-xs text-text-muted">Assigned</p></div>
            <div className="text-center"><p className="text-xl font-bold text-warning">{counts.pending}</p><p className="text-xs text-text-muted">Pending</p></div>
            <div className="text-center"><p className="text-xl font-bold text-info">{counts.inProgress}</p><p className="text-xs text-text-muted">In progress</p></div>
            <div className="text-center"><p className="text-xl font-bold text-primary">{counts.resolved}</p><p className="text-xs text-text-muted">Resolved</p></div>
          </div>
        </div>

        {/* Issue list */}
        <div className="bg-white border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-text-primary">Assigned Issues</h2>
          </div>

          {assigned.length === 0 ? (
            <div className="p-12 flex flex-col items-center text-center">
              <Clock className="w-8 h-8 text-text-muted mb-3" />
              <p className="text-sm font-medium text-text-primary mb-1">No assigned issues</p>
              <p className="text-xs text-text-secondary">Issues from your department will appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {assigned.map((c) => (
                <div
                  key={c.id}
                  onClick={() => navigate(`/issues/${c.id}`)}
                  className="flex items-start gap-4 px-5 py-4 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <img src={c.imageUrl} alt={c.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-mono text-[10px] text-text-muted">{c.id}</span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${STATUS_STYLE[c.status] || 'text-text-muted bg-gray-50 border-border'}`}>
                        {c.status}
                      </span>
                      <span className={`text-[10px] font-bold ${c.priority === 'Critical' ? 'text-critical' : c.priority === 'High' ? 'text-warning' : 'text-text-muted'}`}>
                        {c.priority} · {c.priorityScore} pts
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-text-primary leading-snug">{c.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-text-muted">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-primary" />{c.locality}, {c.city}</span>
                      <span>{c.uiCategory}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

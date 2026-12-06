import { useState } from 'react';
import { ChevronRight, MapPin, Building2 } from 'lucide-react';
import { getAllComplaints } from '../../services/complaints';
import { useNavigate } from 'react-router-dom';

export default function AdminComplaints() {
  const [filter, setFilter] = useState('All');
  const navigate = useNavigate();
  const complaints = getAllComplaints();

  const filtered = filter === 'All' ? complaints : complaints.filter(c => {
    if (filter === 'Open') return ['Submitted', 'Under Review'].includes(c.status);
    if (filter === 'In Progress') return ['Assigned', 'In Progress'].includes(c.status);
    if (filter === 'Resolved') return ['Resolved', 'Verified'].includes(c.status);
    if (filter === 'Critical') return c.priority === 'Critical';
    return true;
  });

  const statusColor: Record<string, string> = {
    Submitted: 'bg-warning-pale text-warning', 'Under Review': 'bg-warning-pale text-warning',
    Assigned: 'bg-info-pale text-info', 'In Progress': 'bg-info-pale text-info',
    Resolved: 'bg-success-pale text-primary', Verified: 'bg-success-pale text-primary',
  };

  return (
    <div className="bg-white min-h-[calc(100vh-3.5rem)] px-4 py-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Complaints Management</h1>
          <p className="text-sm text-text-secondary">View and manage all citizen reports ({complaints.length} total)</p>
        </div>
        <div className="flex gap-2">
          {['All', 'Open', 'In Progress', 'Resolved', 'Critical'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-sm font-medium border ${filter === f ? 'bg-primary text-white border-primary' : 'bg-white text-text-secondary border-border hover:bg-gray-50'}`}>{f}</button>
          ))}
        </div>
        <div className="bg-white border border-border rounded-[20px] overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-border">
              <tr>
                <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-text-muted">ID</th>
                <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-text-muted">Issue</th>
                <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-text-muted">Category</th>
                <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-text-muted">Location</th>
                <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-text-muted">Department</th>
                <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-text-muted">Status</th>
                <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-text-muted">Priority</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/issues/${c.id}`)}>
                  <td className="px-5 py-4 font-mono text-[11px] text-text-muted">{c.id}</td>
                  <td className="px-5 py-4 font-bold text-text-primary max-w-[200px] truncate">{c.title}</td>
                  <td className="px-5 py-4 text-text-secondary text-xs">{c.uiCategory}</td>
                  <td className="px-5 py-4 text-xs"><span className="flex items-center gap-1 text-text-secondary"><MapPin className="w-3 h-3 text-primary" />{c.locality}</span></td>
                  <td className="px-5 py-4 text-xs flex items-center gap-1 text-text-secondary"><Building2 className="w-3 h-3" />{c.department}</td>
                  <td className="px-5 py-4"><span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${statusColor[c.status] || 'bg-gray-100 text-text-secondary'}`}>{c.status}</span></td>
                  <td className="px-5 py-4"><span className={`text-[11px] font-bold ${c.priority === 'Critical' ? 'text-critical' : c.priority === 'High' ? 'text-warning' : 'text-text-secondary'}`}>{c.priority}</span></td>
                  <td className="px-5 py-4 text-right"><ChevronRight className="w-5 h-5 text-primary" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

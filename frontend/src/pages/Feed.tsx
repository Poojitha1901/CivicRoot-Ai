import { useMemo, useState } from 'react';
import FeedRadar from '../components/feed/FeedRadar';
import QuickActions from '../components/feed/QuickActions';
import FeedHeader from '../components/feed/FeedHeader';
import IssueCard from '../components/feed/IssueCard';
import { getAllComplaints } from '../services/complaints';
import { Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Feed() {
  const [filterStatus, setFilterStatus] = useState('All');
  const location = useLocation();
  const query = useMemo(() => new URLSearchParams(location.search).get('q')?.toLowerCase().trim() || '', [location.search]);
  const allComplaints = getAllComplaints();

  const filtered = allComplaints.filter((c) => {
    const statusMatch =
      filterStatus === 'All' ? true :
      filterStatus === 'Open' ? ['Submitted', 'Under Review'].includes(c.status) :
      filterStatus === 'In Progress' ? ['Assigned', 'In Progress', 'Awaiting Verification'].includes(c.status) :
      filterStatus === 'Resolved' ? ['Resolved', 'Verified'].includes(c.status) :
      filterStatus === 'Critical' ? c.priority === 'Critical' : true;

    const queryMatch = !query || [c.title, c.locality, c.city, c.uiCategory, c.department].join(' ').toLowerCase().includes(query);
    return statusMatch && queryMatch;
  });

  return (
    <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] px-4 py-6">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-5">
        
        {/* Sidebar */}
        <div className="space-y-4">
          <FeedRadar />
          <QuickActions />
        </div>

        {/* Main */}
        <div>
          <FeedHeader issueCount={filtered.length} onFilterChange={setFilterStatus} />

          {filtered.length > 0 ? (
            <div className="space-y-3">
              {filtered.map((c) => <IssueCard key={c.id} issue={c} />)}
            </div>
          ) : (
            <div className="bg-white border border-border rounded-xl p-12 flex flex-col items-center text-center">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Plus className="w-5 h-5 text-text-muted" />
              </div>
              <h3 className="text-sm font-semibold text-text-primary mb-1">No issues found</h3>
              <p className="text-sm text-text-secondary mb-4">
                {filterStatus === 'All' ? 'No civic issues reported yet. Be the first.' : `No ${filterStatus.toLowerCase()} issues found.`}
              </p>
              <Link to="/report/new" className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                Report an Issue
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Map, Plus } from 'lucide-react';

export default function QuickActions() {
  return (
    <div className="bg-white border border-border rounded-xl p-4 space-y-2">
      <h3 className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-3">Actions</h3>
      <Link
        to="/report/new"
        className="flex items-center gap-2.5 w-full bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-3.5 py-2.5 rounded-lg transition-colors"
      >
        <Plus className="w-4 h-4" />
        Report an issue
      </Link>
      <Link
        to="/map"
        className="flex items-center gap-2.5 w-full border border-border text-text-secondary hover:border-primary hover:text-primary text-sm font-medium px-3.5 py-2.5 rounded-lg transition-colors"
      >
        <Map className="w-4 h-4" />
        View live map
      </Link>
    </div>
  );
}

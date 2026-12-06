import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Map } from 'lucide-react';

const FILTERS = ['All', 'Open', 'In Progress', 'Resolved', 'Critical'];

export default function FeedHeader({ issueCount = 0, onFilterChange }: { issueCount?: number; onFilterChange?: (f: string) => void }) {
  const [active, setActive] = useState('All');

  const handleFilter = (f: string) => {
    setActive(f);
    onFilterChange?.(f);
  };

  return (
    <div className="mb-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h1 className="text-lg font-bold text-text-primary">Civic Feed</h1>
          <p className="text-xs text-text-secondary mt-0.5">{issueCount} reported issues · Bengaluru, Karnataka</p>
        </div>
        <Link to="/map" className="flex items-center gap-1.5 text-xs font-medium text-text-secondary border border-border rounded-lg px-3 py-1.5 hover:bg-white hover:border-primary hover:text-primary transition-colors bg-white">
          <Map className="w-3.5 h-3.5" />
          Open map
        </Link>
      </div>

      <div className="flex gap-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => handleFilter(f)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors
              ${active === f ? 'bg-primary text-white' : 'bg-white border border-border text-text-secondary hover:border-gray-300'}`}
          >
            {f}
          </button>
        ))}
      </div>
    </div>
  );
}

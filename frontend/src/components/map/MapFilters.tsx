import { SlidersHorizontal } from 'lucide-react';

export type SortMode = 'Nearest' | 'Recent' | 'Top';

const RADII = ['1km', '2km', '5km', '10km', '25km'];
const STATUSES = [
  { label: 'Open', color: 'bg-warning' },
  { label: 'In Progress', color: 'bg-info' },
  { label: 'Resolved', color: 'bg-primary' },
  { label: 'Critical', color: 'bg-critical' },
];
const CATEGORIES = [
  'Roads / Potholes', 'Garbage', 'Drainage', 'Electricity / Streetlights',
  'Traffic Signals', 'Water Supply', 'Footpaths', 'Other',
];
const SORTS: SortMode[] = ['Nearest', 'Recent', 'Top'];

interface MapFiltersProps {
  radiusKm: number;
  onRadiusChange: (km: number) => void;
  statusFilter: string[];
  onStatusToggle: (s: string) => void;
  categoryFilter: string[];
  onCategoryToggle: (c: string) => void;
  sortBy: SortMode;
  onSortChange: (s: SortMode) => void;
  issueCount: number;
}

export default function MapFilters({
  radiusKm, onRadiusChange,
  statusFilter, onStatusToggle,
  categoryFilter, onCategoryToggle,
  sortBy, onSortChange,
  issueCount,
}: MapFiltersProps) {
  const radiusLabel = (km: number) => km >= 1 ? `${km}km` : `${km * 1000}m`;

  return (
    <div className="bg-white border-r border-border h-[calc(100vh-3.5rem)] overflow-y-auto flex flex-col">

      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <h2 className="font-bold text-text-primary text-sm">Live Issues</h2>
        </div>
        <span className="text-[11px] text-text-secondary">{issueCount} within {radiusLabel(radiusKm)}</span>
      </div>

      {/* Radius */}
      <div className="p-4 border-b border-border">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-3">Radius</h3>
        <div className="flex flex-wrap gap-1.5">
          {RADII.map((r) => {
            const km = parseInt(r);
            const active = radiusKm === km;
            return (
              <button
                key={r}
                onClick={() => onRadiusChange(km)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors
                  ${active ? 'bg-primary border-primary text-white' : 'bg-white border-border text-text-secondary hover:bg-gray-50'}`}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>

      {/* Status filters */}
      <div className="p-4 border-b border-border">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-3">Status</h3>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => {
            const active = statusFilter.includes(s.label);
            return (
              <button
                key={s.label}
                onClick={() => onStatusToggle(s.label)}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors
                  ${active ? 'bg-gray-100 border-gray-400 font-bold' : 'border-border bg-white hover:bg-gray-50'}`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${s.color}`} />
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category filters */}
      <div className="p-4 border-b border-border">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-3">Category</h3>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => {
            const active = categoryFilter.includes(c);
            return (
              <button
                key={c}
                onClick={() => onCategoryToggle(c)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors
                  ${active ? 'bg-primary/10 border-primary text-primary font-bold' : 'border-border bg-white text-text-secondary hover:bg-gray-50'}`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sort */}
      <div className="p-4 border-b border-border">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-3 flex items-center gap-1">
          <SlidersHorizontal className="w-3 h-3" /> Sort
        </h3>
        <div className="flex gap-3">
          {SORTS.map((s) => (
            <button
              key={s}
              onClick={() => onSortChange(s)}
              className={`text-[12px] font-medium pb-0.5 transition-colors
                ${sortBy === s
                  ? 'text-primary border-b border-primary'
                  : 'text-text-secondary hover:text-text-primary'
                }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {issueCount === 0 && (
        <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
          <SlidersHorizontal className="w-6 h-6 text-text-muted mb-3" />
          <h3 className="text-sm font-bold text-text-primary mb-1">No issues in this area</h3>
          <p className="text-[11px] text-text-secondary">Try increasing the radius or clearing filters.</p>
        </div>
      )}
    </div>
  );
}

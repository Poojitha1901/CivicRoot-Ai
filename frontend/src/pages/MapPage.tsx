import { useState } from 'react';
import MapFilters, { SortMode } from '../components/map/MapFilters';
import IssueMap, { getIssueMarkers } from '../components/map/IssueMap';
import LiveActivity from '../components/map/LiveActivity';

export default function MapPage() {
  const [radiusKm, setRadiusKm] = useState(2);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortMode>('Nearest');

  const toggleStatus = (s: string) =>
    setStatusFilter((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  const toggleCategory = (c: string) =>
    setCategoryFilter((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const allMarkers = getIssueMarkers();
  const visibleCount = allMarkers.filter((m) => {
    if (statusFilter.length > 0 && !statusFilter.includes(m.status)) return false;
    if (categoryFilter.length > 0 && !categoryFilter.includes(m.category)) return false;
    return true;
  }).length;

  const openCount = allMarkers.filter((m) => m.status === 'Open').length;
  const inProgCount = allMarkers.filter((m) => m.status === 'In Progress').length;
  const resolvedCount = allMarkers.filter((m) => m.status === 'Resolved').length;
  const criticalCount = allMarkers.filter((m) => m.priority === 'Critical').length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[252px_minmax(0,1fr)_225px] overflow-hidden h-[calc(100vh-3.5rem)]">
      <MapFilters radiusKm={radiusKm} onRadiusChange={setRadiusKm} statusFilter={statusFilter} onStatusToggle={toggleStatus} categoryFilter={categoryFilter} onCategoryToggle={toggleCategory} sortBy={sortBy} onSortChange={setSortBy} issueCount={visibleCount} />
      <IssueMap radiusKm={radiusKm} statusFilter={statusFilter} categoryFilter={categoryFilter} sortBy={sortBy} />
      <LiveActivity openCount={openCount} inProgressCount={inProgCount} resolvedCount={resolvedCount} newCount={criticalCount} />
    </div>
  );
}

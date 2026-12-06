import { getStats, getByLocality } from '../../services/complaints';

export default function FeedRadar() {
  const stats = getStats();
  const localities = getByLocality();
  const topLocalities = Object.entries(localities).sort(([, a], [, b]) => b - a).slice(0, 5);

  return (
    <div className="bg-white border border-border rounded-xl p-4">
      <h3 className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-3">Overview</h3>

      <div className="grid grid-cols-2 gap-px bg-border rounded-lg overflow-hidden mb-4">
        <div className="bg-white px-3 py-2.5">
          <p className="text-xl font-bold text-text-primary">{stats.total}</p>
          <p className="text-[11px] text-text-muted mt-0.5">Total reports</p>
        </div>
        <div className="bg-white px-3 py-2.5">
          <p className="text-xl font-bold text-primary">{stats.open}</p>
          <p className="text-[11px] text-text-muted mt-0.5">Open</p>
        </div>
        <div className="bg-white px-3 py-2.5">
          <p className="text-xl font-bold text-critical">{stats.critical}</p>
          <p className="text-[11px] text-text-muted mt-0.5">Critical</p>
        </div>
        <div className="bg-white px-3 py-2.5">
          <p className="text-xl font-bold text-info">{stats.inProgress}</p>
          <p className="text-[11px] text-text-muted mt-0.5">In progress</p>
        </div>
      </div>

      {topLocalities.length > 0 && (
        <>
          <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2">Locality breakdown</p>
          <div className="space-y-2">
            {topLocalities.map(([loc, count]) => (
              <div key={loc} className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="text-xs font-medium text-text-primary truncate">{loc}</span>
                    <span className="text-xs text-text-muted ml-2">{count}</span>
                  </div>
                  <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${(count / stats.total) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

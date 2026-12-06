import { getAllComplaints, getByLocality } from '../../services/complaints';

export default function AdminAnalytics() {
  const complaints = getAllComplaints();
  const byLocality = Object.entries(getByLocality()).sort(([, a], [, b]) => b - a);
  const byCategory = Object.entries(
    complaints.reduce((acc, c) => {
      acc[c.uiCategory] = (acc[c.uiCategory] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).sort(([, a], [, b]) => b - a);

  return (
    <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] px-4 py-6">
      <div className="max-w-5xl mx-auto space-y-5">
        <div>
          <h1 className="text-lg font-bold text-text-primary">AI Analytics</h1>
          <p className="text-sm text-text-secondary mt-0.5">Distribution of complaints by category and locality.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white border border-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-text-primary mb-4">Categories</h2>
            <div className="space-y-3">
              {byCategory.map(([label, count]) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between mb-1"><span className="text-xs font-medium text-text-primary truncate">{label}</span><span className="text-xs text-text-muted">{count}</span></div>
                    <div className="h-1 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${(count / complaints.length) * 100}%` }} /></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white border border-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-text-primary mb-4">Localities</h2>
            <div className="space-y-3">
              {byLocality.map(([label, count]) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between mb-1"><span className="text-xs font-medium text-text-primary truncate">{label}</span><span className="text-xs text-text-muted">{count}</span></div>
                    <div className="h-1 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-info rounded-full" style={{ width: `${(count / complaints.length) * 100}%` }} /></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

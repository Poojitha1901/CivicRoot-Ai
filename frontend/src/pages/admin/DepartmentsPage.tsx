import { getDepartmentSummary, getAllComplaints } from '../../services/complaints';

export default function DepartmentsPage() {
  const summary = Object.entries(getDepartmentSummary()).sort(([, a], [, b]) => b - a);
  const complaints = getAllComplaints();

  return (
    <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] px-4 py-6">
      <div className="max-w-5xl mx-auto space-y-5">
        <div>
          <h1 className="text-lg font-bold text-text-primary">Departments</h1>
          <p className="text-sm text-text-secondary mt-0.5">Current department workloads based on submitted complaints.</p>
        </div>
        <div className="bg-white border border-border rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">Department</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">Assigned Issues</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">Open</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">Resolved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {summary.map(([dept, count]) => {
                const deptIssues = complaints.filter((c) => c.department === dept);
                const open = deptIssues.filter((c) => ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Awaiting Verification'].includes(c.status)).length;
                const resolved = deptIssues.filter((c) => ['Resolved', 'Verified'].includes(c.status)).length;
                return (
                  <tr key={dept}>
                    <td className="px-5 py-3 font-medium text-text-primary">{dept}</td>
                    <td className="px-5 py-3 text-text-secondary">{count}</td>
                    <td className="px-5 py-3 text-warning font-semibold">{open}</td>
                    <td className="px-5 py-3 text-primary font-semibold">{resolved}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

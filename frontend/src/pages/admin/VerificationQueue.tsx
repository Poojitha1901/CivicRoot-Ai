import { useState } from 'react';
import { getAwaitingVerification, verifyResolution, rejectVerification } from '../../services/complaints';
import { useAuth } from '../../hooks/useAuth';

export default function VerificationQueue() {
  const { user } = useAuth();
  const [items, setItems] = useState(getAwaitingVerification());
  const [rejectionReason, setRejectionReason] = useState<Record<string, string>>({});

  const handleVerify = (id: string) => {
    verifyResolution(id, user?.id || '1', 'Verified by administrator');
    setItems(getAwaitingVerification());
  };

  const handleReject = (id: string) => {
    const reason = rejectionReason[id]?.trim();
    if (!reason) return;
    rejectVerification(id, user?.id || '1', reason);
    setItems(getAwaitingVerification());
  };

  return (
    <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] px-4 py-6">
      <div className="max-w-5xl mx-auto space-y-5">
        <div>
          <h1 className="text-lg font-bold text-text-primary">Awaiting Verification</h1>
          <p className="text-sm text-text-secondary mt-0.5">Review before-and-after evidence submitted by officers.</p>
        </div>

        {items.length === 0 ? (
          <div className="bg-white border border-border rounded-xl p-10 text-center text-sm text-text-secondary">No items awaiting verification.</div>
        ) : (
          <div className="space-y-4">
            {items.map((c) => (
              <div key={c.id} className="bg-white border border-border rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-text-primary">{c.title}</p>
                    <p className="text-xs text-text-secondary mt-0.5">{c.id} · {c.locality}, {c.city}</p>
                  </div>
                  <span className="text-[10px] font-semibold text-info bg-info-pale px-2 py-1 rounded-md">Awaiting Verification</span>
                </div>
                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2">Original Issue Photograph</p>
                    <img src={c.imageUrl} alt="Original" className="w-full h-48 object-cover rounded-lg border border-border" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2">After-Resolution Photograph</p>
                    {c.resolution?.imageUrl ? (
                      <img src={c.resolution.imageUrl} alt="Resolved" className="w-full h-48 object-cover rounded-lg border border-border" />
                    ) : (
                      <div className="w-full h-48 rounded-lg border border-border bg-gray-50 flex items-center justify-center text-sm text-text-muted">No evidence uploaded</div>
                    )}
                  </div>
                </div>
                <div className="px-5 pb-5 grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-3 items-end">
                  <div>
                    <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1.5">Verification remarks</p>
                    <textarea
                      rows={2}
                      value={rejectionReason[c.id] || ''}
                      onChange={(e) => setRejectionReason((prev) => ({ ...prev, [c.id]: e.target.value }))}
                      placeholder="Add remarks if you need to reject verification"
                      className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-primary resize-none"
                    />
                  </div>
                  <button onClick={() => handleVerify(c.id)} className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">Verify & Close</button>
                  <button onClick={() => handleReject(c.id)} className="border border-red-200 text-critical hover:bg-red-50 text-sm font-semibold px-4 py-2 rounded-lg transition-colors">Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

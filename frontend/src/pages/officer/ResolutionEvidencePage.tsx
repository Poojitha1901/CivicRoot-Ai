import { useNavigate } from 'react-router-dom';
import { getAllComplaints } from '../../services/complaints';
import { Camera, MapPin } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function ResolutionEvidencePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const deptKey = (user?.department || 'Roads').split(' ')[0].toLowerCase();
  const items = getAllComplaints().filter((c) => c.department.toLowerCase().includes(deptKey));

  return (
    <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] px-4 py-6">
      <div className="max-w-4xl mx-auto space-y-5">
        <div>
          <h1 className="text-lg font-bold text-text-primary">Resolution Evidence</h1>
          <p className="text-sm text-text-secondary mt-0.5">Upload before-and-after evidence from the complaint detail page.</p>
        </div>

        <div className="bg-white border border-border rounded-xl overflow-hidden">
          <div className="divide-y divide-border">
            {items.map((c) => (
              <button key={c.id} onClick={() => navigate(`/issues/${c.id}`)} className="w-full text-left px-5 py-4 hover:bg-gray-50 transition-colors flex items-start gap-4">
                <img src={c.imageUrl} alt={c.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary truncate">{c.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-text-muted">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-primary" />{c.locality}</span>
                    <span>{c.status}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs text-info font-medium shrink-0 mt-1">
                  <Camera className="w-3.5 h-3.5" /> Open
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

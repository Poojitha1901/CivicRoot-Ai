import { useState, useMemo } from 'react';
import {
  ChevronRight, MapPin, Users, MessageSquare, ArrowUp, Flag,
  Clock, Camera, ExternalLink, Building2, Brain, CheckCircle2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useAuth } from '../hooks/useAuth';
import { getComplaintById, updateComplaintStatus, confirmComplaint, Complaint } from '../services/complaints';

const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41],
});

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const d = Math.floor(ms / 86400000);
  if (d < 1) return 'Today';
  if (d < 30) return `${d} day${d > 1 ? 's' : ''} ago`;
  return `${Math.floor(d / 30)} month${Math.floor(d / 30) > 1 ? 's' : ''} ago`;
}

const STATUS_STYLE: Record<string, string> = {
  Submitted: 'text-warning bg-warning-pale border-orange-200',
  'Under Review': 'text-warning bg-warning-pale border-orange-200',
  Assigned: 'text-info bg-info-pale border-blue-200',
  'In Progress': 'text-info bg-info-pale border-blue-200',
  Resolved: 'text-primary bg-primary-pale border-green-200',
  Verified: 'text-primary bg-primary-pale border-green-200',
};

const TIMELINE_STEPS: Complaint['status'][] = [
  'Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Verified',
];

export default function IssueDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const issue = useMemo(() => getComplaintById(id || ''), [id]);
  const [status, setStatus] = useState<string>(issue?.status || 'Submitted');
  const [confirms, setConfirms] = useState(issue?.confirmations || 0);
  const [confirmed, setConfirmed] = useState(false);
  const [showResolution, setShowResolution] = useState(false);
  const [statusSaved, setStatusSaved] = useState(false);

  if (!issue) {
    return (
      <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] flex items-center justify-center">
        <div className="text-center bg-white border border-border rounded-xl p-10">
          <p className="text-sm font-semibold text-text-primary mb-2">Issue not found</p>
          <Link to="/feed" className="text-sm text-primary hover:underline">Back to Feed</Link>
        </div>
      </div>
    );
  }

  const handleConfirm = () => {
    if (!confirmed) { setConfirms(confirmComplaint(issue.id)); setConfirmed(true); }
  };

  const handleStatusSave = () => {
    updateComplaintStatus(issue.id, status as Complaint['status']);
    setStatusSaved(true);
    setTimeout(() => setStatusSaved(false), 2000);
  };

  const currentStepIdx = TIMELINE_STEPS.indexOf(issue.status as any);

  return (
    <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] py-6 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-text-muted mb-4">
          <Link to="/feed" className="hover:text-primary">Feed</Link>
          <ChevronRight className="w-3 h-3" />
          <span>Issue</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-text-primary truncate max-w-xs">{issue.id}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-5">

          {/* Main column */}
          <div className="space-y-5">

            {/* Issue card */}
            <div className="bg-white border border-border rounded-xl overflow-hidden">
              {/* Image */}
              <div className="h-56 relative">
                <img src={issue.imageUrl} alt={issue.title} className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className={`text-[10px] font-semibold px-2 py-1 rounded-md border ${STATUS_STYLE[issue.status] || 'bg-gray-50 border-border text-text-muted'}`}>
                    {issue.status}
                  </span>
                  <span className="text-[10px] font-semibold text-white bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md">
                    {issue.uiCategory}
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="p-5">
                <div className="flex flex-wrap gap-2 items-center mb-3 text-xs text-text-muted">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{timeAgo(issue.reportedAt)}</span>
                  <span className="flex items-center gap-1 text-primary"><MapPin className="w-3.5 h-3.5" />{issue.locality}, {issue.city}</span>
                  <span className="flex items-center gap-1 text-info"><Building2 className="w-3.5 h-3.5" />{issue.department}</span>
                  <span className={`font-semibold ${issue.priority === 'Critical' ? 'text-critical' : issue.priority === 'High' ? 'text-warning' : 'text-text-muted'}`}>
                    {issue.priority} priority
                  </span>
                </div>

                <h1 className="text-lg font-bold text-text-primary mb-3">{issue.title}</h1>

                {issue.description && (
                  <p className="text-sm text-text-secondary leading-relaxed mb-5">{issue.description}</p>
                )}

                {/* Officer controls */}
                {user?.role === 'officer' && (
                  <div className="border border-border rounded-xl p-4 mb-5">
                    <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Officer Controls</h3>
                    <div className="flex gap-3 flex-wrap">
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="flex-1 min-w-0 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary bg-gray-50"
                      >
                        {TIMELINE_STEPS.map(s => <option key={s}>{s}</option>)}
                      </select>
                      <button
                        onClick={handleStatusSave}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${statusSaved ? 'bg-primary-pale text-primary border border-primary/30' : 'bg-primary hover:bg-primary-hover text-white'}`}
                      >
                        {statusSaved ? 'Saved ✓' : 'Save'}
                      </button>
                      {status === 'Resolved' && (
                        <button
                          onClick={() => setShowResolution(true)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-info border border-blue-200 hover:bg-info-pale transition-colors"
                        >
                          <Camera className="w-4 h-4" /> Add evidence
                        </button>
                      )}
                    </div>
                    {showResolution && (
                      <div className="mt-3 border-2 border-dashed border-border rounded-xl p-5 flex flex-col items-center text-sm text-text-secondary">
                        <Camera className="w-6 h-6 mb-2 text-text-muted" />
                        Upload after-resolution photograph
                      </div>
                    )}
                  </div>
                )}

                {/* Citizen actions */}
                {user?.role !== 'officer' && (
                  <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
                    <button
                      onClick={handleConfirm}
                      className={`flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg border transition-colors
                        ${confirmed ? 'bg-primary-pale text-primary border-primary/30' : 'bg-primary hover:bg-primary-hover text-white border-primary'}`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {confirmed ? `Confirmed (${confirms})` : `Confirm (${confirms})`}
                    </button>
                    <button className="flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-lg border border-border text-text-secondary hover:bg-gray-50 transition-colors">
                      <MessageSquare className="w-4 h-4" /> Comment
                    </button>
                    <button className="flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-lg border border-border text-text-secondary hover:bg-gray-50 transition-colors">
                      <ArrowUp className="w-4 h-4" /> Follow
                    </button>
                    <button className="ml-auto flex items-center gap-1.5 text-xs text-text-muted hover:text-critical transition-colors">
                      <Flag className="w-3.5 h-3.5" /> Flag
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Location */}
            <div className="bg-white border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                  <MapPin className="w-4 h-4 text-primary" /> Location
                </div>
                <button onClick={() => navigate('/map')} className="flex items-center gap-1 text-xs text-primary hover:underline font-medium">
                  <ExternalLink className="w-3.5 h-3.5" /> Open in map
                </button>
              </div>
              <div className="h-36">
                <MapContainer center={[issue.lat, issue.lon]} zoom={15} className="w-full h-full" zoomControl={false} dragging={false} scrollWheelZoom={false}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[issue.lat, issue.lon]} icon={markerIcon} />
                </MapContainer>
              </div>
              <div className="px-5 py-4 grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
                <div><span className="text-text-muted">Coordinates</span><p className="font-mono font-medium text-text-primary mt-0.5">{issue.lat.toFixed(5)}, {issue.lon.toFixed(5)}</p></div>
                <div><span className="text-text-muted">Pincode</span><p className="font-medium text-text-primary mt-0.5">{issue.pincode || '—'}</p></div>
                <div className="col-span-2"><span className="text-text-muted">Address</span><p className="font-medium text-text-primary mt-0.5">{issue.address}</p></div>
              </div>
            </div>

          </div>

          {/* Right column */}
          <div className="space-y-5">

            {/* AI Analysis */}
            <div className="bg-white border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3.5 border-b border-border flex items-center gap-2">
                <Brain className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-semibold text-text-primary">AI Analysis</h2>
              </div>
              <div className="p-4 space-y-3 text-xs">
                <div className="flex justify-between items-start">
                  <span className="text-text-muted">Predicted category</span>
                  <span className="font-semibold text-text-primary text-right max-w-[140px]">{issue.aiPredictedCategory}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Similarity score</span>
                  <span className="font-mono font-semibold text-text-primary">{issue.aiScore.toFixed(4)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Priority score</span>
                  <span className="font-semibold text-text-primary">{issue.priorityScore} pts</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Priority level</span>
                  <span className={`font-bold ${issue.priority === 'Critical' ? 'text-critical' : issue.priority === 'High' ? 'text-warning' : 'text-text-primary'}`}>
                    {issue.priority}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Department</span>
                  <span className="font-semibold text-info text-right max-w-[140px]">{issue.department}</span>
                </div>
              </div>
            </div>

            {/* Engagement */}
            <div className="bg-white border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3.5 border-b border-border">
                <h2 className="text-sm font-semibold text-text-primary">Engagement</h2>
              </div>
              <div className="p-4 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5 text-text-muted"><Users className="w-3.5 h-3.5" /> Confirmations</span>
                  <span className="font-bold text-warning">{confirms}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5 text-text-muted"><MessageSquare className="w-3.5 h-3.5" /> Comments</span>
                  <span className="font-bold text-text-primary">{issue.comments}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Linked reports</span>
                  <span className="font-bold text-info">{issue.linkedReports}</span>
                </div>
              </div>
            </div>

            {/* Status timeline */}
            <div className="bg-white border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3.5 border-b border-border">
                <h2 className="text-sm font-semibold text-text-primary">Status Timeline</h2>
              </div>
              <div className="p-4">
                {TIMELINE_STEPS.map((step, i) => {
                  const done = i <= currentStepIdx;
                  const current = i === currentStepIdx;
                  return (
                    <div key={step} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`w-2.5 h-2.5 rounded-full mt-0.5 shrink-0
                          ${current ? 'bg-primary ring-2 ring-primary/20' : done ? 'bg-primary' : 'bg-gray-200'}`}
                        />
                        {i < TIMELINE_STEPS.length - 1 && (
                          <div className={`w-px flex-1 my-1 ${done ? 'bg-primary/30' : 'bg-gray-100'}`} style={{ minHeight: '16px' }} />
                        )}
                      </div>
                      <div className="pb-3">
                        <p className={`text-xs font-medium ${done ? 'text-text-primary' : 'text-text-muted'}`}>{step}</p>
                        {done && <p className="text-[11px] text-text-muted">{current ? 'Current' : timeAgo(issue.reportedAt)}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

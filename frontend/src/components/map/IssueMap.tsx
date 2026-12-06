import { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Loader, AlertCircle, Plus, Minus } from 'lucide-react';
import { getCurrentPosition } from '../../utils/geo';
import { useNavigate } from 'react-router-dom';

// ── Marker icon factory by status ─────────────────────────────────────────────
const colorMap: Record<string, string> = {
  Critical: '#EF4444',
  High:     '#F97316',
  Open:     '#F97316',
  'In Progress': '#2563EB',
  Resolved: '#4CAF50',
};

function makeIcon(color: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="24" height="36">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 9 12 24 12 24s12-15 12-24C24 5.37 18.63 0 12 0z"
            fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="12" cy="12" r="5" fill="white"/>
    </svg>`;
  return L.divIcon({
    className: '',
    html: svg,
    iconSize: [24, 36],
    iconAnchor: [12, 36],
    popupAnchor: [0, -38],
  });
}

import { getAllComplaints, Complaint } from '../../services/complaints';

export interface IssueMarker {
  id: string;
  title: string;
  category: string;
  status: string;
  priority: string;
  lat: number;
  lon: number;
  address: string;
  locality: string;
}

function complaintToMarker(c: Complaint): IssueMarker {
  // Map complaint status → map-friendly status
  const statusMap: Record<string, string> = {
    'Submitted': 'Open', 'Under Review': 'Open',
    'Assigned': 'In Progress', 'In Progress': 'In Progress',
    'Resolved': 'Resolved', 'Verified': 'Resolved',
    'Rejected': 'Resolved',
  };
  const priorityMap: Record<string, string> = {
    'Critical': 'Critical', 'High': 'High', 'Medium': 'Medium', 'Low': 'Low',
  };
  return {
    id: c.id, title: c.title, category: c.uiCategory,
    status: statusMap[c.status] || 'Open',
    priority: priorityMap[c.priority] || 'Medium',
    lat: c.lat, lon: c.lon, address: c.address, locality: c.locality,
  };
}

export function getIssueMarkers(): IssueMarker[] {
  return getAllComplaints().filter(c => c.lat && c.lon).map(complaintToMarker);
}

// ── Fly-to helper ─────────────────────────────────────────────────────────────
function FlyTo({ lat, lon, zoom = 15 }: { lat: number; lon: number; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lon], zoom, { duration: 1.2 });
  }, [lat, lon, zoom, map]);
  return null;
}

// ── Custom zoom control ───────────────────────────────────────────────────────
function ZoomControl() {
  const map = useMap();
  return (
    <div className="absolute bottom-10 right-4 z-[400] flex flex-col gap-1">
      <button
        onClick={() => map.zoomIn()}
        className="w-8 h-8 bg-white border border-border rounded-t-md flex items-center justify-center hover:bg-gray-50 shadow-sm text-text-primary"
      >
        <Plus className="w-4 h-4" />
      </button>
      <button
        onClick={() => map.zoomOut()}
        className="w-8 h-8 bg-white border border-border rounded-b-md flex items-center justify-center hover:bg-gray-50 shadow-sm text-text-primary border-t-0"
      >
        <Minus className="w-4 h-4" />
      </button>
    </div>
  );
}

// ── Main exported component ───────────────────────────────────────────────────
interface IssueMapProps {
  radiusKm?: number;
  statusFilter?: string[];
  categoryFilter?: string[];
  sortBy?: string;
  focusIssueId?: string | null;
}

export default function IssueMap({
  radiusKm = 2,
  statusFilter = [],
  categoryFilter = [],
  sortBy: _sortBy = 'Nearest',
  focusIssueId = null,
}: IssueMapProps) {
  const navigate = useNavigate();
  const [userPos, setUserPos] = useState<{ lat: number; lon: number } | null>(null);
  const [locationPrompt, setLocationPrompt] = useState(true);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [flyTarget, setFlyTarget] = useState<{ lat: number; lon: number; zoom?: number } | null>(null);

  const handleAllowLocation = useCallback(async () => {
    setGpsLoading(true);
    setGpsError('');
    const result = await getCurrentPosition();
    setGpsLoading(false);
    if (!result.ok) {
      const msgs: Record<string, string> = {
        denied: 'Location permission denied. Using Bengaluru as default.',
        unavailable: 'Location unavailable.',
        timeout: 'Location request timed out.',
        unknown: 'Unknown error.',
      };
      setGpsError(msgs[result.reason]);
      setLocationPrompt(false);
      return;
    }
    setUserPos({ lat: result.lat, lon: result.lon });
    setFlyTarget({ lat: result.lat, lon: result.lon, zoom: 14 });
    setLocationPrompt(false);
  }, []);

  // Load from complaint store
  const allMarkers = getIssueMarkers();

  // Filter issues
  const visibleIssues = allMarkers.filter((issue: IssueMarker) => {
    if (statusFilter.length > 0 && !statusFilter.includes(issue.status)) return false;
    if (categoryFilter.length > 0 && !categoryFilter.includes(issue.category)) return false;
    return true;
  });

  // Focus on specific issue
  const focusIssue = focusIssueId ? allMarkers.find((i: IssueMarker) => i.id === focusIssueId) : null;

  return (
    <div className="relative w-full h-[calc(100vh-3.5rem)] bg-gray-100">
      <MapContainer
        center={[12.9716, 77.5946]}
        zoom={12}
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Fly targets */}
        {flyTarget && <FlyTo lat={flyTarget.lat} lon={flyTarget.lon} zoom={flyTarget.zoom} />}
        {focusIssue && <FlyTo lat={focusIssue.lat} lon={focusIssue.lon} zoom={16} />}

        {/* User location circle */}
        {userPos && (
          <>
            <Marker
              position={[userPos.lat, userPos.lon]}
              icon={L.divIcon({
                className: '',
                html: `<div style="width:14px;height:14px;background:#4CAF50;border:3px solid white;border-radius:50%;box-shadow:0 0 0 3px rgba(76,175,80,0.3)"></div>`,
                iconSize: [14, 14],
                iconAnchor: [7, 7],
              })}
            />
            <Circle
              center={[userPos.lat, userPos.lon]}
              radius={radiusKm * 1000}
              color="#4CAF50"
              fillColor="#4CAF50"
              fillOpacity={0.05}
              weight={1}
            />
          </>
        )}

        {/* Issue markers */}
        {visibleIssues.map((issue) => (
          <Marker
            key={issue.id}
            position={[issue.lat, issue.lon]}
            icon={makeIcon(colorMap[issue.status] || colorMap[issue.priority] || '#F97316')}
          >
            <Popup minWidth={240} maxWidth={280}>
              <div className="p-1">
                <div className="flex items-center gap-2 mb-2">
                  <span
                    style={{ background: colorMap[issue.status] }}
                    className="text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider"
                  >
                    {issue.status}
                  </span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider">{issue.category}</span>
                </div>
                <h3 className="text-sm font-bold text-gray-900 leading-tight mb-1">{issue.title}</h3>
                <p className="text-xs text-gray-500 mb-3">{issue.locality}, {issue.address}</p>
                <button
                  onClick={() => navigate(`/issues/${issue.id}`)}
                  className="w-full bg-primary text-white text-xs font-bold py-1.5 rounded-full hover:bg-primary-hover transition-colors"
                >
                  View Details
                </button>
              </div>
            </Popup>
          </Marker>
        ))}

        <ZoomControl />
      </MapContainer>

      {/* GPS prompt */}
      {locationPrompt && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-[500]">
          <div className="bg-white rounded-xl shadow-lg border border-border px-5 py-4 flex flex-col items-center text-center min-w-[260px]">
            <p className="text-[13px] font-medium text-text-primary mb-3">
              Enable location to see issues near you
            </p>
            {gpsError && (
              <p className="text-[11px] text-critical mb-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {gpsError}
              </p>
            )}
            <button
              onClick={handleAllowLocation}
              disabled={gpsLoading}
              className="bg-primary hover:bg-primary-hover disabled:opacity-60 text-white px-6 py-2 rounded-full text-sm font-medium w-full flex items-center justify-center gap-2 transition-colors"
            >
              {gpsLoading
                ? <><Loader className="w-4 h-4 animate-spin" /> Detecting…</>
                : <><Crosshair className="w-4 h-4" /> Allow Location</>
              }
            </button>
            <button
              onClick={() => setLocationPrompt(false)}
              className="mt-2 text-[11px] text-text-secondary hover:text-text-primary"
            >
              Skip for now
            </button>
          </div>
        </div>
      )}

      {/* Issue count badge */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-[400]">
        <div className="bg-white border border-border rounded-full px-4 py-1.5 shadow-sm text-[12px] font-medium text-text-secondary">
          {visibleIssues.length} issue{visibleIssues.length !== 1 ? 's' : ''} visible
        </div>
      </div>
    </div>
  );
}

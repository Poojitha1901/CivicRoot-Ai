// ── CivicRoot AI — Complaint Data Store ──────────────────────────────────────
// LocalStorage-backed development store that mirrors the eventual FastAPI model.
// This keeps the UI functional in Arena while preserving a backend-friendly shape.

export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Awaiting Verification'
  | 'Verified'
  | 'Rejected';

export interface StatusHistoryItem {
  status: ComplaintStatus;
  at: string;
  by?: string;
  note?: string;
}

export interface ResolutionEvidence {
  imageUrl?: string;
  remarks?: string;
  submittedAt?: string;
  submittedBy?: string;
  verificationRemarks?: string;
  verifiedAt?: string;
  verifiedBy?: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;        // AI category name
  uiCategory: string;      // UI-facing category
  severity: string;
  severityValue: number;
  status: ComplaintStatus;
  priority: string;
  priorityScore: number;
  department: string;
  lat: number;
  lon: number;
  address: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  imageUrl: string;
  reportedBy: string;
  reportedAt: string;
  confirmations: number;
  comments: number;
  linkedReports: number;
  underlyingIssueId: string | null;
  aiPredictedCategory: string;
  aiScore: number;
  resolution?: ResolutionEvidence;
  statusHistory: StatusHistoryItem[];
}

const now = Date.now();

const SEED_COMPLAINTS: Complaint[] = [
  {
    id: 'CR-001',
    title: 'Surface water pooling near drainage cover',
    description: 'Large puddle forming consistently after rain, covering half the pavement.',
    category: 'Drainage / Sewage',
    uiCategory: 'Drainage',
    severity: 'Medium',
    severityValue: 0.42,
    status: 'Submitted',
    priority: 'High',
    priorityScore: 62,
    department: 'Drainage & Sewage',
    lat: 12.9716,
    lon: 77.5946,
    address: 'MG Road, Shivajinagar',
    locality: 'Shivajinagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560001',
    imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=600',
    reportedBy: '3',
    reportedAt: new Date(now - 30 * 86400000).toISOString(),
    confirmations: 3,
    comments: 4,
    linkedReports: 2,
    underlyingIssueId: 'UI-001',
    aiPredictedCategory: 'Drainage / Sewage',
    aiScore: 0.29,
    statusHistory: [
      { status: 'Submitted', at: new Date(now - 30 * 86400000).toISOString(), by: '3' },
    ],
  },
  {
    id: 'CR-002',
    title: 'Deep pothole causing accidents on Residency Road',
    description: 'A large pothole has formed in the middle of the road causing two-wheeler accidents.',
    category: 'Pothole / Road Damage',
    uiCategory: 'Roads / Potholes',
    severity: 'Critical',
    severityValue: 0.85,
    status: 'In Progress',
    priority: 'Critical',
    priorityScore: 88,
    department: 'Roads & Infrastructure',
    lat: 12.9741,
    lon: 77.6101,
    address: 'Residency Road',
    locality: 'Richmond Town',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560025',
    imageUrl: 'https://images.unsplash.com/photo-1591768793355-74d04bb6c5b3?auto=format&fit=crop&q=80&w=600',
    reportedBy: '3',
    reportedAt: new Date(now - 2 * 3600000).toISOString(),
    confirmations: 7,
    comments: 12,
    linkedReports: 4,
    underlyingIssueId: 'UI-002',
    aiPredictedCategory: 'Pothole / Road Damage',
    aiScore: 0.31,
    statusHistory: [
      { status: 'Submitted', at: new Date(now - 5 * 86400000).toISOString(), by: '3' },
      { status: 'Under Review', at: new Date(now - 4 * 86400000).toISOString(), by: '2' },
      { status: 'Assigned', at: new Date(now - 3 * 86400000).toISOString(), by: '2' },
      { status: 'In Progress', at: new Date(now - 2 * 86400000).toISOString(), by: '2' },
    ],
  },
  {
    id: 'CR-003',
    title: 'Garbage pile near Lalbagh bus stop',
    description: 'Waste has accumulated for over a week near the bus stop. Strong smell.',
    category: 'Garbage / Waste',
    uiCategory: 'Garbage',
    severity: 'High',
    severityValue: 0.65,
    status: 'Assigned',
    priority: 'Medium',
    priorityScore: 48,
    department: 'Sanitation',
    lat: 12.9634,
    lon: 77.5855,
    address: 'Lalbagh Main Road',
    locality: 'Mavalli',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560004',
    imageUrl: 'https://images.unsplash.com/photo-1604187351574-c75ca79f5807?auto=format&fit=crop&q=80&w=600',
    reportedBy: '3',
    reportedAt: new Date(now - 5 * 86400000).toISOString(),
    confirmations: 5,
    comments: 3,
    linkedReports: 1,
    underlyingIssueId: 'UI-003',
    aiPredictedCategory: 'Garbage / Waste',
    aiScore: 0.30,
    statusHistory: [
      { status: 'Submitted', at: new Date(now - 5 * 86400000).toISOString(), by: '3' },
      { status: 'Assigned', at: new Date(now - 4 * 86400000).toISOString(), by: '2' },
    ],
  },
  {
    id: 'CR-004',
    title: 'Broken streetlight — road completely dark at night',
    description: 'Streetlight on Indiranagar 100ft Road near 12th Main is not functioning for 2 weeks.',
    category: 'Streetlight / Electricity',
    uiCategory: 'Electricity / Streetlights',
    severity: 'Medium',
    severityValue: 0.40,
    status: 'Submitted',
    priority: 'High',
    priorityScore: 60,
    department: 'Electricity',
    lat: 12.9780,
    lon: 77.6408,
    address: '100ft Road, 12th Main',
    locality: 'Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?auto=format&fit=crop&q=80&w=600',
    reportedBy: '3',
    reportedAt: new Date(now - 14 * 86400000).toISOString(),
    confirmations: 2,
    comments: 1,
    linkedReports: 0,
    underlyingIssueId: null,
    aiPredictedCategory: 'Streetlight / Electricity',
    aiScore: 0.27,
    statusHistory: [
      { status: 'Submitted', at: new Date(now - 14 * 86400000).toISOString(), by: '3' },
    ],
  },
  {
    id: 'CR-005',
    title: 'Sewage overflow blocking entire footpath',
    description: 'Sewage water overflowing from manhole in BTM 2nd Stage. Pedestrians forced onto road.',
    category: 'Drainage / Sewage',
    uiCategory: 'Drainage',
    severity: 'High',
    severityValue: 0.72,
    status: 'Awaiting Verification',
    priority: 'Critical',
    priorityScore: 78,
    department: 'Drainage & Sewage',
    lat: 12.9279,
    lon: 77.6271,
    address: 'BTM 2nd Stage, 16th Main',
    locality: 'BTM Layout',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560076',
    imageUrl: 'https://images.unsplash.com/photo-1584463699033-0fa3ae1aa504?auto=format&fit=crop&q=80&w=600',
    reportedBy: '3',
    reportedAt: new Date(now - 60 * 86400000).toISOString(),
    confirmations: 11,
    comments: 8,
    linkedReports: 3,
    underlyingIssueId: 'UI-001',
    aiPredictedCategory: 'Drainage / Sewage',
    aiScore: 0.32,
    resolution: {
      imageUrl: 'https://images.unsplash.com/photo-1520333789090-1afc82db536a?auto=format&fit=crop&q=80&w=600',
      remarks: 'Blocked drain cleared and surrounding footpath washed.',
      submittedAt: new Date(now - 2 * 86400000).toISOString(),
      submittedBy: '2',
    },
    statusHistory: [
      { status: 'Submitted', at: new Date(now - 60 * 86400000).toISOString(), by: '3' },
      { status: 'Assigned', at: new Date(now - 55 * 86400000).toISOString(), by: '2' },
      { status: 'In Progress', at: new Date(now - 20 * 86400000).toISOString(), by: '2' },
      { status: 'Resolved', at: new Date(now - 3 * 86400000).toISOString(), by: '2', note: 'Repair completed' },
      { status: 'Awaiting Verification', at: new Date(now - 2 * 86400000).toISOString(), by: '2', note: 'Resolution evidence submitted' },
    ],
  },
  {
    id: 'CR-006',
    title: 'Traffic signal malfunctioning at Hebbal Flyover',
    description: 'Signal stuck on green for all directions during peak hours. Very dangerous.',
    category: 'Traffic Signal',
    uiCategory: 'Traffic Signals',
    severity: 'Critical',
    severityValue: 0.90,
    status: 'In Progress',
    priority: 'Critical',
    priorityScore: 92,
    department: 'Traffic',
    lat: 13.0067,
    lon: 77.5921,
    address: 'Hebbal Flyover Junction',
    locality: 'Hebbal',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560024',
    imageUrl: 'https://images.unsplash.com/photo-1579547945413-497e1b99dac0?auto=format&fit=crop&q=80&w=600',
    reportedBy: '3',
    reportedAt: new Date(now - 1 * 86400000).toISOString(),
    confirmations: 15,
    comments: 20,
    linkedReports: 5,
    underlyingIssueId: 'UI-004',
    aiPredictedCategory: 'Traffic Signal',
    aiScore: 0.29,
    statusHistory: [
      { status: 'Submitted', at: new Date(now - 1 * 86400000).toISOString(), by: '3' },
      { status: 'Assigned', at: new Date(now - 20 * 3600000).toISOString(), by: '2' },
      { status: 'In Progress', at: new Date(now - 8 * 3600000).toISOString(), by: '2' },
    ],
  },
];

const STORAGE_KEY = 'civicroot_complaints';

function normalizeComplaints(list: Complaint[]): Complaint[] {
  return list.map((c) => ({
    ...c,
    resolution: c.resolution || {},
    statusHistory: c.statusHistory || [{ status: c.status, at: c.reportedAt, by: c.reportedBy }],
  }));
}

function loadFromStorage(): Complaint[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeComplaints(JSON.parse(raw));
  } catch {
    // ignore parse errors
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_COMPLAINTS));
  return normalizeComplaints([...SEED_COMPLAINTS]);
}

function saveToStorage(complaints: Complaint[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
}

export function getAllComplaints(): Complaint[] {
  return loadFromStorage();
}

export function getComplaintById(id: string): Complaint | undefined {
  return loadFromStorage().find((c) => c.id === id);
}

export function getComplaintsByUser(userId: string): Complaint[] {
  return loadFromStorage().filter((c) => c.reportedBy === userId);
}

export function addComplaint(
  data: Omit<Complaint, 'id' | 'reportedAt' | 'confirmations' | 'comments' | 'linkedReports' | 'underlyingIssueId' | 'statusHistory'>,
): Complaint {
  const complaints = loadFromStorage();
  const newId = `CR-${String(complaints.length + 1).padStart(3, '0')}`;
  const nowIso = new Date().toISOString();
  const complaint: Complaint = {
    ...data,
    id: newId,
    reportedAt: nowIso,
    confirmations: 0,
    comments: 0,
    linkedReports: 0,
    underlyingIssueId: null,
    resolution: {},
    statusHistory: [{ status: data.status, at: nowIso, by: data.reportedBy }],
  };
  complaints.unshift(complaint);
  saveToStorage(complaints);
  return complaint;
}

export function updateComplaintStatus(
  id: string,
  status: ComplaintStatus,
  by?: string,
  note?: string,
): Complaint | undefined {
  const complaints = loadFromStorage();
  const idx = complaints.findIndex((c) => c.id === id);
  if (idx === -1) return undefined;
  complaints[idx].status = status;
  complaints[idx].statusHistory.push({ status, at: new Date().toISOString(), by, note });
  saveToStorage(complaints);
  return complaints[idx];
}

export function confirmComplaint(id: string): number {
  const complaints = loadFromStorage();
  const idx = complaints.findIndex((c) => c.id === id);
  if (idx === -1) return 0;
  complaints[idx].confirmations += 1;
  saveToStorage(complaints);
  return complaints[idx].confirmations;
}

export function submitResolutionEvidence(
  id: string,
  imageUrl: string,
  remarks: string,
  officerId: string,
): Complaint | undefined {
  const complaints = loadFromStorage();
  const idx = complaints.findIndex((c) => c.id === id);
  if (idx === -1) return undefined;
  complaints[idx].resolution = {
    ...(complaints[idx].resolution || {}),
    imageUrl,
    remarks,
    submittedAt: new Date().toISOString(),
    submittedBy: officerId,
  };
  complaints[idx].status = 'Awaiting Verification';
  complaints[idx].statusHistory.push({
    status: 'Awaiting Verification',
    at: new Date().toISOString(),
    by: officerId,
    note: 'Resolution evidence submitted',
  });
  saveToStorage(complaints);
  return complaints[idx];
}

export function verifyResolution(
  id: string,
  adminId: string,
  remarks?: string,
): Complaint | undefined {
  const complaints = loadFromStorage();
  const idx = complaints.findIndex((c) => c.id === id);
  if (idx === -1) return undefined;
  complaints[idx].status = 'Verified';
  complaints[idx].resolution = {
    ...(complaints[idx].resolution || {}),
    verifiedAt: new Date().toISOString(),
    verifiedBy: adminId,
    verificationRemarks: remarks || 'Verified and closed',
  };
  complaints[idx].statusHistory.push({
    status: 'Verified',
    at: new Date().toISOString(),
    by: adminId,
    note: remarks || 'Verified and closed',
  });
  saveToStorage(complaints);
  return complaints[idx];
}

export function rejectVerification(
  id: string,
  adminId: string,
  reason: string,
): Complaint | undefined {
  const complaints = loadFromStorage();
  const idx = complaints.findIndex((c) => c.id === id);
  if (idx === -1) return undefined;
  complaints[idx].status = 'In Progress';
  complaints[idx].resolution = {
    ...(complaints[idx].resolution || {}),
    verificationRemarks: reason,
  };
  complaints[idx].statusHistory.push({
    status: 'In Progress',
    at: new Date().toISOString(),
    by: adminId,
    note: `Verification rejected: ${reason}`,
  });
  saveToStorage(complaints);
  return complaints[idx];
}

export function getStats() {
  const all = loadFromStorage();
  return {
    total: all.length,
    open: all.filter((c) => ['Submitted', 'Under Review'].includes(c.status)).length,
    inProgress: all.filter((c) => ['Assigned', 'In Progress', 'Awaiting Verification'].includes(c.status)).length,
    resolved: all.filter((c) => ['Resolved', 'Verified'].includes(c.status)).length,
    critical: all.filter((c) => c.priority === 'Critical').length,
    awaitingVerification: all.filter((c) => c.status === 'Awaiting Verification').length,
  };
}

export function getByLocality(): Record<string, number> {
  const all = loadFromStorage();
  const map: Record<string, number> = {};
  all.forEach((c) => {
    map[c.locality] = (map[c.locality] || 0) + 1;
  });
  return map;
}

export function getAwaitingVerification(): Complaint[] {
  return loadFromStorage().filter((c) => c.status === 'Awaiting Verification');
}

export function getDepartmentSummary(): Record<string, number> {
  return loadFromStorage().reduce((acc, c) => {
    acc[c.department] = (acc[c.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
}

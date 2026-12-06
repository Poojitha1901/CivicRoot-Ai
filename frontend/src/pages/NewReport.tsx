import { useState, useCallback } from 'react';
import {
  Upload, CheckCircle, X, AlertCircle, ArrowRight, Brain,
  ChevronDown, ChevronUp, Building2, Shield, BarChart3,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LocationPicker from '../components/location/LocationPicker';
import { haversineDistance } from '../utils/geo';
import { analyzeImage, AIPredictionResult, AI_TO_UI_CATEGORY, getDepartment } from '../services/ai';
import { addComplaint, getAllComplaints } from '../services/complaints';
import { useAuth } from '../hooks/useAuth';

const UI_CATEGORIES = [
  'Roads / Potholes', 'Garbage', 'Water Supply', 'Drainage',
  'Electricity / Streetlights', 'Footpaths', 'Traffic Signals', 'Other',
];
const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

interface ConfirmedLocation {
  lat: number; lon: number; address: string;
  locality: string; city: string; state: string; pincode: string;
}

export default function NewReport() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [severity, setSeverity] = useState('');
  const [hasImage, setHasImage] = useState(false);
  const [aiResult, setAiResult] = useState<AIPredictionResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showAiAlts, setShowAiAlts] = useState(false);
  const [confirmedLoc, setConfirmedLoc] = useState<ConfirmedLocation | null>(null);
  const [duplicates, setDuplicates] = useState<any[]>([]);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submittedId, setSubmittedId] = useState('');

  const handleImageUpload = useCallback(async () => {
    setHasImage(true);
    setAiLoading(true);
    setAiResult(null);
    try {
      const result = await analyzeImage(null, 'civic-issue-' + Date.now());
      setAiResult(result);
      if (!category) setCategory(AI_TO_UI_CATEGORY[result.topCategory] || 'Other');
      if (!severity) setSeverity(result.severityLabel);
    } catch {
      setAiResult({ status: 'error', errorMessage: 'AI analysis failed. Please select a category manually.' } as any);
    }
    setAiLoading(false);
  }, [category, severity]);

  const handleLocationConfirmed = useCallback((loc: ConfirmedLocation) => {
    setConfirmedLoc(loc);
    if (category) {
      const existing = getAllComplaints().map((c) => ({
        id: c.id, lat: c.lat, lon: c.lon, category: c.uiCategory, title: c.title, imageUrl: c.imageUrl,
      }));
      setDuplicates(existing.filter(c => c.category === category && haversineDistance(loc.lat, loc.lon, c.lat, c.lon) <= 50));
    }
  }, [category]);

  const handleCategoryChange = (c: string) => {
    setCategory(c);
    if (confirmedLoc) {
      const existing = getAllComplaints().map((x) => ({
        id: x.id, lat: x.lat, lon: x.lon, category: x.uiCategory, title: x.title, imageUrl: x.imageUrl,
      }));
      setDuplicates(existing.filter(x => x.category === c && haversineDistance(confirmedLoc.lat, confirmedLoc.lon, x.lat, x.lon) <= 50));
    }
  };

  const canSubmit = hasImage && title.trim() && category && severity && confirmedLoc;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!confirmedLoc) return setSubmitError('Please confirm a location before submitting.');
    if (!title.trim()) return setSubmitError('Please enter an issue title.');
    if (!category) return setSubmitError('Please select a category.');
    if (!severity) return setSubmitError('Please select a severity level.');

    const aiCat = aiResult?.topCategory || 'Other Civic Issue';
    const complaint = addComplaint({
      title, description, category: aiCat, uiCategory: category,
      severity, severityValue: aiResult?.severityValue || 0.5,
      status: 'Submitted',
      priority: aiResult?.priorityLevel || 'Medium',
      priorityScore: aiResult?.priorityScore || 35,
      department: aiResult?.topDepartment || getDepartment(aiCat),
      lat: confirmedLoc.lat, lon: confirmedLoc.lon,
      address: confirmedLoc.address, locality: confirmedLoc.locality,
      city: confirmedLoc.city, state: confirmedLoc.state, pincode: confirmedLoc.pincode,
      imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=600',
      reportedBy: user?.id || 'guest',
      aiPredictedCategory: aiCat, aiScore: aiResult?.topScore || 0,
    });
    setSubmittedId(complaint.id);
    setSubmitted(true);
    setTimeout(() => navigate(`/issues/${complaint.id}`), 1500);
  };

  if (submitted) {
    return (
      <div className="min-h-[calc(100vh-52px)] flex items-center justify-center bg-[#F7F8FA]">
        <div className="bg-white border border-border rounded-2xl p-10 flex flex-col items-center text-center max-w-xs">
          <div className="w-12 h-12 bg-primary-pale rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-6 h-6 text-primary" />
          </div>
          <p className="text-base font-semibold text-text-primary mb-1">Report Submitted</p>
          <p className="text-sm text-text-secondary mb-1">Complaint ID</p>
          <p className="text-sm font-mono font-bold text-primary">{submittedId}</p>
          <p className="text-xs text-text-muted mt-3">Redirecting…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F8FA] min-h-[calc(100vh-52px)] py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-text-primary">Report a Civic Issue</h1>
          <p className="text-sm text-text-secondary mt-1">
            Upload a photograph — CivicRoot AI will predict the category, estimate severity and suggest the responsible department.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* ── Step 1: Photo ─────────────────────────────────────────────── */}
          <div className="bg-white border border-border rounded-xl p-5">
            <h2 className="text-[13px] font-semibold text-text-primary mb-4 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">1</span>
              Upload photograph
            </h2>

            {!hasImage ? (
              <button
                type="button"
                onClick={handleImageUpload}
                className="w-full h-40 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-3 hover:border-primary hover:bg-primary-pale/40 transition-all group"
              >
                <div className="w-10 h-10 rounded-full bg-gray-100 group-hover:bg-primary-pale flex items-center justify-center transition-colors">
                  <Upload className="w-5 h-5 text-text-muted group-hover:text-primary" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-text-primary">Click to upload</p>
                  <p className="text-xs text-text-muted mt-0.5">JPG, JPEG, PNG</p>
                </div>
              </button>
            ) : (
              <div className="relative h-48 rounded-xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=800"
                  alt="Uploaded issue"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => { setHasImage(false); setAiResult(null); }}
                  className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm text-text-primary text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1 hover:bg-white"
                >
                  <X className="w-3 h-3" /> Remove
                </button>
              </div>
            )}

            {/* ── AI Analysis Result ───────────────────────────────────── */}
            {hasImage && (
              <div className="mt-4">
                {aiLoading && (
                  <div className="border border-border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-pale flex items-center justify-center shrink-0">
                      <Brain className="w-4 h-4 text-primary animate-pulse" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-text-primary">Analysing image…</p>
                      <p className="text-xs text-text-secondary mt-0.5">CLIP is comparing against 10 civic issue categories</p>
                      <div className="mt-2 h-1 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full w-2/3 animate-pulse" />
                      </div>
                    </div>
                  </div>
                )}

                {aiResult && aiResult.status !== 'error' && !aiLoading && (
                  <div className="border border-border rounded-xl overflow-hidden">
                    {/* Header */}
                    <div className="px-4 py-3 bg-gray-50 border-b border-border flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Brain className="w-4 h-4 text-primary" />
                        <span className="text-[13px] font-semibold text-text-primary">AI Image Analysis</span>
                        {aiResult.status === 'uncertain' && (
                          <span className="text-[10px] font-semibold text-warning bg-warning-pale px-2 py-0.5 rounded-full border border-orange-200">Low confidence</span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-text-muted">sim {aiResult.topScore.toFixed(3)}</span>
                    </div>

                    {/* Predicted category */}
                    <div className="px-4 py-4 border-b border-border">
                      <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1">Predicted category</p>
                      <div className="flex items-center justify-between">
                        <p className="text-base font-bold text-text-primary">{aiResult.topCategory}</p>
                        <div className="flex items-center gap-1.5 text-primary text-xs font-medium">
                          <Building2 className="w-3.5 h-3.5" />
                          {aiResult.topDepartment}
                        </div>
                      </div>
                      {aiResult.status === 'uncertain' && (
                        <p className="text-xs text-warning mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Similarity is low — please verify or select the correct category below.
                        </p>
                      )}
                    </div>

                    {/* Severity + Priority */}
                    <div className="grid grid-cols-2 divide-x divide-border">
                      <div className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                          <Shield className="w-3 h-3" /> Severity
                        </div>
                        <span className={`text-sm font-bold
                          ${aiResult.severityLabel === 'Critical' ? 'text-critical' :
                            aiResult.severityLabel === 'High' ? 'text-warning' :
                            aiResult.severityLabel === 'Medium' ? 'text-warning' : 'text-primary'}`}>
                          {aiResult.severityLabel}
                        </span>
                        <p className="text-[11px] text-text-muted mt-1 leading-relaxed">{aiResult.severityExplanation}</p>
                      </div>
                      <div className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                          <BarChart3 className="w-3 h-3" /> Priority score
                        </div>
                        <span className={`text-sm font-bold ${aiResult.priorityLevel === 'Critical' ? 'text-critical' : aiResult.priorityLevel === 'High' ? 'text-warning' : 'text-text-primary'}`}>
                          {aiResult.priorityLevel} <span className="font-mono text-xs text-text-muted">({aiResult.priorityScore} pts)</span>
                        </span>
                        <p className="text-[11px] text-text-muted mt-1 font-mono">
                          {aiResult.priorityBreakdown.baseCategoryScore} base · +{aiResult.priorityBreakdown.severityContribution} sev · +{aiResult.priorityBreakdown.hazardBonus} hazard
                        </p>
                      </div>
                    </div>

                    {/* Alternatives toggle */}
                    <div className="px-4 py-3 border-t border-border">
                      <button
                        type="button"
                        onClick={() => setShowAiAlts(!showAiAlts)}
                        className="flex items-center gap-1.5 text-[12px] font-medium text-text-secondary hover:text-text-primary transition-colors"
                      >
                        {showAiAlts ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        {showAiAlts ? 'Hide' : 'Show'} alternative predictions
                      </button>
                      {showAiAlts && (
                        <div className="mt-3 space-y-2">
                          {aiResult.predictions.slice(1, 5).map((p) => (
                            <div key={p.category} className="flex items-center gap-3">
                              <div className="flex-1 text-xs text-text-secondary truncate">{p.category}</div>
                              <div className="w-24 h-1 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-gray-300 rounded-full" style={{ width: `${(p.score / (aiResult.topScore || 1)) * 100}%` }} />
                              </div>
                              <span className="text-[11px] font-mono text-text-muted w-10 text-right">{p.score.toFixed(3)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {aiResult?.status === 'error' && !aiLoading && (
                  <div className="border border-red-100 bg-critical-pale rounded-xl p-4 flex items-start gap-2 text-sm text-critical">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    {aiResult.errorMessage || 'AI analysis unavailable.'}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Step 2: Location ───────────────────────────────────────── */}
          <div className="bg-white border border-border rounded-xl p-5">
            <h2 className="text-[13px] font-semibold text-text-primary mb-1 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">2</span>
              Issue location
            </h2>
            <p className="text-xs text-text-muted mb-4 ml-7">Select the physical location of the problem — not necessarily your current GPS position.</p>
            <LocationPicker onConfirm={handleLocationConfirmed} />
          </div>

          {/* ── Step 3: Details ────────────────────────────────────────── */}
          <div className="bg-white border border-border rounded-xl p-5 space-y-4">
            <h2 className="text-[13px] font-semibold text-text-primary flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">3</span>
              Issue details
            </h2>

            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1.5">Title <span className="text-critical">*</span></label>
              <input
                type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-primary transition-colors"
                placeholder="Short description of the problem"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-text-secondary">Category <span className="text-critical">*</span></label>
                {aiResult && category === (AI_TO_UI_CATEGORY[aiResult.topCategory] || 'Other') && (
                  <span className="text-[11px] text-primary font-medium flex items-center gap-1"><Brain className="w-3 h-3" /> AI suggested</span>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
                {UI_CATEGORIES.map((c) => (
                  <button
                    key={c} type="button" onClick={() => handleCategoryChange(c)}
                    className={`text-xs font-medium px-2.5 py-2 rounded-lg border transition-colors text-left
                      ${category === c ? 'bg-primary text-white border-primary' : 'border-border text-text-secondary hover:bg-gray-50 hover:border-gray-300'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1.5">Description</label>
              <textarea
                rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-primary transition-colors resize-none"
                placeholder="Additional details about the issue…"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-text-secondary">Severity <span className="text-critical">*</span></label>
                {aiResult && severity === aiResult.severityLabel && (
                  <span className="text-[11px] text-primary font-medium flex items-center gap-1"><Brain className="w-3 h-3" /> AI suggested</span>
                )}
              </div>
              <div className="flex gap-1.5">
                {SEVERITIES.map((s) => (
                  <button
                    key={s} type="button" onClick={() => setSeverity(s)}
                    className={`flex-1 text-xs font-semibold py-2 rounded-lg border transition-colors
                      ${severity === s
                        ? s === 'Critical' ? 'bg-critical text-white border-critical'
                          : s === 'High' ? 'bg-warning text-white border-warning'
                          : s === 'Medium' ? 'bg-yellow-400 text-white border-yellow-400'
                          : 'bg-primary text-white border-primary'
                        : 'border-border text-text-secondary hover:bg-gray-50'
                      }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Duplicate warning ──────────────────────────────────────── */}
          {duplicates.length > 0 && (
            <div className="border border-orange-200 bg-warning-pale rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-warning shrink-0" />
                <p className="text-sm font-semibold text-warning">
                  {duplicates.length} similar report{duplicates.length > 1 ? 's' : ''} found nearby
                </p>
              </div>
              <div className="space-y-2">
                {duplicates.map((d: any) => (
                  <div key={d.id} className="bg-white border border-orange-100 rounded-lg p-3 flex items-center gap-3">
                    <img src={d.imageUrl || ''} className="w-12 h-12 rounded-lg object-cover shrink-0 bg-gray-100" alt="" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{d.title || `Issue #${d.id}`}</p>
                      <p className="text-xs text-text-muted">{d.category} · {confirmedLoc ? `~${Math.round(haversineDistance(confirmedLoc.lat, confirmedLoc.lon, d.lat, d.lon))} m away` : ''}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/issues/${d.id}`)}
                      className="text-xs font-semibold text-info border border-blue-200 px-2.5 py-1.5 rounded-lg hover:bg-info-pale flex items-center gap-1 shrink-0"
                    >
                      View <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <p className="text-xs text-text-secondary mt-3">Your issue might be different — you can still submit a new report.</p>
            </div>
          )}

          {/* ── Submit ─────────────────────────────────────────────────── */}
          <div className="bg-white border border-border rounded-xl p-5">
            <h2 className="text-[13px] font-semibold text-text-primary mb-4 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">4</span>
              Review & submit
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-5 text-sm">
              {[
                ['Title', title || '—'],
                ['Category', category || '—'],
                ['Severity', severity || '—'],
                ['AI Category', aiResult?.topCategory || '—'],
                ['Department', aiResult?.topDepartment || '—'],
                ['Priority', aiResult ? `${aiResult.priorityLevel} (${aiResult.priorityScore})` : '—'],
                ...(confirmedLoc ? [
                  ['Coordinates', `${confirmedLoc.lat.toFixed(4)}, ${confirmedLoc.lon.toFixed(4)}`],
                  ['Locality', confirmedLoc.locality || '—'],
                  ['City', confirmedLoc.city || '—'],
                ] : []),
              ].map(([label, val]) => (
                <div key={label} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-1">{label}</p>
                  <p className="text-xs font-medium text-text-primary truncate">{val}</p>
                </div>
              ))}
            </div>

            {submitError && (
              <div className="mb-4 border border-red-100 bg-critical-pale text-critical text-sm rounded-lg px-3 py-2.5 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />{submitError}
              </div>
            )}
            {!confirmedLoc && (
              <div className="mb-4 border border-orange-200 bg-warning-pale text-warning text-xs rounded-lg px-3 py-2.5 flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                You must confirm a location before submitting.
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!canSubmit}
                className="bg-primary hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Submit Report
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}

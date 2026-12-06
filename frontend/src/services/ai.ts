// ─── CivicRoot AI — Category Prediction & Severity Assessment ────────────────
// This module simulates the CLIP-based classification pipeline described in
// grievance_ai.py. When the FastAPI backend is online and the CLIP model is
// integrated, replace the local simulation with actual API calls.

export interface CategoryPrediction {
  category: string;
  score: number;           // CLIP cosine similarity (0–1), NOT a probability
  department: string;
}

export interface AIPredictionResult {
  status: 'loading' | 'success' | 'error' | 'uncertain';
  predictions: CategoryPrediction[];
  topCategory: string;
  topScore: number;
  topDepartment: string;
  severityValue: number;   // 0–1
  severityLabel: string;   // Low / Medium / High / Critical
  severityExplanation: string;
  priorityScore: number;
  priorityLevel: string;
  priorityBreakdown: {
    baseCategoryScore: number;
    severityContribution: number;
    hazardBonus: number;
    countBonus: number;
  };
  errorMessage?: string;
}

// ── Category → CLIP text descriptions (mirrors grievance_ai.py) ──────────────
const CATEGORY_PROMPTS: Record<string, string[]> = {
  'Pothole / Road Damage':       ['a large pothole on a road', 'damaged road surface with holes', 'broken asphalt on a street'],
  'Garbage / Waste':             ['a pile of garbage on the street', 'accumulated waste and litter', 'overflowing trash bin on road'],
  'Water Leakage / Supply':      ['water leaking from a pipe on the road', 'a burst water pipe flooding the street', 'puddle from broken water supply'],
  'Drainage / Sewage':           ['sewage overflowing on the road', 'blocked drain with standing water', 'drainage cover broken or flooded'],
  'Streetlight / Electricity':   ['a broken or non-functional streetlight', 'dark street with no lighting at night', 'exposed electrical wires on a pole'],
  'Broken Footpath':             ['damaged sidewalk or footpath', 'broken pavement tiles on a walkway', 'cracked footpath with debris'],
  'Traffic Signal':              ['a malfunctioning traffic signal', 'broken traffic light at intersection', 'traffic signal showing wrong colour'],
  'Fallen Tree / Branch':        ['a fallen tree blocking the road', 'broken tree branch on a sidewalk', 'uprooted tree after a storm'],
  'Damaged Public Property':     ['vandalised public bench or structure', 'broken bus stop shelter', 'damaged public playground equipment'],
  'Other Civic Issue':           ['a civic problem in an urban area', 'municipal infrastructure issue on a road', 'general urban maintenance problem'],
};

const CATEGORY_DEPARTMENTS: Record<string, string> = {
  'Pothole / Road Damage':     'Roads & Infrastructure',
  'Garbage / Waste':           'Sanitation',
  'Water Leakage / Supply':    'Water Supply',
  'Drainage / Sewage':         'Drainage & Sewage',
  'Streetlight / Electricity': 'Electricity',
  'Broken Footpath':           'Roads & Infrastructure',
  'Traffic Signal':            'Traffic',
  'Fallen Tree / Branch':      'Parks & Horticulture',
  'Damaged Public Property':   'Public Works',
  'Other Civic Issue':         'General Administration',
};

const BASE_CATEGORY_SCORES: Record<string, number> = {
  'Pothole / Road Damage': 30,
  'Garbage / Waste': 20,
  'Water Leakage / Supply': 25,
  'Drainage / Sewage': 35,
  'Streetlight / Electricity': 25,
  'Broken Footpath': 20,
  'Traffic Signal': 30,
  'Fallen Tree / Branch': 35,
  'Damaged Public Property': 15,
  'Other Civic Issue': 10,
};

const HAZARD_CATEGORIES = new Set([
  'Drainage / Sewage', 'Fallen Tree / Branch', 'Streetlight / Electricity',
  'Pothole / Road Damage', 'Traffic Signal',
]);

// ── Map UI categories to AI categories ───────────────────────────────────────
export const UI_TO_AI_CATEGORY: Record<string, string> = {
  'Roads / Potholes': 'Pothole / Road Damage',
  'Garbage': 'Garbage / Waste',
  'Water Supply': 'Water Leakage / Supply',
  'Drainage': 'Drainage / Sewage',
  'Electricity / Streetlights': 'Streetlight / Electricity',
  'Footpaths': 'Broken Footpath',
  'Traffic Signals': 'Traffic Signal',
  'Other': 'Other Civic Issue',
};

export const AI_TO_UI_CATEGORY: Record<string, string> = Object.fromEntries(
  Object.entries(UI_TO_AI_CATEGORY).map(([k, v]) => [v, k])
);

// ── Simulated CLIP classification ────────────────────────────────────────────
// When backend is running: POST /api/analyze-image with FormData
// Until then, we simulate reasonable prediction behaviour.

function simulateCLIPScores(imageHint: string): Record<string, number> {
  // Deterministic simulation based on a hash of the hint string
  const seed = imageHint.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
  const categories = Object.keys(CATEGORY_PROMPTS);
  const scores: Record<string, number> = {};

  // Create base scores that look like real CLIP similarities (0.18–0.32 range)
  categories.forEach((cat, i) => {
    const base = 0.18 + (Math.sin(seed + i * 7) + 1) * 0.04;
    scores[cat] = parseFloat(base.toFixed(4));
  });

  // Boost one category to simulate a confident prediction
  const topIdx = seed % categories.length;
  scores[categories[topIdx]] = parseFloat((0.28 + (Math.sin(seed) + 1) * 0.04).toFixed(4));

  return scores;
}

function computeSeverity(topCategory: string, seed: number): {
  value: number; label: string; explanation: string;
} {
  // Simulate severity: 0 × P(mild) + 0.5 × P(moderate) + 1 × P(severe)
  const mild = 0.3 + Math.sin(seed * 3) * 0.15;
  const severe = 0.15 + Math.cos(seed * 2) * 0.1;
  const moderate = 1 - mild - severe;
  const value = parseFloat((0 * mild + 0.5 * moderate + 1 * severe).toFixed(3));

  let label: string;
  let explanation: string;

  if (value >= 0.75) {
    label = 'Critical';
    explanation = `The image of ${topCategory.toLowerCase()} shows severe visible damage requiring immediate attention.`;
  } else if (value >= 0.5) {
    label = 'High';
    explanation = `The image suggests significant ${topCategory.toLowerCase()} damage that should be addressed soon.`;
  } else if (value >= 0.25) {
    label = 'Medium';
    explanation = `The image indicates moderate ${topCategory.toLowerCase()} condition needing scheduled maintenance.`;
  } else {
    label = 'Low';
    explanation = `The image shows minor ${topCategory.toLowerCase()} condition; monitoring recommended.`;
  }

  return { value, label, explanation };
}

function computePriority(
  category: string,
  severityValue: number,
  reportCount: number = 1,
): { score: number; level: string; breakdown: AIPredictionResult['priorityBreakdown'] } {
  const baseCategoryScore = BASE_CATEGORY_SCORES[category] || 10;
  const severityContribution = severityValue * 25;
  const hazardBonus = HAZARD_CATEGORIES.has(category) ? 40 : 0;
  const countBonus = Math.min(15, 6 * Math.log(Math.max(1, reportCount)));
  const score = parseFloat((baseCategoryScore + severityContribution + hazardBonus + countBonus).toFixed(1));

  let level: string;
  if (score >= 75) level = 'Critical';
  else if (score >= 55) level = 'High';
  else if (score >= 35) level = 'Medium';
  else level = 'Low';

  return { score, level, breakdown: { baseCategoryScore, severityContribution: parseFloat(severityContribution.toFixed(1)), hazardBonus, countBonus: parseFloat(countBonus.toFixed(1)) } };
}

// ── Public API ───────────────────────────────────────────────────────────────

export async function analyzeImage(
  _imageFile: File | null,
  imageUrl: string = '',
): Promise<AIPredictionResult> {
  // Simulate network latency
  await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1000));

  const hint = _imageFile?.name || imageUrl || 'civic-issue-photo';
  const scores = simulateCLIPScores(hint);

  // Sort by score descending
  const predictions: CategoryPrediction[] = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .map(([cat, score]) => ({
      category: cat,
      score,
      department: CATEGORY_DEPARTMENTS[cat] || 'General Administration',
    }));

  const top = predictions[0];
  const second = predictions[1];

  // If top two are very close, flag as uncertain
  const isUncertain = top.score - second.score < 0.02;

  const seed = hint.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
  const severity = computeSeverity(top.category, seed);
  const priority = computePriority(top.category, severity.value);

  return {
    status: isUncertain ? 'uncertain' : 'success',
    predictions: predictions.slice(0, 5),
    topCategory: top.category,
    topScore: top.score,
    topDepartment: top.department,
    severityValue: severity.value,
    severityLabel: severity.label,
    severityExplanation: severity.explanation,
    priorityScore: priority.score,
    priorityLevel: priority.level,
    priorityBreakdown: priority.breakdown,
  };
}

export function getDepartment(aiCategory: string): string {
  return CATEGORY_DEPARTMENTS[aiCategory] || 'General Administration';
}

export function getAllCategories(): string[] {
  return Object.keys(CATEGORY_PROMPTS);
}

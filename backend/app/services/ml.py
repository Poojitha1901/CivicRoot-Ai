"""
ML integration layer.

These two functions are PLACEHOLDERS (keyword rules + text overlap) so the whole
flow works end to end today. When the ML lead's models are ready, replace the
BODY of each function and keep the same inputs/outputs. Nothing else in the
backend needs to change.
"""
import math
import re

from sqlalchemy.orm import Session

from ..models import STATUS_CLOSED, Complaint

CATEGORY_KEYWORDS = {
    "Roads": ["pothole", "road", "street", "footpath", "pavement", "speed breaker", "traffic", "signal", "crack"],
    "Water Supply": ["water", "pipe", "pipeline", "leak", "tap", "supply", "borewell"],
    "Sanitation": ["garbage", "waste", "trash", "drain", "sewage", "dustbin", "sanitation", "toilet", "dump", "smell"],
    "Electricity": ["streetlight", "street light", "light", "power", "electric", "wire", "transformer", "pole", "outage"],
    "Parks": ["park", "tree", "garden", "playground", "bench"],
}
STOPWORDS = {"the", "and", "for", "with", "this", "that", "there", "near", "from", "have", "has", "are",
             "was", "not", "been", "very", "since", "please", "our", "your", "its", "into", "over"}


def predict_category(text: str) -> str:
    """PLACEHOLDER. Input: complaint text. Output: a department name (or 'Other')."""
    text = text.lower()
    scores = {cat: sum(1 for kw in kws if kw in text) for cat, kws in CATEGORY_KEYWORDS.items()}
    best = max(scores, key=scores.get)
    return best if scores[best] > 0 else "Other"


def _tokens(text: str) -> set[str]:
    return {t for t in re.findall(r"[a-z]{3,}", text.lower()) if t not in STOPWORDS}


def _distance_m(lat1, lng1, lat2, lng2) -> float:
    r = 6371000
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def find_duplicate(db: Session, text: str, lat: float, lng: float, category: str,
                   radius_m: float = 200, threshold: float = 0.30, exclude_id: int | None = None):
    """
    PLACEHOLDER. Returns (original_complaint, similarity 0..1) or (None, 0.0).
    Looks only at open, original complaints in the same category within radius_m.
    """
    mine = _tokens(text)
    best, best_score = None, 0.0
    candidates = (db.query(Complaint)
                  .filter(Complaint.duplicate_of.is_(None),
                          Complaint.status != STATUS_CLOSED,
                          Complaint.category == category)
                  .all())
    candidates = [c for c in candidates if c.id != exclude_id]   # never match the new complaint itself
    for c in candidates:
        if c.lat is None or c.lng is None or _distance_m(lat, lng, c.lat, c.lng) > radius_m:
            continue
        theirs = _tokens(f"{c.title} {c.description}")
        if not mine or not theirs:
            continue
        score = len(mine & theirs) / len(mine | theirs)
        if score > best_score:
            best, best_score = c, score
    return (best, round(best_score, 2)) if best_score >= threshold else (None, 0.0)

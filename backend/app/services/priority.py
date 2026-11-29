"""
Transparent priority engine.
Score (0-100) = sum(value x weight) x 100. Every factor is saved in the
priority_factors table, so the UI can show exactly WHY a complaint ranks where it does.
"""
from datetime import datetime

from sqlalchemy.orm import Session

from ..models import Complaint, PriorityFactor

SEVERITY = "Severity reported"
SUPPORT = "Community support"
SENSITIVE = "Sensitive location nearby"
AGE = "Time open"

WEIGHTS = {SEVERITY: 0.35, SUPPORT: 0.25, SENSITIVE: 0.20, AGE: 0.20}
SENSITIVE_WORDS = ("school", "hospital", "clinic", "college", "nursery", "temple", "mosque",
                   "church", "bus stand", "metro")


def recalculate_priority(db: Session, c: Complaint, severity: int | None = None) -> None:
    """Rebuild this complaint's factors and score. severity is 1-5 (kept from before if omitted)."""
    old = {f.factor_name: f for f in c.factors}
    if severity is not None:
        sev = (severity - 1) / 4
    else:
        sev = old[SEVERITY].value if SEVERITY in old else 0.5

    text = f"{c.title} {c.description} {c.address or ''}".lower()
    age_days = (datetime.utcnow() - c.created_at).total_seconds() / 86400 if c.created_at else 0

    values = {
        SEVERITY: sev,
        SUPPORT: min(max(c.support_count - 1, 0), 10) / 10,   # caps at 10 extra supporters
        SENSITIVE: 1.0 if any(w in text for w in SENSITIVE_WORDS) else 0.0,
        AGE: min(age_days, 14) / 14,                          # caps at 14 days
    }

    for f in list(c.factors):
        db.delete(f)
    db.flush()

    score = 0.0
    for name, value in values.items():
        db.add(PriorityFactor(complaint_id=c.id, factor_name=name, value=round(value, 3), weight=WEIGHTS[name]))
        score += value * WEIGHTS[name]
    c.priority_score = round(score * 100, 1)
    db.flush()
    db.refresh(c)

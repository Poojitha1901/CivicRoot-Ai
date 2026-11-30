
import json, math, sqlite3, sys, time

DB_PATH           = "grievances.db"
RADIUS_M          = 5      # same category within this distance  -> same problem
EXTENDED_RADIUS_M = 20     # ...up to this distance, if the two photos also look alike
CLIP_SIM_MIN      = 0.90   # image-similarity needed for the extended radius (CLIP embeddings)
HASH_SIM_MIN      = 0.80   # same, when CLIP isn't installed (perceptual hash)

CATEGORIES = {
    "Pothole / Road Damage": dict(dept="Roads & Infrastructure Dept", base=40, label="pothole", ladder=[
        "a photo of a small shallow crack or pothole on a road",
        "a photo of a medium sized pothole on a road",
        "a photo of a large deep dangerous pothole on a road"]),
    "Streetlight / Electricity": dict(dept="Electricity Dept", base=30, label="streetlight", hazard=True, ladder=[
        "a photo of a street light that is switched off",
        "a photo of a damaged electric pole or street light",
        "a photo of exposed hanging live electric wires"]),
    "Water Leakage / Supply": dict(dept="Water Supply Board", base=45, label="water leak", ladder=[
        "a photo of a small water drip or damp patch",
        "a photo of water leaking and flowing on a street",
        "a photo of a burst pipe with water gushing and flooding the road"]),
    "Garbage / Waste Accumulation": dict(dept="Sanitation Dept", base=30, label="garbage", ladder=[
        "a photo of a small amount of litter on the ground",
        "a photo of a moderate pile of garbage on a street",
        "a photo of a huge overflowing mountain of garbage"]),
    "Drainage / Sewage Overflow": dict(dept="Drainage & Sewage Dept", base=45, label="drain", ladder=[
        "a photo of a slightly wet roadside drain",
        "a photo of a clogged drain with dirty water",
        "a photo of sewage overflowing and flooding the street"]),
    "Broken Footpath / Pavement": dict(dept="Roads & Infrastructure Dept", base=30, label="footpath", ladder=[
        "a photo of slightly uneven pavement",
        "a photo of a cracked broken footpath",
        "a photo of a badly broken footpath with large gaps and holes"]),
    "Damaged Public Property": dict(dept="Public Works Dept", base=15, label="damaged property", ladder=[
        "a photo of minor scratches or graffiti on a public wall",
        "a photo of a damaged public bench or signboard",
        "a photo of a severely vandalized or broken public structure"]),
    "Traffic Signal Problem": dict(dept="Traffic Dept", base=35, label="traffic signal", ladder=[
        "a photo of a traffic signal with a dim bulb",
        "a photo of a traffic signal that is switched off",
        "a photo of a fallen or badly damaged traffic signal at a junction"]),
    "Tree / Fallen Branch": dict(dept="Parks & Horticulture Dept", base=30, label="tree", ladder=[
        "a photo of a small fallen branch at the roadside",
        "a photo of a large branch lying on a road",
        "a photo of a whole tree fallen across a road blocking traffic"]),
    "Other Civic Issue": dict(dept="General Administration", base=15, label="civic issue", ladder=[
        "a photo of a minor civic issue",
        "a photo of a moderate civic problem",
        "a photo of a severe dangerous civic hazard"]),
}
LADDER_WEIGHTS = [0.0, 0.5, 1.0]      # mild / moderate / severe  ->  severity 0..1
SEVERITY_MAX_POINTS = 25              # severity can add up to this many points
HAZARD_POINTS       = 40              # exposed wires etc. add this many points
LEVELS = [(75, "Critical"), (55, "High"), (35, "Medium"), (0, "Low")]

# ------------------------------------------------------------------------------------------------
# MODULE 1 - COMPUTER VISION
# ------------------------------------------------------------------------------------------------
_clip_cache = None
def _clip():
    global _clip_cache
    if _clip_cache is None:
        try:
            import torch
            from transformers import CLIPModel, CLIPProcessor
            name = "openai/clip-vit-base-patch32"
            _clip_cache = (torch, CLIPModel.from_pretrained(name).eval(), CLIPProcessor.from_pretrained(name))
        except Exception as e:
            print(f"[info] CLIP not available -> {type(e).__name__}: {e}\n       Severity will be assumed medium.", file=sys.stderr)
            _clip_cache = False
    return _clip_cache

def _load_image(image):
    from PIL import Image
    return Image.open(image).convert("RGB") if isinstance(image, str) else image.convert("RGB")

def _text_probs(img, prompts):
    """Probability that the image matches each prompt (softmax). Needs CLIP."""
    torch, model, proc = _clip()
    inp = proc(text=prompts, images=img, return_tensors="pt", padding=True)
    with torch.no_grad():
        return model(**inp).logits_per_image[0].softmax(-1).tolist()

def _embedding(img):
    """Unit-length CLIP image vector as a flat list of floats (works across transformers versions)."""
    torch, model, proc = _clip()
    with torch.no_grad():
        out = model.get_image_features(**proc(images=img, return_tensors="pt"))
    if not isinstance(out, torch.Tensor):                     # newer versions return an output object
        for name in ("image_embeds", "pooler_output"):
            if getattr(out, name, None) is not None:
                out = getattr(out, name); break
        else:
            out = out[0]
    if out.dim() == 3:                                        # (batch, tokens, dim) -> first token
        out = out[:, 0]
    v = out.reshape(-1).float()
    return (v / v.norm()).tolist()

def analyze_image(img, category):
    """Module 1. Returns severity (0..1), hazard flag, what the model saw, and a category-match check."""
    cfg = CATEGORIES[category]
    if not _clip():
        return dict(available=False, severity=0.5, hazard=False, finding="image model unavailable", matches_category=None)
    p = _text_probs(img, cfg["ladder"])
    severity = sum(w * x for w, x in zip(LADDER_WEIGHTS, p))
    top = max(range(3), key=lambda i: p[i])
    hazard = bool(cfg.get("hazard")) and p[2] > 0.5
    # does the photo look like the chosen category at all?
    labels = [f"a photo of a {c['label']}" for c in CATEGORIES.values()]
    mp = _text_probs(img, labels)
    match = mp[list(CATEGORIES).index(category)]
    return dict(available=True, severity=round(severity, 2), hazard=hazard,
                finding=["mild", "moderate", "severe"][top] + " " + cfg["label"],
                matches_category=bool(match >= 0.10 or category == "Other Civic Issue"),
                category_match_prob=round(match, 2))

# ------------------------------------------------------------------------------------------------
# MODULE 2 - DUPLICATE DETECTION  (category + location + image)
# ------------------------------------------------------------------------------------------------
def _dhash(img):
    """Tiny perceptual hash (works without CLIP): 64 bits describing the image's brightness gradients."""
    g = img.convert("L").resize((9, 8))
    px = list(g.get_flattened_data() if hasattr(g, "get_flattened_data") else g.getdata())
    bits = 0
    for r in range(8):
        for c in range(8):
            bits = (bits << 1) | (px[r * 9 + c] > px[r * 9 + c + 1])
    return format(bits, "016x")

def _hash_sim(a, b):
    return 1 - bin(int(a, 16) ^ int(b, 16)).count("1") / 64

def _flat(v):
    return isinstance(v, list) and len(v) > 0 and all(isinstance(x, (int, float)) for x in v)

def _image_similarity(new, old):
    """new/old = dict(hash=..., emb=... or None). Returns (similarity, threshold)."""
    if _flat(new["emb"]) and _flat(old["emb"]) and len(new["emb"]) == len(old["emb"]):
        return sum(x * y for x, y in zip(new["emb"], old["emb"])), CLIP_SIM_MIN
    return _hash_sim(new["hash"], old["hash"]), HASH_SIM_MIN      # fallback: perceptual hash

def _distance_m(lat1, lng1, lat2, lng2):
    la1, lo1, la2, lo2 = map(math.radians, [lat1, lng1, lat2, lng2])
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * 6371000 * math.asin(math.sqrt(h))

def find_duplicate(db, category, lat, lng, new_img):
    """Returns (problem_row, info) of the best matching open problem, or (None, None)."""
    best, best_info = None, None
    for p in db.execute("SELECT * FROM problems WHERE category=? AND status='open'", (category,)):
        d = _distance_m(lat, lng, p["lat"], p["lng"])
        if d > EXTENDED_RADIUS_M:
            continue
        sims = []
        for r in db.execute("SELECT hash, emb FROM reports WHERE problem_id=?", (p["id"],)):
            old = dict(hash=r["hash"], emb=json.loads(r["emb"]) if r["emb"] else None)
            sims.append(_image_similarity(new_img, old))
        sim, thr = max(sims, key=lambda s: s[0] - s[1]) if sims else (0, 1)
        if d <= RADIUS_M:
            how = f"same category within {RADIUS_M} m"
        elif sim >= thr:
            how = f"same category within {EXTENDED_RADIUS_M} m and the photo looks the same"
        else:
            continue
        if best is None or d < best_info["distance_m"]:
            best, best_info = p, dict(distance_m=round(d, 1), image_similarity=round(sim, 2), matched_by=how)
    return best, best_info

# ------------------------------------------------------------------------------------------------
# MODULE 3 - EXPLAINABLE PRIORITISATION
# ------------------------------------------------------------------------------------------------
def prioritise(category, severity, hazard, count, finding, cv_available):
    """Returns (score 0-100, level, explanation list). Every point added is explained."""
    cfg = CATEGORIES[category]
    score, why = cfg["base"], [f"+{cfg['base']}  base score for '{category}'"]
    sev_pts = round(severity * SEVERITY_MAX_POINTS)
    score += sev_pts
    why.append(f"+{sev_pts}  severity {severity:.2f} from image analysis ({finding})" if cv_available
               else f"+{sev_pts}  severity assumed medium (image model not installed)")
    if hazard:
        score += HAZARD_POINTS
        why.append(f"+{HAZARD_POINTS}  immediate danger visible in the photo (e.g. exposed live wires)")
    if count > 1:
        pts = round(min(15, 6 * math.log(count)))
        score += pts
        why.append(f"+{pts}  {count} citizens have reported this same problem")
    score = min(100, score)
    level = next(name for th, name in LEVELS if score >= th)
    why.append(f"= {score}/100 -> {level}")
    return score, level, why

# ------------------------------------------------------------------------------------------------
# DATABASE + MAIN FUNCTION
# ------------------------------------------------------------------------------------------------
def _connect(path):
    db = sqlite3.connect(path); db.row_factory = sqlite3.Row
    db.executescript("""
    CREATE TABLE IF NOT EXISTS problems(id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT, department TEXT,
        lat REAL, lng REAL, status TEXT DEFAULT 'open', count INTEGER, severity REAL, hazard INTEGER,
        finding TEXT, priority_score INTEGER, priority_level TEXT, explanation TEXT, created REAL);
    CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY AUTOINCREMENT, problem_id INTEGER, image_path TEXT,
        hash TEXT, emb TEXT, severity REAL, lat REAL, lng REAL, created REAL);""")
    return db

def submit(image, category, lat, lng, db_path=DB_PATH):
    """Process one complaint. image = file path (or PIL image)."""
    if category not in CATEGORIES:
        raise ValueError(f"Unknown category '{category}'. Choose from: {list(CATEGORIES)}")
    db, img = _connect(db_path), _load_image(image)
    warnings = []

    cv = analyze_image(img, category)                                                    # module 1
    if cv["matches_category"] is False:
        warnings.append(f"photo doesn't clearly look like '{category}' - send for manual review")
    new_img = dict(hash=_dhash(img), emb=_embedding(img) if cv["available"] else None)

    prob, dup = find_duplicate(db, category, lat, lng, new_img)                          # module 2
    now = time.time()
    if prob:
        pid, count = prob["id"], prob["count"] + 1
        severity = max(prob["severity"], cv["severity"])
        hazard = bool(prob["hazard"]) or cv["hazard"]
        finding = cv["finding"] if cv["severity"] >= prob["severity"] else prob["finding"]
    else:
        pid, count, severity, hazard, finding = None, 1, cv["severity"], cv["hazard"], cv["finding"]

    score, level, why = prioritise(category, severity, hazard, count, finding, cv["available"])   # module 3

    if prob:
        db.execute("UPDATE problems SET count=?, severity=?, hazard=?, finding=?, priority_score=?, "
                   "priority_level=?, explanation=? WHERE id=?",
                   (count, severity, int(hazard), finding, score, level, json.dumps(why), pid))
    else:
        pid = db.execute("INSERT INTO problems(category, department, lat, lng, count, severity, hazard, finding, "
                         "priority_score, priority_level, explanation, created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
                         (category, CATEGORIES[category]["dept"], lat, lng, 1, severity, int(hazard), finding,
                          score, level, json.dumps(why), now)).lastrowid
    db.execute("INSERT INTO reports(problem_id, image_path, hash, emb, severity, lat, lng, created) VALUES(?,?,?,?,?,?,?,?)",
               (pid, image if isinstance(image, str) else None, new_img["hash"],
                json.dumps(new_img["emb"]) if new_img["emb"] else None, cv["severity"], lat, lng, now))
    db.commit(); db.close()
    return dict(problem_id=pid, is_new_problem=prob is None, category=category,
                department=CATEGORIES[category]["dept"], count=count, priority_score=score, priority_level=level,
                severity=severity, explanation=why, duplicate_info=dup, cv=cv, warnings=warnings)

def close_problem(problem_id, db_path=DB_PATH):
    """Mark a problem resolved; later complaints at that spot start a fresh problem."""
    db = _connect(db_path); db.execute("UPDATE problems SET status='resolved' WHERE id=?", (problem_id,))
    db.commit(); db.close()

def pending_problems(db_path=DB_PATH):
    """All open problems, most urgent first (for the department dashboard)."""
    db = _connect(db_path)
    rows = [dict(r) for r in db.execute("SELECT id, category, department, count, priority_score, priority_level, "
                                        "lat, lng FROM problems WHERE status='open' ORDER BY priority_score DESC")]
    db.close(); return rows

if __name__ == "__main__":
    if len(sys.argv) < 5:
        print('Usage: python grievance_ai.py <image> "<category>" <lat> <lng>\nCategories:')
        for c in CATEGORIES: print("  -", c)
        sys.exit(1)
    r = submit(sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]))
    print(("NEW problem" if r["is_new_problem"] else "SAME problem as an earlier complaint"), f"#{r['problem_id']}")
    print(f"Department : {r['department']}\nCount      : {r['count']}\nPriority   : {r['priority_score']}/100 ({r['priority_level']})")
    print("Why:"); [print("   ", w) for w in r["explanation"]]
    [print("WARNING:", w) for w in r["warnings"]]

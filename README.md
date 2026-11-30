
# CivicRoot: AI/ML Module

The AI part of a public grievance system. A citizen uploads a photo, picks a problem category and shares their location. This module decides **how severe the problem is**, whether it is a **duplicate** of an earlier complaint, and **how urgent** it is, with a written explanation for every score.

Everything lives in one file: `grievance_ai.py`.

## What it does

| Module | Job | How |
|---|---|---|
| 1. Computer Vision | Judge how severe the problem looks (small vs huge garbage pile, small vs large pothole, exposed wires) | CLIP zero-shot, using the chosen category as a hint |
| 2. Duplicate Detection | Decide if this complaint is the same problem as an earlier one | Same category + GPS distance (+ image similarity) |
| 3. Explainable Prioritisation | Give each problem a score out of 100 with reasons | Transparent weighted formula |

**Input:** image, category, latitude, longitude
**Output:** problem id, department, complaint count, priority score (0-100) and level, explanation, warnings

## How it works

1. **Severity (CLIP).** For each category there are three text descriptions (mild, moderate, severe). CLIP gives the photo a probability for each, and `severity = 0·P(mild) + 0.5·P(moderate) + 1·P(severe)`, a number from 0 to 1. For Streetlight / Electricity, a strong match with "exposed hanging live electric wires" counts as an immediate hazard. The code also checks the photo roughly matches the chosen category and warns if not.
2. **Duplicate detection.** It looks at open problems in the same category. Within **5 m** it is the same problem (`count + 1`). Between 5 m and **20 m** it is the same problem only if the photos also look alike (CLIP embedding similarity, or a perceptual hash if CLIP is unavailable). Otherwise a new problem is created.
3. **Priority score.**
   ```
   score = base score (per category) + severity × 25 + hazard bonus (40) + count bonus
   count bonus = min(15, 6 × ln(count))
   ```
   Levels: **Critical** ≥ 75, **High** ≥ 55, **Medium** ≥ 35, **Low** below that. Every point is listed in the explanation.

## Categories, departments and base scores

| Category | Department | Base score |
|---|---|---|
| Pothole / Road Damage | Roads & Infrastructure Dept | 40 |
| Streetlight / Electricity | Electricity Dept | 30 |
| Water Leakage / Supply | Water Supply Board | 45 |
| Garbage / Waste Accumulation | Sanitation Dept | 30 |
| Drainage / Sewage Overflow | Drainage & Sewage Dept | 45 |
| Broken Footpath / Pavement | Roads & Infrastructure Dept | 30 |
| Damaged Public Property | Public Works Dept | 15 |
| Traffic Signal Problem | Traffic Dept | 35 |
| Tree / Fallen Branch | Parks & Horticulture Dept | 30 |
| Other Civic Issue | General Administration | 15 |

## Requirements

- Python 3.10 or newer (developed and tested here on Python 3.14)
- About 2 GB of free disk space (PyTorch + the CLIP model)
- Internet **once**, to download the CLIP model (~600 MB). After that it runs offline.
- Windows only: the [Microsoft Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe), or PyTorch fails with `WinError 126`

## Setup on a new computer

```bash
# 1. Get the code
git clone <your-repo-url>
cd <repo-folder>

# 2. (Recommended) create a virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux

# 3. Install the libraries (CPU version of PyTorch is smaller and enough here)
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install transformers pillow

# 4. Download the CLIP model once (~600 MB, takes a few minutes)
python -c "from transformers import CLIPModel, CLIPProcessor; n='openai/clip-vit-base-patch32'; CLIPModel.from_pretrained(n); CLIPProcessor.from_pretrained(n); print('model ready')"
```

Step 4 is optional. If you skip it, the model downloads automatically the first time you run the program. It is saved in your user cache folder (`~/.cache/huggingface/hub` on Linux/macOS, `C:\Users\<you>\.cache\huggingface\hub` on Windows), so you will not download it again.

### Computer with no internet

1. On a computer with internet, run step 4 above.
2. Copy this folder to a USB drive:
   `C:\Users\<you>\.cache\huggingface\hub\models--openai--clip-vit-base-patch32`
3. On the offline computer, install the libraries (they also need to be copied or downloaded some other way), then paste that folder into the same place: `C:\Users\<you>\.cache\huggingface\hub\`
4. Tell the program not to go online:
   ```bash
   set HF_HUB_OFFLINE=1          # Windows (use "export HF_HUB_OFFLINE=1" on Linux/macOS)
   ```

## Usage

### Command line

```bash
python grievance_ai.py photo.jpg "Pothole / Road Damage" 12.9716 77.5946
```

Example output:

```
NEW problem #1
Department : Roads & Infrastructure Dept
Count      : 1
Priority   : 50/100 (Medium)
Why:
    +40  base score for 'Pothole / Road Damage'
    +10  severity 0.42 from image analysis (mild pothole)
    = 50/100 -> Medium
```

Running the same photo and coordinates again prints `SAME problem as an earlier complaint #1` with `Count : 2`.

### From Python (for the backend)

```python
from grievance_ai import submit, close_problem, pending_problems

result = submit("photo.jpg", "Pothole / Road Damage", 12.9716, 77.5946)
print(result["department"], result["count"], result["priority_score"], result["priority_level"])
print(result["explanation"])      # list of strings, show this on the dashboard
print(result["warnings"])         # e.g. photo does not match the category

pending_problems()                # all open problems, most urgent first
close_problem(1)                  # mark resolved; new complaints there start a new problem
```

`submit()` returns:

| Field | Meaning |
|---|---|
| `problem_id` | id of the problem this complaint belongs to |
| `is_new_problem` | `True` if a new problem was created |
| `department` | department the problem is assigned to |
| `count` | number of complaints about this problem |
| `priority_score`, `priority_level` | 0-100 score and Critical / High / Medium / Low |
| `severity` | 0-1 value from the image analysis |
| `explanation` | step-by-step reason for the score |
| `duplicate_info` | distance, image similarity and rule that matched (if a duplicate) |
| `warnings` | e.g. photo may not match the chosen category |

## Settings you can change

All at the top of `grievance_ai.py`:

| Setting | Default | Meaning |
|---|---|---|
| `RADIUS_M` | 5 | Same category within this distance = same problem |
| `EXTENDED_RADIUS_M` | 20 | Same problem up to this distance if the photos look alike |
| `CLIP_SIM_MIN` | 0.90 | Image similarity needed for the extended radius |
| `SEVERITY_MAX_POINTS` | 25 | Most points severity can add |
| `HAZARD_POINTS` | 40 | Bonus for immediate danger (exposed wires) |
| `LEVELS` | 75 / 55 / 35 | Score cut-offs for Critical / High / Medium |

The `CATEGORIES` dictionary holds each category's department, base score and the three severity descriptions. Rewording those descriptions is the easiest way to tune the results.

## Database

SQLite file `grievances.db`, created automatically in the folder you run the program from.

- `problems`: one row per real-world problem (category, department, location, count, severity, priority, status)
- `reports`: one row per complaint photo, linked to its problem

The backend team can swap it for the project's own database. All the logic is in `submit()`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `WinError 126 ... torch_python.dll` | Install the Visual C++ Redistributable (link above) and restart the computer. If it persists, use Python 3.12 in a fresh virtual environment. |
| `CLIP not available -> ...` | The message after the arrow gives the real reason. Usually PyTorch or transformers is not installed, or the model could not be downloaded. |
| Model download fails or hangs | Check your internet. If the network blocks `huggingface.co`, try another network or use the offline method above. |
| Symlinks / HF_TOKEN warnings on Windows | Harmless. The model still works. |
| Severity always 0.5 ("assumed medium") | CLIP did not load. Fix the error above. |
| Count did not increase / unexpected duplicate | Delete `grievances.db` to start fresh. Same-category photos within 5 m count as the same problem. |
| Error after upgrading libraries about embeddings | Delete `grievances.db` (old saved vectors may be in a different format). |

## Limitations

- CLIP is used zero-shot, so results depend on how the descriptions are worded. Accuracy has not yet been measured on a labelled test set.
- It judges the overall look of the photo. It does not measure the size of a pothole or the area of garbage (no object detection or segmentation).
- Thresholds and base scores were chosen by hand.
- It cannot verify that the photo was actually taken at the given location.

## Future work

- Collect a labelled dataset of civic photos and fine-tune the model
- Evaluate with precision, recall and a confusion matrix
- Add object detection or segmentation to measure the problem
- Read the photo's GPS data (EXIF) to verify the location
- Add caption / text analysis

## Suggested `.gitignore`

```
venv/
__pycache__/
grievances.db
*.jpg
*.png
```

The CLIP model is stored in the user cache folder, not in this project, so it is never uploaded to GitHub.

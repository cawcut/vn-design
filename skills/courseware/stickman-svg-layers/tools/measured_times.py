#!/usr/bin/env python3
"""Shot and caption times from MEASURED speech: sentence starts/ends come from analyze_audio silences on the
exported narration (threshold -38 dB, min 0.2 s). Overwrites shot_times.json and ../captions.srt.
Run: python3 measured_times.py
The times were measured on the Chinese narration; TEXT is the English translation of its captions."""
import json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
LEAD = 0.12            # a shot starts slightly before its sentence
HOLD = 0.5             # last frame stays after the last word
VO_END = 51.775
# (shot id, speech start, speech end) per sentence; 4.2 covers two sentences
S = [("1.1",0.0,3.083),("1.2",3.782,5.594),("1.3",6.159,9.112),("1.4",9.779,13.269),("1.5",13.608,15.418),
     ("2.1",16.024,19.547),("2.2",20.173,23.091),("2.3",23.672,26.467),("2.4",26.794,28.630),("2.5",29.196,31.345),
     ("3.1",32.027,35.277),("3.2",35.812,38.118),("3.3",38.431,41.522),("3.4",41.996,44.199),("4.1",44.942,47.717),
     ("4.2",48.345,50.195),("4.2b",50.699,VO_END)]
# measured pauses inside sentences (start, end) -> phrase break
COMMA = {"1.4":(10.95,11.165),"2.1":(17.649,17.871),"2.3":(24.508,24.805),"3.1":(33.439,33.754),
         "3.2":(37.13,37.443),"3.3":(39.144,39.57),"4.1":(46.235,46.615)}
TEXT = {"1.1":["Why did you sit for an hour","and finish nothing?"],"1.2":["You think","it's a lack of willpower"],
 "1.3":["Actually","your brain keeps being switched around"],
 "1.4":["Each time you glance at your phone","the last thing stays stuck in your head"],"1.5":["This is called attention residue"],
 "2.1":["Even face down on the desk","your phone may still take some of your brainpower"],
 "2.2":["Because your brain spends effort","on not looking at it"],"2.3":["So step one","is not to resist, but to move it away"],
 "2.4":["Put your phone in another room"],
 "2.5":["Keep only what one task needs on your desk"],"3.1":["Then set a timer","and focus for just twenty-five minutes"],
 "3.2":["When time is up, rest","don't push through"],
 "3.3":["In the end","focus is not about how tough you are"],"3.4":["It is about","how clean your surroundings are"],
 "4.1":["Stop training your willpower","tidy your desk first"],
 "4.2":["What on your desk distracts you most?"],"4.2b":["Tell me in the comments"]}
OLD = {"1.1":(0,4),"1.2":(4,3),"1.3":(7,3),"1.4":(10,4),"1.5":(14,3),"2.1":(17,5),"2.2":(22,5),"2.3":(27,3),
       "2.4":(30,3),"2.5":(33,3),"3.1":(36,5),"3.2":(41,3),"3.3":(44,3),"3.4":(47,3),"4.1":(50,4),"4.2":(54,6)}
starts = {}
for sid, a, b in S:
    if sid != "4.2b": starts[sid] = 0.0 if sid == "1.1" else round(a - LEAD, 3)
ids = list(starts); shots = []
for i, sid in enumerate(ids):
    s = starts[sid]; e = starts[ids[i + 1]] if i + 1 < len(ids) else VO_END + HOLD
    shots.append({"id": sid, "start": s, "dur": round(e - s, 3), "old_start": OLD[sid][0], "old_dur": OLD[sid][1]})
(HERE / "shot_times.json").write_text(json.dumps(shots, ensure_ascii=False, indent=1), encoding="utf-8")
def ts(x):
    ms = int(round(x * 1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
cues = []
for sid, a, b in S:
    ph = TEXT[sid]
    if len(ph) == 1: cues.append((a, b, ph[0]))
    else:
        if sid in COMMA: c0, c1 = COMMA[sid]
        else:
            w = [len(re.findall(r"[一-鿿A-Za-z0-9]", p)) for p in ph]; c0 = a + (b - a) * w[0] / sum(w); c1 = c0 + 0.12
        cues.append((a, c0, ph[0])); cues.append((c1, b, ph[1]))
out, n = [], 0
for i, (a, b, t) in enumerate(cues):
    nxt = cues[i + 1][0] if i + 1 < len(cues) else VO_END + 0.1
    b = min(b + 0.18, nxt - 0.02) if b < nxt else b
    n += 1; out.append(f"{n}\n{ts(a)} --> {ts(min(b, VO_END + 0.1))}\n{t}\n")
(HERE.parent / "captions.srt").write_text("\n".join(out), encoding="utf-8")
print("shots:"); [print(f'  {s["id"]}  {s["start"]:7.3f}  dur {s["dur"]:.3f}  (was start {s["old_start"]})') for s in shots]
print(len(out), "captions;", "last:", out[-1].splitlines()[1])

#!/usr/bin/env python3
"""Phrase-level single-line captions from shot_times.json (estimated times, +/-0.3 s).
Run: python3 make_srt.py [times.json] -> ../captions.srt
PHRASES is the English translation of the sample's Chinese captions; the times come from the Chinese narration."""
import json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
T = {s["id"]: s for s in json.loads((HERE / (sys.argv[1] if len(sys.argv) > 1 else "shot_times.json")).read_text(encoding="utf-8"))}
VO_END = 51.775
PHRASES = {  # shot -> phrases (a trailing comma or full stop is dropped on screen; ? stays)
 "1.1": ["Why did you sit for an hour,", "and finish nothing?"], "1.2": ["You think,", "it's a lack of willpower."],
 "1.3": ["Actually,", "your brain keeps being switched around."],
 "1.4": ["Each time you glance at your phone,", "the last thing stays stuck in your head."], "1.5": ["This is called attention residue."],
 "2.1": ["Even face down on the desk,", "your phone may still take some of your brainpower."],
 "2.2": ["Because your brain spends effort", "on not looking at it."],
 "2.3": ["So step one", "is not to resist, but to move it away."], "2.4": ["Put your phone in another room."],
 "2.5": ["Keep only what one task needs on your desk."],
 "3.1": ["Then set a timer,", "and focus for just twenty-five minutes."], "3.2": ["When time is up, rest,", "don't push through."],
 "3.3": ["In the end,", "focus is not about how tough you are."], "3.4": ["It is about", "how clean your surroundings are."],
 "4.1": ["Stop training your willpower,", "tidy your desk first."], "4.2": ["What on your desk distracts you most?", "Tell me in the comments."],
}
def w(t): return len(re.findall(r"[一-鿿A-Za-z0-9]", t)) + 1
def ts(x):
    x = max(0, x); h, r = divmod(x, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}".replace(",1000", ",999")
lines, n = [], 0
for sid, ph in PHRASES.items():
    s = T[sid]; end = s["start"] + s["dur"] - (0.5 if sid == "4.2" else 0)
    tot = sum(w(p) for p in ph); t = s["start"]
    for i, p in enumerate(ph):
        d = (end - s["start"]) * w(p) / tot
        e = end if i == len(ph) - 1 else t + d
        n += 1
        lines.append(f"{n}\n{ts(t)} --> {ts(min(e, VO_END if sid == '4.2' else e))}\n{re.sub(r'[，。,.]+$', '', p)}\n")
        t += d
out = HERE.parent / "captions.srt"
out.write_text("\n".join(lines), encoding="utf-8")
print(out, n, "captions"); print("".join(lines[:9]))

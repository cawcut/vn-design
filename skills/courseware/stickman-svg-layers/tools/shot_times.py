#!/usr/bin/env python3
"""Estimate per-shot start/duration from VN's 4 voiced chunks, splitting each chunk by character weight.
weight = Han characters (or letters and digits) + 1 per comma + 2 per sentence end (pauses). Estimates, +/-0.3 s.
The CHUNKS times were measured on the Chinese narration; the SHOTS text below is its English translation,
so a rerun gives slightly different estimates than the Chinese text did.
Run: python3 shot_times.py  -> prints a table and writes shot_times.json
"""
import json, re
from pathlib import Path

CHUNKS = [(0.0, 13.558), (13.558, 26.724), (26.723, 38.374), (38.374, 51.775)]
# shots in narration order, each = text of its sentences; chunk index = which VN chunk it sits in
SHOTS = [
 ("1.1", 0, "Why did you sit for an hour, and finish nothing?"), ("1.2", 0, "You think, it's a lack of willpower."),
 ("1.3", 0, "Actually, your brain keeps being switched around."), ("1.4", 0, "Each time you glance at your phone, the last thing stays stuck in your head."),
 ("1.5", 1, "This is called attention residue."), ("2.1", 1, "Even face down on the desk, your phone may still take some of your brainpower."),
 ("2.2", 1, "Because your brain spends effort, on not looking at it."), ("2.3", 1, "So step one, is not to resist, but to move it away."),
 ("2.4", 2, "Put your phone in another room."), ("2.5", 2, "Keep only what one task needs on your desk."),
 ("3.1", 2, "Then set a timer, and focus for just twenty-five minutes."), ("3.2", 2, "When time is up, rest, don't push through."),
 ("3.3", 3, "In the end, focus is not about how tough you are."), ("3.4", 3, "It is about, how clean your surroundings are."),
 ("4.1", 3, "Stop training your willpower, tidy your desk first."), ("4.2", 3, "What on your desk distracts you most? Tell me in the comments."),
]
OLD = {"1.1":(0,4),"1.2":(4,3),"1.3":(7,3),"1.4":(10,4),"1.5":(14,3),"2.1":(17,5),"2.2":(22,5),"2.3":(27,3),
       "2.4":(30,3),"2.5":(33,3),"3.1":(36,5),"3.2":(41,3),"3.3":(44,3),"3.4":(47,3),"4.1":(50,4),"4.2":(54,6)}
HOLD = 0.5

def weight(t):
    return (len(re.findall(r"[一-鿿A-Za-z0-9]", t)) + len(re.findall(r"[，,]", t))
            + 2 * len(re.findall(r"[。？！.?!]", t)))

out, cursor = [], 0.0
for ci, (c0, c1) in enumerate(CHUNKS):
    members = [s for s in SHOTS if s[1] == ci]
    total = sum(weight(s[2]) for s in members)
    t = c0
    for sid, _, text in members:
        d = (c1 - c0) * weight(text) / total
        out.append({"id": sid, "start": round(t, 3), "dur": round(d, 3), "old_start": OLD[sid][0], "old_dur": OLD[sid][1]})
        t += d
out[-1]["dur"] = round(out[-1]["dur"] + HOLD, 3)       # hold the last frame, no fade-out
Path(__file__).with_name("shot_times.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(f'{"shot":5s}{"start":>8s}{"dur":>7s}{"end":>8s}   (old start/dur)')
for s in out:
    print(f'{s["id"]:5s}{s["start"]:8.2f}{s["dur"]:7.2f}{s["start"]+s["dur"]:8.2f}   ({s["old_start"]}/{s["old_dur"]})')
print("project end:", round(out[-1]["start"] + out[-1]["dur"], 3))

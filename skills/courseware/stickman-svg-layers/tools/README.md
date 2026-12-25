# tools: the hand-written scripts of the first sample (for new videos use `../engine/`), plus small helpers

Python 3; only `check_black_frames.py` and `make_compare.py` need more than the standard library (Pillow).

Copy the whole `tools/` folder into a new project folder (such as `~/Movies/<project>/tools/`); the scripts write `svg/`, `layers/` and `captions.srt` **one level up** (VN can only read Movies, Pictures and its workspace, so put it under Movies). **Running them inside the skill writes files into the skill; do not.**

| Script | Role | Note |
|---|---|---|
| `make_svgs.py` | **shared parts**: colours, stroke widths, `path/circle/rect`, `room()` (desk, chair, floor, clock, paper stack), `seated()`, icons (phone, chat bubble, bell, window), arrows, sticky note; also generates the whole-frame SVGs of scene 1 (old version, no layers) | change mainly this for a new look |
| `make_scene1.py`…`make_scene4.py` | the shot functions of each scene, returning named layers `[(name, SVG content, animated)]`; they write the composite `svg/sN_*.svg`, the base `layers/*_base.svg` and the element layers `layers/*_<element>.svg`; `make_scene1.py` and `make_scene3.py` also write the small rotation pictures (clock hands, timer hand) | **change these for a new topic**; `make_scene2.py` holds `standing()`, `floor()`, `layer_svg()`. The layers are full-frame (made before rule 3) |
| `shot_times.py` | estimates shot starts and ends by character count (input: the chunk times VN returns) | error up to about 1 s, placeholder only |
| `measured_times.py` | writes `shot_times.json` and `captions.srt` from **measured sentence starts, ends and comma pauses** | the data is in `S` and `COMMA` at the top of the script; refill them from the `analyze_audio` silence result for a new topic |
| `make_srt.py` | makes captions from estimated times (old) | with measured data use `measured_times.py` |
| `split_captions.py` | **the tool for rule 2**: splits narration into one-line phrases (Chinese: at commas, then before connectives, then after particles, keeping set phrases; other text: at commas and between words; default limit 14, set for Chinese), can share out time by character count; `--check SRT` finds entries that would wrap or are too long (exit code 1 if any) | `python3 split_captions.py "sentence" [--max 14] [--times start end]`; `python3 split_captions.py --check captions.srt` |
| `tight_svg.py` | **the tool for rule 3**: reads `{name: inner SVG markup}`, computes each layer's bounding box (with stroke padding) and outputs SVG with a tight `viewBox` plus the overlay `frame` fractions; coordinates are unchanged, only the `viewBox` | `python3 tight_svg.py layers.json OUT_DIR` |
| `times_from_silence.py` | general timing script: takes sentence starts and ends and the `analyze_audio` silence list, writes `shot_times.json` and one-line `captions.srt` (split with `split_captions.py`). For the hand-drawn routes; **for mapping silences to sentences `engine/timing.py` is the reference** | `python3 times_from_silence.py timing.json` (input format in the script's docstring) |
| `check_black_frames.py` | **black / blank frame check**: reads the `frame_*.png` that VN `extract_frame` wrote and measures each frame's luminance (needs Pillow); exit code 1 if anything is off | `python3 check_black_frames.py <…_frames folder> [--dark 100]` |
| `make_compare.py` | builds the theme comparison image from rendered composites (needs Pillow) | `python3 make_compare.py <themes folder> <out.jpg> [<font file>]` |
| `retime.py` | rescales every element's keyframes by "offset inside the shot × new duration / old duration" and writes `retime_payload.json` (main track clips, overlays, keyframes) | the element list `E` is this sample's; edit it to match the new shots |

## Using them in the flow

1. Draw the SVG: `python3 make_scene1.py` (one scene at a time; draw the next after the user confirms).
2. After the voice-over, export audio only → `analyze_audio` (silence, −38 dB, 0.2 s) → put the results at the top of `measured_times.py` → `python3 measured_times.py`.
3. Run `python3 split_captions.py --check ../captions.srt` (no caption may wrap), then `python3 retime.py` → call VN as `retime_payload.json` says: `add_clips` (main track `_base.svg`) → `add_overlay` (overlays; the last one must be more than 0.01 s shorter than the main track) → `set_keyframes`.
4. `captions.srt` → `import_srt`.

## Known limits

- `retime.py` does not call VN: the agent applies the keyframes with `set_keyframes` one item at a time (35 calls this time).
- Coordinates in the scripts are absolute pixels of 1920×1080 and overlay fractions 0–1; recompute them for another aspect.
- `measured_times.py` is written for this sample's sentences only; it is an example, not a general tool.

# Production flow: layered SVG stickman explainer (VN MCP, no AI images)

This is the flow actually walked through on 2026-11-27 to make "How to improve focus" (16:9, 52 s, Chinese narration). **Every picture is SVG written by Claude, split into layers by element, stacked in VN and animated element by element; the voice-over is VN's TTS; no CawCut.** A new topic changes only the script and the pictures.

**By default, use the storyboard-driven engine (`engine/`)**: write a JSON storyboard and the engine produces tight-canvas layers, one-line captions and a VN plan with ordered arguments (`plan.json`). See `engine/README.md`.

There are three ways to draw the SVG. All cost no credits, and the three hard rules apply to all of them:

| Way | How | Suits | Note |
|---|---|---|---|
| **E. Engine** (`engine/`, **default**) | storyboard JSON → `engine.build` → call VN as `plan.json` says (`--route files` uses `add_overlay`, `--route inline` uses `add_svg`) | any length; reusing parts, poses and motion presets; local contact sheets | needs Python 3 (standard library only) |
| **A. Draw directly in VN** (`add_svg`) | put the SVG source into `add_svg`, one call per layer, which becomes an overlay at once; elements have ids, so `update_svg` can change attributes or text; keyframes work as on any overlay | very few shots, frequent tweaks, no files to manage | overlays only, so the main track needs a white colour block (`add_clips color: white`); the base objects are `add_svg` overlays too; nothing is saved to disk, so keep the source in `svg/` if you need a record |
| **B. Hand-written Python scripts** (`tools/make_scene*.py`) | scripts write the composite, `_base.svg` and element layers, then `add_clips` / `add_overlay` | many shots, reusing parts and poses, showing the user composites, shipping them in a skill | needs Python 3; the first sample used this; these scripts write full-frame layers (made before rule 3) |

None of them is AI image generation; character consistency comes from the same SVG source.

[measured] marks a measured value.

## Three hard rules (throughout the flow)

### Rule 1: split into layers while you draw the SVG, not afterwards

- **An element that moves gets its own layer as you draw it**; **so does an element that might be animated later** (splitting now costs almost nothing; splitting afterwards means redrawing and rebuilding).
- **Things that need no motion go into the base**; do not split them up just to be tidy.
- To decide, use the layer decision table, section 0.2 of `style-card.md`. At the script step (step 3) the `MOTION` column says **which element moves** in each shot; split the drawing to match.
- How: in the engine these are the storyboard's `base` and `layers`. In the hand-written scripts a shot function returns `[(layer name, SVG content, animated)]`, and the script writes at once the full composite (for the user), `_base.svg` (for the main track) and a transparent layer for each moving element (for overlays).
- Note: overlays always sit **above** the base on the main track, so an element cannot be hidden behind something in the base. Split whatever must be covered into layers, or split the covering object out too.

### Rule 2: a caption is one line; split long sentences

- **One caption = one line**, at most about 14 Chinese characters (the sample used 2–12, average 7.1). **Do not let VN wrap it.**
- Split a long sentence into semantic phrases **when you write the SRT**: first at commas, then before connectives, last after common particles, keeping set phrases together. `tools/split_captions.py` does this and shares out the time by character count; `--check` finds entries in an SRT that would wrap.
- The 14-character limit and these break rules are for Chinese narration. No limit has been measured for other languages (the script breaks text without Chinese characters between words).
- VN's TTS turns the narration into "voiced captions" of 2–3 lines and about 13 s. Those are **not** the captions for the viewer and must be hidden (see `pitfalls.md`).
- After the import, check frames: each caption is one line, covers no subject and is not cut off.

### Rule 3: every SVG element's canvas is as small as possible, never the size of the video frame

- Each layer's `viewBox` frames only that element (plus stroke padding), and the overlay's `frame` holds the matching fractions (x, y, width, height of the whole picture). **Do not give every element a 1920×1080 canvas.**
- **Split the base into objects too** (floor, mountain, steps, sofa, figure...), each with its own tight canvas, not one large base picture.
- Benefits: scale and rotation turn about the element's own centre (no need to build a small rotation picture); selecting an overlay in VN outlines the element itself, so dragging and aligning are easy; files are small; moving something later changes only `frame`.
- Coordinates are still drawn in the video's pixel space and **only `viewBox` and `frame` change**, so no path is rewritten. `tools/tight_svg.py` computes the bounding box and `frame` (with stroke padding).
- Exceptions: a full-frame solid or gradient background, or an element that really fills the frame.
- **The engine does this by itself** (`engine/bbox.py`): every element layer, and **every object** in the base, has its own tight canvas; the main track holds only colour blocks; `engine.lint_svg` reports an element canvas as large as the picture. The 70 files of the example storyboard average 5.2% of the frame.
- To rotate or scale about a point that is **not the centre** (a clock hand about one end, a mountain growing from its foot), give the layer a `pivot`: the canvas is then a box centred on that point, just large enough for the element. Turning about the centre needs none.
- The engine always uses a `viewBox` origin of `0 0` (the reason is in `pitfalls.md`).
- [measured] The 30 layers of scenes 1–2 of "How to stop procrastinating" average 9% of the frame (each was 100% before), and the picture is identical.

## Overview

```
Idea ─► quote ─► script + storyboard ─► confirm ─► pick voice ─► create project ─► voice-over (one line)
                                                        │
               ┌────────────────────────────────────────┘
               ▼
   export audio only ─► silence detection ─► timing.json (start and end of each sentence + comma pauses)
               ▼
   per scene: build --scene N ─► lint ─► local contact sheet ─► user confirms the static keyframes
               ▼
   sample gate: scene 1's plan.json runs end to end in VN ─► user watches it continuously
               ▼
   full build ─► execute plan.json ─► loudness ─► user watches ─► export + self-check
```

## Steps

| # | Step | What to do | Tool | Stop point / credits |
|---|---|---|---|---|
| 0 | Preflight | `get_workspace`: signed in? Pro? **`get_project_changes`: is another session or the user working on this project? Only one session at a time works on a VN project** | VN | — |
| 1 | Idea | topic, **theme** (8 themes, show the user `reusable/themes/compare.jpg`; BP, CB and IT have not been in VN), length, language, aspect; by default the picture is still first and motion comes after | ask | **stop** |
| 2 | Quote | picture, captions and sound effects are free; VN TTS is priced by character (0.008 credits per character), give a range | `search_resources kind=tts_voice` | **stop** |
| 3 | Script + storyboard | five-part structure, grouped by SCENE, one narration sentence per action; **write the storyboard JSON at the same time** (`narration` one item per sentence; per shot `base` / `layers` / `motions` / `texts`). Look up pose and prop names in `reusable/pose-sheet/INDEX.md` and the two contact sheets | `examples/procrastination/storyboard.json` | **stop** (show the user the script table) |
| 4 | Pick voice | 3 candidates with preview links; one voice for the whole video | `search_resources` | **stop** |
| 5 | Create project | `create_project aspectRatio=16:9` | VN | — |
| 6 | Voice-over | `generate_tts`: **the whole text as one line**, `maxCredits` = the limit the user agreed, `atSec=0` | VN | spends credits |
| 7 | Measure time | `export_project audioOnly` → `analyze_audio silence` (−38 dB, 0.2 s) → save `silences.json` → `python3 -m engine.timing` → `timing.json`; look at `unmatched` | VN + engine | — |
| 8 | Static keyframes (per scene) | `engine.build --scene N` → `engine.lint_svg` → `engine.render --sheet` (macOS; on Windows look in VN) → contact sheet to the user | engine | **stop at every scene** |
| 9 | **Sample gate** | scene 1's `plan.json` runs end to end in VN: layers, motion, in-scene text, one-line captions, sound effects; `preview_frames` and the user watches continuously | engine + VN | **stop**: motion feel, pacing and type size are decided here |
| 10 | Full build | `engine.build` (whole video) → execute `plan.json` in order (rules in `engine/README.md`) | VN | — |
| 11 | Captions | already ordered in the plan: first hide the long voiced captions → `import_srt` → `update_text` (font, position, opacity 1) | VN | — |
| 12 | Loudness | export the audio only and measure; put `volume` keyframes on the voiced captions up to about −16 LUFS, with true peak no higher than −1 dBTP | VN | — |
| 13 | User watches | the user watches the whole video in VN and may edit it; **call `get_project_changes` before you touch it** | VN | **stop** |
| 14 | Export and self-check | specs, duration matches the narration, loudness, black frames (`extract_frame` + `tools/check_black_frames.py`, no ffmpeg needed); say honestly what was not checked | VN | **stop** |

**After every 3–4 scenes, or when the session gets clearly long, write a handoff note** (`templates/HANDOFF-template.md`, with the actual time spent on each scene) before opening a new session.

## Why this order

- **Voice-over and timing come before drawing**: static keyframes need no timing, but with the timing fixed first the VN build is done once, with no placeholder then retiming. Run `timing` and `build` again only if the narration changes.
- **Sample gate**: the picture costs no credits, but session time and rework are expensive; take scene 1 through layers, motion feel, type size and sound effects before the other scenes.
- **Storyboard-driven**: you write only JSON; the engine computes the arguments and the motion presets bring their sound effects.
- **Local rendering**: static keyframes can be reviewed without importing them into VN (`engine.render`).

## How timing is set

| Method | How | Error | Use |
|---|---|---|---|
| **Measured (default)** | `engine.timing --silences`: pauses between sentences are assigned by "closest to the estimate, longer preferred", the rest is re-estimated after each one, and comma pauses are matched inside each sentence | backtest on the first sample: the 17 sentence starts match the hand result [measured] | default |
| Estimated | `engine.timing --estimate`: in proportion to character count | up to about 1 s | placeholder only, before there is a voice-over |

A shot starts 0.12 s before its sentence; the last frame holds 0.5 s.

## Record of the first sample (hand-built flow)

### Credits

| Item | Credits |
|---|---|
| Short test sentence with Sage | 0.06 |
| Troubleshooting scene 1 (removing newlines) | 0.56 |
| Whole narration | 1.9 |
| **Total** | **about 2.5** (quoted 2–5) |

### Workload

Each shot needs about 1 SVG function, 1 `add_clips`, 1–4 overlays and the matching keyframe calls. 16 shots, 35 overlays (full-frame canvases, before rule 3), 29 captions; the timing was redone twice, each time with 35 `set_keyframes` calls. The scripts are in `tools/`, the layers in `reusable/layers-example/`.

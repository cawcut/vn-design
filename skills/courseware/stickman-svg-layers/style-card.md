# Style card: layered SVG stickman explainer (A1 light, one idea per shot, element motion)

Source: one 52 s sample made for this skill, "How to improve focus" (VN project 39, Chinese narration, 2026-11-27). **There is only this one sample and no second reference**, so "the essence of the style" and "accidents of this video" cannot be fully told apart; the numbers below are starting values, not hard limits.
Tags: **[measured]** by a tool; **[seen]** in frames; **[inferred]**; **[?]** unconfirmed.

## Style hypothesis (to be confirmed by the user)

> **A faceless black-line stick figure on a pure white background, one picture per narration sentence; the things that move (red "distraction" and blue "focus") are separate elements that move lightly over a fixed base; captions are one line, white on black, at the bottom; the whole video is quiet and restrained, with no transitions.**

## Core (must keep) vs adjustable

**Core**
1. A1 light: pure white `#FFFFFF`, black lines of equal weight, hollow round head with no face, two arms and two legs each; at most 3 accent colours, used **to carry meaning** (red = distraction or drain, blue = focus or a good state) [from the A1 rules of stickman-family].
2. **One idea per shot, driven by the narration**: what the narration names is acted out; 1–4 moving elements per shot.
3. **Only elements move, never the picture**: no whole-frame entrance, exit, transition or push/pull; shots join with hard cuts.
4. **Split into layers while drawing (hard rule)**: `flow.md` rule 1; the table in 0.2.
5. **Tight canvas for every SVG element (hard rule)**: `flow.md` rule 3.
6. **One-line captions (hard rule)**: `flow.md` rule 2; numbers in B3. Words appear only as VN items, never inside the SVG.
7. Loudness −16 ±1 LUFS, true peak ≤ −1 dBTP; few sound effects, held under the narration.

**Adjustable**: topic and script, number of scenes, length, voice (Sage was only this time's choice), meaning of the accent colours, caption size and position, which elements move, whether there is background music (none this time).

## 0. When to use / not to use

- Fits: breaking down one idea or method (psychology, habits, methodology), 30–90 s, no face on camera and no need for real footage. Claude generates the SVG directly, so there are no AI image credits and no dependence on CawCut.
- Prerequisites: VN MCP that can add SVG with `add_overlay` (minimum versions in `vn.min_version` of `manifest.json`); Claude writes the SVG, either straight into the project with VN MCP's `add_svg` (no files, elements have ids for `update_svg`; verified on project 40, 2026-11-27, that a full-frame 1920×1080 `viewBox` displays correctly) or as files generated with Python 3 and then `add_clips` / `add_overlay`; a user willing to confirm the static keyframes after each scene.
- Does not fit: content that needs a real product interface or facial expressions (the figure has no hands or face, so poses say little); shots that need fine continuous animation (this skill only moves, fades, rotates and scales elements); a really swinging door, a walk cycle and other animation that needs perspective or frame-by-frame drawing.
- In one sentence: **"one stick figure acts, one narration sentence tells, one element moves"**.

## 0.1 Shrinking and substitution

| Situation | Do |
|---|---|
| Length ≤ 30 s | keep 2 scenes: hook + break (scene 1), reveal + ending; 3 shots each; narration about 4.2 Chinese characters per second × 30 ≈ 125 Chinese characters |
| Length > 60 s | add scenes, not longer shots; 2.4–4.2 s per shot; change session every 3–4 scenes |
| Vertical 9:16 | redraw: set `W, H = 1080, 1920` and lay out every coordinate again for the new aspect, do not crop the landscape version; recompute the `x, y` fractions in the scripts [inferred, untested] |
| No moving element | make the shot a still; do not use a whole-frame push instead (breaks core 3) |
| A shot wants a walk cycle or other frame-by-frame animation | beyond this skill: only a move with a slight bob (`y` ±0.006); if it really must be frame by frame, ask the user first, then consider WebP or AI video |
| An element must rotate | make a small picture centred on the pivot and align the overlay `frame` to it (B2) |
| The VN voice changes | recompute the TTS price from the library's per-character price; one voice for the whole video |
| Another look (B1 hand-drawn etc.) | set `style` in the storyboard (`engine/README.md`, visual themes); with the hand-written scripts, change the colours, stroke and shape functions in `make_svgs.py`. The A1 anchors (hollow head with no face, two arms and two legs) become those of the chosen style (see stickman-family) |

## 0.2 Layer decision table (detail of rule 1)

Before drawing a shot, ask about every thing in it:

| This thing... | Where it goes | Example (this video) |
|---|---|---|
| the script's `MOTION` says it moves | **its own layer** | battery, phone, four distraction icons, sticky note, red cross, speech bubble |
| is still now but **might** move later (the user may ask for motion) | **its own layer** (splitting costs about nothing; splitting afterwards means redrawing and rebuilding) | clock hands, barbell, door, pen on the notebook |
| must **rotate** | its own layer, as a small picture centred on the pivot, `frame` aligned to it | minute and hour hands, timer hand |
| is still for the whole shot with no reason to move | **the base** | desk and chair, floor, wall, table, a figure that stays still all shot |
| is words (labels, captions) | not in the SVG; a VN text item | "Willpower", "Resist", "Attention residue" |
| is **covered** by something in the base (you want it behind it) | impossible: overlays are always above the main track. Split the covering object into a layer too, or recompose so it is in front | — |
| several elements of a shot **always move together** | may be one layer (such as the whole walking person with the phone) | `walker` |
| several elements appear or change **separately** | one layer each | a layer for each of the four distraction icons, so they can pop out one after another |

The figure itself: in the base if it stays still all shot; split it only to walk, shake or change pose (a pose change is usually done by changing shot, which needs no split).

## 1. Design tokens (`tokens/tokens.json`; the full measured values for strokes, figure, captions and audio targets are in `tokens/measured-values.json`)

| Token | Value | Note |
|---|---|---|
| Canvas | 1920×1080, `#FFFFFF` | A1 light |
| Line colour | `#000000` | figure, desk and chair, floor |
| Red (distraction) | `#E5262D` | phone, battery, arrows, red cross, sticky note, "Resist" and so on |
| Blue (focus) | `#1F5BFF` | notebook, timer, desk glow, check mark, speech bubble |
| Stroke width | figure and props 8; thin helper lines (floor, ticks) 6; icons 7 and 6 | [measured], from `make_svgs.py` |
| Head | circle, radius 52, no fill | |
| Font | `SourceHanSansCN-Bold` (Source Han Sans Bold, from VN's library, downloaded on first use) | captions and in-scene text |
| Caption style | `black_fill` (white text on a black box) | VN's `caption_style` |
| Caption size / position | 11.2 (VN units) / x 0.5, y 0.9 | the user's final values [measured]; 20 was too big |

## 2. Media and inputs (`manifest.json` → `inputs`)

| Input | Source | Note |
|---|---|---|
| Topic and script | the user / Claude (`prompts.md` group 1) | confirm before going on |
| Voice | a VN preset (`search_resources tts_voice zh` for Chinese), chosen by the user after listening | 0.008 credits per character |
| Picture | storyboard JSON → SVG generated by `engine/` (poses and props in `reusable/pose-sheet/`); the first sample used `tools/make_scene*.py` | free |
| Sound effects | VN presets | free |

## 3. How to make it in VN (measured in VN 1.8.0)

| Effect | In VN | Notes |
|---|---|---|
| SVG base on the main track | `add_clips`, `scaleMode: fit`, one `_base.svg` per shot (hand-written scripts; the engine puts colour blocks there) | |
| Element layers | `add_overlay`, `fit: fit`, `frame` = `{0,0,1,1}` for a full-frame layer, or the tight frame of rule 3 | |
| Element motion | `set_keyframes`: `opacity`, `x`, `y`, `scale`, `rotation`, `easing` such as `back-out`, `cubic-out`, `ease`, `ease-in` | judge the feel in continuous playback, not on extracted frames |
| Rotation | small picture with `frame` centred on the pivot, `rotation` keyframes | for example a clock or a timer |
| One-line captions | `import_srt` + `captionStyle: black_fill` + `update_text` (font, y) | |
| In-scene text | `add_text` + keyframes (fade in, tilt with `rotation`, `scale` bounce) | |
| Hide the long voiced captions | give them `opacity: 0` keyframes | the sound stays |
| Narration | `generate_tts` (the whole text as one line) | |
| Sound effects | `add_audio kind: sound-effect`, `volume` 0.35–0.4 | |
| Loudness | `volume` keyframes on the voiced captions; export audio only, then `analyze_audio` | the sample: −16.2 LUFS / −1.2 dBTP |
| Time of each sentence | `export_project audioOnly` → `analyze_audio silence` | |
| Export the finished video | `export_project` | |
| Black frame check | `extract_frame` (one frame every 0.5 s) + `tools/check_black_frames.py` | no ffmpeg needed; `detect_scenes` scores hard cuts on white very low and misses them, do not rely on it |
| A really swinging door / frame-by-frame walk / complex path | not in this skill | not possible |

## 4. Cost and privacy

- Credits: TTS only (this video: 220 Chinese characters ≈ 1.9 credits; about 2.5 for all steps). Picture, sound effects and captions are free.
- Upload of user media: **the voice-over sends the narration text to VN's cloud** (`generate_tts`); ask the user before doing it. This skill uploads no video or picture.
- No CawCut (`cawcut.enabled = false`).

## 5. Acceptance checklist

- [ ] The whole video has one look: white background, black lines, hollow round heads with no face, two arms and two legs each; at most 3 accent colours, and red/blue keep one meaning throughout
- [ ] Each shot matches one narration sentence, and every action the narration names is shown
- [ ] No whole-frame entrance, exit, transition or push/pull; only elements move
- [ ] **Rule 1**: every element that moves (or might move) is its own layer and still things are in the base; layers were split while drawing, not afterwards; rotating elements turn about their own centre
- [ ] **Rule 3**: every SVG element has a tight canvas (its `frame` is not the whole picture), and the base is split into objects
- [ ] **Rule 2**: every caption is one line (about 14 Chinese characters at most for Chinese narration) and none wraps (`split_captions.py --check` passes, confirmed on frames); split into semantic phrases, at the bottom y≈0.9, not covering the subject; VN's own long captions are hidden and their sound is still there
- [ ] Shot starts are within about 0.2 s of the start of the narration sentence (using measured pauses)
- [ ] Loudness −16 ±1 LUFS, true peak ≤ −1 dBTP (measured on the exported file, not the targets)
- [ ] The last frame holds about 0.5 s, with a deliberate ending (in this video an empty speech bubble held out, inviting comments)
- [ ] After export: specs right, duration matches the narration, black frame check passes (`extract_frame` + `check_black_frames.py`)

## 6. Do not copy

- This video's topic, lines, and particular words and metaphors such as "Willpower" and "Attention residue" (they are this video's content).
- The stories and account marks of the stickman-family samples; this skill has no third-party reference frames.

## 7. Open questions

- [?] Feel of the motion (shake size, bounce time): the user later changed the caption size and some in-scene text positions in VN, so these values have room to adjust.
- [?] No vertical version was made.
- [?] Estimating shot times by character count is off by up to about 1 s; the accuracy of measured pauses has not been cross-checked by a second method.
- [?] Whether the Helen Sun voice works: the failures were caused by newlines and it was not retried afterwards, so it is unknown whether Helen Sun itself is fine.

---

# Part B · video-style module

## B1. Pacing [measured] (this video; a shot lasts from the start of its narration sentence to the start of the next)

| Item | Value |
|---|---|
| Shots / duration | 16 shots, 52.27 s (including the 0.5 s hold on the last frame) |
| Shot length | average 3.27 s, shortest 2.38 (1.2), longest 4.15 (2.1) |
| Overlays | 35, average 2.2 per shot; at most 17 keyframes on one (shakes) |
| Cutting | all hard cuts; no transition effects |
| Shot lead over the sentence | 0.12 s (picture first) |
| Opening | within the first second: figure seated, clock turning, caption showing, narration from 0 s |
| Ending | 0.5 s hold after the narration; the last shot holds out an empty speech bubble (inviting comments) |

## B2. Element motion recipes (`set_keyframes`)

> These recipes are now the 15 presets of `engine/motions.py` (each with a default sound effect): write `{"preset": "drop_in", "at": 0.3}` in the storyboard; parameters are in `engine/README.md`. The table keeps the raw values tuned by hand on the first sample, made with full-frame layers, where x=y=0.5 is home. With tight canvases each layer's home is the centre of its own `frame`, and scale and rotation turn about the element's centre.

| Motion | Keyframes | Used on |
|---|---|---|
| Drop in | `opacity 0→1`, `y 0.45→0.5`, about 0.3 s, `back-out` | battery, phone, red cross, check mark, speech bubble |
| Fade in | `opacity 0→1`, 0.25–0.5 s | gaze lines, desk glow, text |
| Pop out in turn | each element slides home from an offset (such as `x 0.512, y 0.54`) while fading in, about 0.4 s apart | the four distraction icons |
| Shake | `x` alternates within ±0.004 (about ±8 px), steps of 0.1–0.25 s | phone, pen, gaze lines, trembling barbell (±0.003) |
| Blink / breathe | `opacity` alternates between 0.15–0.4 and 1, `ease` | battery cell, dashed line, blue rays |
| Move | `x` 0.5→0.677 while `y` alternates 0.494/0.5 (walking bob) | the figure walking to the door |
| Slide in | `x 0.62→0.5`, `cubic-out`, about 0.5 s | door panel |
| Scale bounce | `scale 0.5→1`, `back-out` | the large sticky note, "Attention residue" |
| Rotate | `rotation` linear, small picture with `frame` centred on the pivot | minute hand (360°), hour hand (30°), timer hand (300°) |
| Slide aside | `x 0.5→0.42`, `cubic-out` | barbell |

In-scene text is an element too: fade it in with `opacity`, and tilt it with the sticky note using `rotation` (-10, -6). **Once a text has keyframes, `update_text` can no longer move it; use `set_keyframes`** (the user changed its `y`).

## B3. Captions [measured/seen]

**One line; if it would be more, split.** Before writing the SRT, pass each narration sentence through `tools/split_captions.py` (default limit 14 Chinese characters), take the times from measured pauses (by character count if there are none), and use `--check` before the import. VN's long voiced captions from the TTS (about 13 s, 2–3 lines) are not captions and must be hidden.

| Item | Value |
|---|---|
| Count | 29, average 1.55 s (0.59–2.52), 2–12 Chinese characters each, average 7.1 [measured on the Chinese cues; `reusable/data/captions.example.srt` holds their English translation with the same times] |
| Phrasing | semantic phrases, 1–2 per sentence; trailing commas and full stops removed, question marks kept |
| Style / font | `black_fill` / Source Han Sans Bold |
| Size / position | 11.2 / bottom y=0.9, one line |
| Start and end | start = measured speech start; end = measured speech end + 0.18 s (not overlapping the next); the last one closes 0.1 s after the narration ends |

## B4. Audio [measured]

| Item | Value |
|---|---|
| Voice | Sage (VN, female, mid-low, unhurried), original speed, one voice throughout |
| Speech rate | 220 Chinese characters / 51.8 s ≈ 4.2 characters per second (with pauses) |
| Loudness | −16.2 LUFS, true peak −1.2 dBTP, loudness range 4.4 LU (with sound effects) |
| Narration gain | original −19.3 LUFS / −3.7 dBTP; volume factor 1.334 (+2.5 dB) |
| Sound effects | 15: small "pop" ×10 (0.13 s, volume 0.4), light "whoosh" ×3 (0.43 s, 0.35), "bling" ×2 (0.92 s, 0.4, only on the two reveals); preset ids in `reusable/vn-presets.json` |
| Music | none |

## B5. Relation to stickman-family

stickman-family goes "AI keyframes → CawCut/AI video"; **this skill is the "layered SVG + VN element motion" route for the same kind of content**: the whole picture is free and editable and the character stays fully consistent, at the price of a simple picture (A1 level) and element-level motion only. Both share the A1 character rules and the five-part narrative. For another look, see the row "Another look" in 0.1.

## B6. Visual themes

Besides A1 light, the engine draws A1 dark, B1, A2.1, B3, BP blueprint, CB chalkboard and IT pictogram. Colours, figure, background, fonts and how far each is verified are under "Visual themes" in `engine/README.md`; comparison in `reusable/themes/compare.jpg`. Looks that SVG does not suit (A2.2, A3–A8, B4, B6, B8, which rely on light or painterly texture) stay with stickman-family's AI generation route.

# Production flow

Two rules shape the order:
1. **Make the element assets (characters, scenes, props) before the storyboard.** Every shot in the storyboard names
   the assets it uses; nothing is drawn shot by shot.
2. **Make a sample of about 20 seconds first, and the whole video only after it is approved.** The sample is the
   **first SCENE** of the script (a few shots), done end to end.

Every stop needs the user's explicit yes before you go on. Before every paid step, give a price range.

## Three hard rules (for the whole flow)

### Rule 1: split layers while you draw the SVG, not afterwards

This applies to every shot drawn as SVG, whether it stands still or will move.
- **Draw each element that moves, or may move later, as its own layer** (transparent SVGs that line up when
  stacked). **Put what certainly never moves into the background picture**; do not cut it into pieces.
- In the script step (2), write for every shot which element moves, and split by that when drawing. The table that
  decides what to split is in `style-card.md` 3.3.
- Overlays always lie **above** the main-track background: if something in the background must cover an element,
  split that covering object into a layer too.
- Animate elements only: no entrance, exit or transition on the whole picture unless the user asks for one.
- The full method, its scripts and a finished sample are in the sister skill `vn-stickman-svg-layers` (installed
  separately; if it is not installed, ask the user, then run
  `npx skills add cawcut/vn-design --skill vn-stickman-svg-layers -g`).

### Rule 2: a caption is one line; split longer ones

- A caption is one line: about 14-18 Chinese characters, or at most 36 English characters. **B5 is the only
  exception** (its in-picture word block has up to 3 lines, each still one phrase). **Do not let VN wrap lines**: a
  wrapped line is cut off at the bottom of the picture and the highlighted word is placed wrongly.
- **Split while you make the SRT**: first at commas, then at conjunctions, then after grammatical particles, keeping
  fixed expressions whole. `tools/split_captions.py` splits by meaning and shares the time out by character count;
  its `--check` lists the SRT entries that would wrap. `tools/chunk_srt.py` splits an existing SRT in one go.
- VN's TTS turns a narration into voiced captions of about 13 seconds and 2-3 lines. These are not captions for the
  viewer: hide them with opacity keyframes (the sound stays); see `pitfalls.md`.

### Rule 3: give every SVG element the smallest canvas that holds it

- A layer's `viewBox` frames only that element (plus room for the stroke), and the overlay's `frame` is its share of
  the picture (x, y, width, height as fractions). **Do not give every element a 1920×1080 canvas.**
- Split the background into **objects** too (ground, hill, stairs, sofa, stick figure ...), each with a tight canvas,
  instead of one large background picture.
- Why: scaling and rotation turn about the element's own centre; in VN the selection box is the element, so dragging
  and aligning are easy; files stay small; moving an element only changes its `frame`.
- Keep drawing in the video's pixel space and change **only `viewBox` and `frame`**, so no path is rewritten.
  `tools/tight_svg.py` computes the bounding box and the `frame`.
- Exception: a full-frame colour or gradient background, or an element that fills the picture anyway.

## 14 steps

| # | Step | What to do | Notes |
|---|---|---|---|
| 1 | Idea | Topic, style, aspect ratio, length, language, remarks | To change the topic, change only this |
| 2 | Script | Idea → script pack, **grouped by SCENE**: each shot has `SHOT / TIME / VISUAL / MOTION / VO`, plus the full narration | A SCENE is about 3-5 shots and 15-25 s; size the words to the length (English: about 20-25 words per 10 s); the `VO` line is the caption text |
| 3 | Approve the script | The user edits or approves; if not approved, back to 2 | **Stop** |
| 4 | Voice and style | A preset or a custom one; listen and look at samples first; **choose fonts and caption styles from VN's resources** (`search_resources`, with a preview if needed) and record their ids | **Stop**; one voice for the whole video |
| 5a | **Element assets (first)** | Characters, scenes, props: samples → approval → the full set | **Stop**; repeat the same character anchor word for word; say in the prompt what must not appear (no people, no text); list the assets (id, file) for the storyboard. **If a character, job, mood or pose is missing, look at https://stickmanly.com/** (see `characters/README.md`) |
| 5b | Voice-over | Generate sentence by sentence and write down each length | Quote first; TTS previews underestimate badly. Animation and page times come from these lengths |
| 5c | Music, sound effects | Optional, per scene; VN presets first | |
| 6 | Storyboard | For each shot: assets used (`uses`), time (from the voice-over), caption text (from the script's VO), picture, animation route, footage, slots to replace later, its SCENE | The build script warns about an asset that does not exist |
| 7 | Animation | Choose a route for each shot (three levels, below) | Not every shot needs animation |
| 8 | Price stop 1 | Add up every paid step of the **sample** | **Stop** |
| 9 | **Sample: the first SCENE (about 20 s)** | End to end: assets → storyboard → voice → animation → build in VN (`vn_plan.py --scene <first scene>`) | The sample carries the whole chain (picture, animation, captions, voice, sound effects, loudness), so it tests the flow |
| 10 | Approve the sample | The user watches the preview; the full video only after approval | **Stop**; if rejected, redo only the part concerned (assets, storyboard, voice or animation), from 5a or 6 |
| 11 | Price stop 2 | Price the full video **from what the sample really cost**, not from preview estimates | **Stop** |
| 12 | The other SCENEs | Same way: missing assets → storyboard → animation → build in VN | Reuse the sample's assets; add assets only for new scenes |
| 13 | Approve the preview | The user watches the whole preview | **Stop**; if rejected, change only the shots concerned |
| 14 | Self-check → export | Format, length against the voice-over, loudness (−16 ±1 LUFS), no black frames | Report what you did not check; do not present a target as a measurement |

Black frames can be checked without ffmpeg: take a frame of the exported mp4 every 0.5 s with VN's
`extract_frame` and measure their brightness with `tools/check_black_frames.py` (for a white video a mean below 100
means a dark frame; the other way round for dark styles). Check loudness and true peak with VN's `analyze_audio`.

## Animation: three levels, chosen per shot

| Level | How | When |
|---|---|---|
| 1. In VN (default) | Keyframes (position, scale, opacity), entrance animations, overlays, masks, transitions, caption animations, colour-block progress bars | Everything VN can express: it stays editable |
| 2. Programmatic WebP / SVG | An animated WebP with transparency, laid over the video (it plays in VN) | **Only for what VN cannot do**: strokes drawn piece by piece, a fill rising, typing, a pop with a highlight. Render it to the written-down length and look at a contact sheet before building |
| 3. Keyframe → AI video | Make the key picture, get it approved, then generate the video (see `cawcut/README.md`) | A shot levels 1 and 2 cannot do. **Ask the user first**: which shots, why, about how many credits. **Off by default** |

- The storyboard names the route and the reason for every shot; do not pick one route for the whole video.
- Where a still with a slow push or pull is enough, do not go up a level.
- **SVG**: from VN 1.8.0 `add_overlay` takes SVG files, and `svgColors` recolours them colour by colour. Use SVG for
  static line and fill graphics in level 2. SVG alone does not draw a stroke piece by piece or raise a fill:
  approximate these with keyframes or a mask wipe, and bake a WebP only if that is not enough.
- A baked animation cannot have its text or colours changed in VN, only rendered again: bake only what VN cannot do.
- **Shots drawn as SVG follow rule 1.**

## Element assets (the output of 5a)

| Type | Contents | Requirements |
|---|---|---|
| Characters | Model sheet (front, side, several expressions) | Reuse the same anchor word for word; give each generation node only 1-3 clean references |
| Scenes | The background or set of each SCENE | No people and no text; in the chosen style |
| Props | Objects that appear again and again | One picture each, so they can be reused and replaced |

The storyboard lists them under `assets` (`characters` / `scenes` / `props`, each with `id` and `path`), and a shot
refers to them with `uses: ["character:ryan", "scene:desk", "prop:phone"]`.

## Storyboard fields (draft → final)

| Field | Meaning |
|---|---|
| Shot number / SCENE | `scene` decides which shots the sample takes |
| Assets used | `uses` |
| Time | Start and end in seconds, from the voice-over lengths |
| Caption text | The script's VO line; split by the skill's caption rules when building |
| Picture | One sentence: who, where, doing what |
| Animation route | 1 VN / 2 WebP-SVG / 3 AI video, with one sentence of reason |
| Footage | File, in point, crop |
| Replace slot | Footage to be swapped later (such as screenshots): replace with `replace_media` |
| Status | To be approved / approved / to be redone |

## Longer videos

- Generate the narration in one go, then cut it into scenes by silence detection, one spoken passage per sentence.
- Make the key pictures with one storyboard node per scene (see `cawcut/README.md`; 2×2 for landscape): run a sample
  first to confirm the style.
- Put screens, devices and logos on in VN (`modules/product-launch/`), not drawn by the AI; list the placeholder copy.
- After every 3-4 scenes write a handoff note and start a new session (`templates/HANDOFF-template.md`): reading a
  long session is the largest cost.

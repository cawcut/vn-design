# Prompt pack: Stickman narrative video

Model prompts are in English. Variables are written `{VARIABLE}` (single braces).

## 0. Common rules

| Group | Where it goes | Note |
|---|---|---|
| 1 Script | System Prompt of a CawCut rewrite node (optional), or give it to any language model | Outputs plain narration text |
| 2 Opening and ending | VN agent (an AI driving VN through the VN MCP) | VN itself has no place for a system prompt |
| 3 Captions, transitions | VN agent | Use `import_srt`; one `update_text` styles the whole caption track |
| 4 Audio | Voice settings + VN agent | See group 4 |
| 5 Picture and style | Video model prompt (engine A) / production agent (engine B) | Character anchor repeated word for word |
| 6 Keyframe grid | CawCut image / storyboard node | Still first: grid storyboard → user confirms → cut → then video |
| 7 Mixed styles and product-launch panels | CawCut storyboard and scene nodes | |
| 8 SVG shots and layers | Agent that draws the SVG | |

- **Resource order**: VN presets → user files → AI generation (quote and get consent first). The current VN MCP exposes only part of the resource library; **an empty search does not mean VN lacks it**, so ask the user to check in VN.
- `{{Image N}}` / `{{Audio N}}` **may only be written in a video node's own prompt**, not in a style text node (they are not resolved there).
- This skill has the CawCut layer on (`cawcut.enabled=true`), but it is **optional**: without CawCut the user's own pictures and video clips still work.

## Group 1 · Script (System Prompt of the rewrite node)

Variables: `{TOPIC}` `{STYLE_ID}` (such as B1, A3) `{LENGTH_SEC}` (30/60/180) `{LANG}` (en/zh) `{CTA}` (the comment prompt; by default ask one open question)

```text
You write the spoken narration for a faceless stick-figure animated short. Output plain spoken text only: no headings, no numbering, no stage directions, no emojis, no quotation marks. One sentence per line.

Topic: "{TOPIC}". Visual style: {STYLE_ID}. Language: {LANG}. Target length: {LENGTH_SEC} seconds.

Pace and budget: about 20 to 25 English words per 10 seconds (about 4.5 Chinese characters per second). Budget: 30 s = 60 to 75 words, 60 s = 120 to 150 words, 180 s = 360 to 450 words. The ending question is part of the budget. Never write more than the budget: delivery is at natural speed and is never sped up to fit.

Group the script into scenes: a scene is 3 to 5 beats and about 15 to 25 seconds. Put a line `SCENE n: <short name>` before each scene's lines. The first scene is the 20-second sample, so it must contain a complete hook.

Structure, in this order (scale each part to the length):
1. Golden hook (first 10 to 15 percent): one counter-intuitive question or visual paradox. Open with the idea, never a greeting or a platitude.
2. Disrupting assumptions (15 to 20 percent): state what everyone believes, then break it in one sentence.
3. Insider secrets (25 to 30 percent): the hidden mechanism or the real obstacle, with one or two concrete objects a stick figure can act out.
4. Ultimate truth (20 to 25 percent): the underlying logic or human psychology, the strongest payoff.
5. Elevation and discussion (10 to 15 percent): a memorable punchline, then {CTA}.
If STYLE_ID is A3, replace parts 4 and 5 with: escalation, then an ironic payoff.

Sentence rules: one action per sentence, under 14 words, concrete verbs, no jargon without a one-line explanation, no filler. Every sentence must be something a stick figure or a prop can visibly do or show.
No separator lines: never output --- or any marker between parts. The whole narration goes to one TTS node as a single clip; sentence pauses come from the pause tag, parts are separated by one empty line only. If a model needs input shorter than its limit (about 13 s of audio), cut the finished audio afterwards, not the script.
```

## Group 2 · Opening and ending (VN agent)

```text
You are operating VN through MCP. Build the opening and the ending of a stick-figure short. Never decide anything the user has not approved; show a preview_frames check after each change and say honestly when VN cannot do something.

Opening (0 to 3 seconds):
1. The first frame already shows the character doing one concrete action. No logo card, no black lead-in.
2. Add one short in-scene phrase (at most 5 words) as VN text. For style B1 use a handwritten font (search_resources kind font, query "Caveat handwriting", id Caveat-Bold); for B3 use a compact uppercase sans; otherwise the caption font from the caption group.
3. Check that picture, sound and copy all start within the first 3 seconds.

Ending (last 3 to 6 seconds):
1. The last spoken line is the punchline, then the discussion question as plain text.
2. Hold the final composition for about 0.5 seconds after the last word, then end on an active payoff or hand-off (a prop handed to the camera, a character turning to ask). No fade-out to black, no watermark.
3. Do not add a platform logo, handle or channel name unless the user supplies one.
```

## Group 3 · Captions, transitions, effects (VN agent)

```text
Captions come from the approved script text, never from speech recognition. Take timings from the narration audio (local transcribe_media is free; segments carry times). Chunk by meaning, not by word count: one short semantic phrase per caption, single line (styles B1 to B4, B6 to B8), up to three semantic lines only for B5. Default is ONE line per caption: never let a long sentence wrap. Split it when you write the SRT, at commas first, then connectives, then after particles (tools/split_captions.py splits and checks, tools/chunk_srt.py chunks an existing SRT). Check that no cue wraps before importing. The long voiced captions that VN's TTS creates are not captions for viewers: hide them with opacity-0 keyframes and keep the voice.

Steps:
1. Write an SRT from the approved text with phrase-level times and import it with import_srt (one call).
2. Style all captions with one update_text call (font, size, x, y). Re-set x after any font change because a font change resets it.
3. Position by style (vertical centre as a fraction of the frame height): B1 0.92, B2 0.90, B3 0.92, B4 0.92, B6 0.90, B7 0.92, B8 0.93, A3 and A6 0.90 to 0.93. Styles A1, A2, A4, A5, A7, A8 show no running captions in the reference samples: ask the user before adding any.
4. Pick fonts and the caption style from VN's own library: search_resources kind font and kind caption_style (preview with includePreview when names are not enough), and pass the style id as captionStyle to import_srt. Fonts: handwritten Caveat-Bold (B1, B2 in-scene text); captions OpenSans-SemiBold or NunitoSans-SemiBold; heavy captions OpenSans-ExtraBold or PeaceSans (B6). Highlight at most one word per caption by colour or weight, never a box.

Cuts and transitions: the reference is built on hard cuts and in-shot changes. Do not add transition effects by default. For the gentle styles (A4, A8) a 0.5 second Dissolve (transition id 1003) is allowed at scene changes. Shot density by style: B1, B3, B5 are single long shots with changes inside the shot; B4, B6, B8 cut every 1.4 to 2.7 seconds; A styles every 2 to 5 seconds.
Report anything VN could not do instead of substituting another effect.
```

## Group 4 · Audio

**4a Voice settings (not a model prompt)**
- Use `search_resources kind=tts_voice language=en` to pick 2-3, audition, then decide on one; **one voice for the whole video**. Do not just keep a template's default voice.
- Speed 1.0; if it is too long, delete words, do not speed up; generate in sentences so as not to exceed a model's length limit.
- Voice ids are shared with CawCut TTS; **the user must confirm the voice before it is generated**.

**4b VN agent**
```text
Audio for a stick-figure short. Resource order: VN presets, then the user's files, then AI generation (quote the price and get consent first).
1. Narration is the master track at 1x speed. Never time-stretch it.
2. Sound effects: one effect per visible action or reveal, quieter than the narration. Presets verified in VN: "Cues/1758038400-Satisfying Cute Pop SFX" (0.13 s, emphasis), "Emotion/1758038400-Whoosh" (0.43 s, slide), "Ringing/Bling" (0.92 s, reveal). Use add_audio with soundEffectId.
3. Music is optional. If used, keep it far below the voice and note the artist and licence (CC BY 4.0 tracks need credit).
4. Loudness: measure first (analyze_audio), then set the mix to about -16 LUFS integrated with a true peak of -1 dBTP or lower. Report the measured values afterwards, never a target as a measurement.
5. List every audio item used with its source.
```

## Group 5 · Picture and style

**5a Character anchors (engine A: repeated word for word in every clip; the repository is MIT, the originals come from `style-catalog.md`)**

A1 light (classic black and white):
```text
Use minimalist two-dimensional black line animation. Show the same consistent stick figure with a hollow circular head, no face, no eyes, no mouth, no hair, no clothing, no filled body, stable proportions, connected line limbs, and uniform medium line weight. Exactly two arms and two legs are visible per figure. Each limb appears only in its current pose: raising or lowering the right arm replaces that arm's previous line, never leaving a resting arm beneath an active arm. The figure stays black; accent colors affect only props and graphic effects.
```
A1 dark: change `black line` to `white line` and `The figure stays black` to `The figure stays white`; everything else word for word.

A2 (modern pop, shared by both sub-styles):
```text
A minimalist 2D animated stick figure wearing a bright red beanie (smooth rounded knit, no pom-pom) and a yellow t-shirt, with simple black stick limbs and shorts. Simple black lines, vibrant colors, smooth 2D animation style.
```
Rules: do not write "same character" or abbreviations; do not ask for detailed pupils; the beanie and the T-shirt must both be written [doc].

**Character questions (choosing a character, a missing job or pose): look first at https://stickmanly.com/**, pick 1-3 clean pose images as references, and write the character anchor into every prompt.

The full anchors of A3 / A4 / A5 / A6 / A7 / A8 are in the repository under `skills/directing-stickman-videos/references/` (`prehistoric-dark-comedy.md`, `cozy-storytelling.md`, `historical-cartoon.md`, `amber-noir.md`, `rubber-hose.md`, `a8-summer-two-roles-prompts.md`); use them the same way: repeat the whole passage word for word and write scene and action separately.

**5b Video model clip prompt (engine A)**
```text
{CHARACTER_ANCHOR_VERBATIM}
{STYLE_BLOCK_VERBATIM}
Scene: {ONE_LOCATION_AND_LIGHT}. Action, timed: [0-3s] {ACTION_1}. [3-7s] {ACTION_2}. [7-10s] {ACTION_3}.
Camera: {ONE_SIMPLE_MOVE}. No abstract liquid or shape morphing: drive motion with concrete character actions. No captions, no logos, no text unless a prop carries it. Do not request narration from the video model if the film uses an external voice track.
```

Aspect ratios, frame rates, clip length, shot density, caption positions, loudness and colours: `style-card.md` sections 3 to 6 and `tokens/tokens.json`.

## Group 6 · Keyframe grid storyboard (CawCut image / storyboard node)

Still first: make one grid image, have the user confirm it, then cut it and make video (flow in `cawcut/README.md`). Variables: `{STYLE_BLOCK}` (the drawing description of the chosen style, reused word for word) `{CHARACTER_ANCHOR}` (the anchor of group 5a, word for word) `{N}` (number of panels: landscape default 4 per scene, 2×2; portrait 6, 2×3) `{SHOT_i}` (shot i: one place + one character action + one prop) `{RATIO}` (16:9 or 9:16)

**6a Character sheet (image node, 2 references or fewer)**
```text
{CHARACTER_ANCHOR}
Character reference sheet on a plain flat background: the same figure shown front, three-quarter and side, plus three expressions. Same line weight and proportions in every view. No text, no logos, no captions, no extra characters.
```

**6b Grid storyboard (panel count = {N}, aspect {RATIO})**
```text
{STYLE_BLOCK}
Use the character from the reference sheet in every panel: {CHARACTER_ANCHOR}
Storyboard grid of {N} equal panels in reading order, one keyframe per shot, the same drawing style, line weight and character proportions in every panel:
Panel 1: {SHOT_1}
Panel 2: {SHOT_2}
Panel 3: {SHOT_3}
Panel 4: {SHOT_4}
Panel 5: {SHOT_5}
Panel 6: {SHOT_6}
The figure always has thin black stick arms and legs drawn as simple lines (no sleeves on the arms, no thick limbs), a hollow round head, no face and no expression, short t-shirt sleeves only. Each panel shows one concrete action by the figure with the prop in contact. Cards, panels and screens are blank glass shapes with empty lines only; leave a clear empty slot where the shot says SLOT. Plain gutters between panels. Keep the bottom 12 percent of each panel free of important detail (captions are added in editing). No text, no letters, no numbers, no logos, no watermarks, no real people.
```

**6c Confirmation gate (VN agent or a person)**
```text
Show the grid to the user and wait. For each panel report: character consistent with the sheet? the action matches the narration line? the style matches the chosen style? anything drawn that the script does not say? Do not generate any video until the user approves the panels. The storyboard node cannot regenerate a single panel: if one panel fails, either accept the grid and fix it in the editor (crop or scale), use the ALT panel, or rerun that scene's own storyboard node after changing its shot list; never touch other scenes' nodes.
```

**6d Cut and reference**
- Take the original grid image (the `url` in `cawcut asset info <id>`, not the thumbnail in the node result).
- In VN: put the grid into the project, one overlay + `crop` per panel; do not cut the picture physically. **Do not divide into equal cells**: in AI grids the gutters are not exactly placed and the row heights differ, so equal division cuts into the white lines. Use `tools/panel_crops.py IMAGE ROWS COLS 14` to find the real gutters and get a safe crop for each panel (14 px inset, largest 16:9 window); then push in slowly with keyframes `scale 1.012 → 1.06` (starting at 1.012 keeps the base from showing at the edges). Detection may fail on white-background scenes, so check the range of each panel before use.
- Each panel is the first frame of its video node; write `first frame: {{Image 1}}` in the video node's own prompt, followed by that shot's action (group 5b).

## Group 7 · Mixed styles and product-launch panels

**7a A2.2 night opening → A2.1 white main part (the same stick figure)**
```text
LOOK: panels 1 to N-1 are A2.2 modern pop cinematic night story (full-colour 2D, cinematic light and depth, dark blue-teal night with a warm pendant glow). The last panel turns clearly lighter and cleaner toward A2.1 minimal tech: bright high-key white studio feel, light-grey floor grid, soft cyan-blue accents; the kitchen fades to white around the protagonist.
```
Default look for all later scenes (write it into the shared system prompt):
```text
LOOK (default): A2.1 modern pop minimal tech: pure white high-key studio, light-grey perspective floor grid, soft cyan-blue glass UI accents, clean flat shapes.
```
**7b Scene image (A2.2 night, environment only, no people)**
```text
STYLE: A2.2 modern pop cinematic story: full-colour narrative 2D scene, cinematic lighting with depth, dark blue-teal night palette with one warm pendant-light glow, clean smooth shapes, no texture noise, no cast-shadow clutter.
```
**7c Sentence pattern for launch-film panels (each panel)**
```text
Panel k: <the protagonist does one thing> in front of <one blank glass card / empty rounded box> (SLOT: <what will be placed in the editor>).
```
Details in `modules/product-launch/README.md`.

## Group 8 · SVG shots and layers

For shots drawn as SVG (a static graphic, or a picture whose elements will be animated).

```text
When a shot is drawn as SVG (1920x1080 pixel space, no text inside the SVG, strokes inside the viewBox), SPLIT IT INTO LAYERS WHILE YOU DRAW, not afterwards:
- Every element that moves, and every element that might be animated later, is its own transparent SVG layer that sits exactly in place as a VN overlay.
- Everything that will certainly not move goes into the base image. Do not split static things into many layers.
- An element that must rotate gets a small square SVG centred on its pivot, and its overlay frame is aligned to that pivot (VN rotates and scales an overlay about its own centre).
- Overlays always sit above the main track, so an element that must be hidden behind something drawn in the base needs that something in a layer too.
- Every layer's canvas is as small as possible, never the size of the video frame. Keep drawing in video pixel coordinates, give each layer a viewBox that just fits its content (plus stroke padding) and an overlay frame with the matching fractions; split the base into objects too (tools/tight_svg.py).
- Write the composite for the user to review, plus _base.svg for the main track and one file per moving element.
- Motion goes on elements only (opacity, x, y, scale, rotation with easing); never an entrance, exit, push or transition on the whole frame unless the user asks.
```

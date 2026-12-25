# engine: storyboard-driven SVG stickman engine (standard library, Python 3.11)

**One JSON storyboard → composites, base and element layers, one-line captions and a VN plan (`plan.json`, every argument computed).** A new topic changes only the storyboard, not the code.

Run it from the skill folder (`python3 -m engine.<module>`); write the output to a project folder (such as `~/Movies/<project>/build`), not into the skill.

| Module | Role |
|---|---|
| `svgkit.py` | canvas (`Canvas(w, h)`; coordinates are fractions 0–1, sizes are design units of a 1080 px short edge), colour roles resolved from the themes in `tokens/themes/`, lines, circles, rectangles, full picture `doc()`, small rotation picture `pivot_doc()` / `pivot_frame()` |
| `stickman.py` | the figure: **body × arms × legs** combinations (4 × 13 × 7), positioned by the **hip**, can scale and flip; drawn per theme as line, hat and T-shirt, silhouette or pictogram, with faces in some themes; `hip_on_floor()` puts the feet on the floor line |
| `props.py` | 44 props and icons (desk and chair, sofa, clock, timer, mountain, steps, door, phone, notebook, barbell, sticky note, speech bubble, thought bubble, battery, brain, bell, check, cross, arrow, rays, spark, question mark, sweat drop, dashed line, any polygon `poly`...) |
| `motions.py` | 15 element motion presets, each with a default sound effect (drop → pop, slide → whoosh, reveal → bling) |
| `timing.py` | maps the silences found by `analyze_audio` to each narration sentence and comma pause (measured), or estimates by character count (placeholder) |
| `build.py` | storyboard + timing → all files, `plan.json` and `report.md` |
| `lint_svg.py` | style rule check: colours only from the theme, no `<text>`, stroke widths in the allowed set, paths inside the canvas, no gradients or filters |
| `render.py` | renders SVG to PNG and a contact sheet locally (macOS `qlmanage` + system ffmpeg), to look without importing into VN |
| `pose_sheet.py` | generates the pose and prop sheets in `reusable/pose-sheet/` |
| `tests/` | `python3 -m pytest -q engine/tests -c engine/tests/pytest.ini` (includes a check of the timing map against the first sample's measured pauses) |

## Visual themes

The same storyboard can be drawn in another theme: write `"style": "B1"` at the top of the storyboard, or pass `engine.build --style B1`. Theme files are in `tokens/themes/` (colours, stroke width, figure variant, background texture, caption and fonts). The engine writes colours by role (`ink` / `red` / `blue` / `bg` and so on) and turns them into real colours per theme when drawing. Comparison: `reusable/themes/compare.jpg` (8 themes, made by `tools/make_compare.py`).

| Theme | Picture | Figure | Background (the only full-frame SVG allowed) | Caption / in-scene text font |
|---|---|---|---|---|
| `A1-light` (default) | pure white, black lines, red = distraction, blue = focus | hollow round head, no face | none (white colour block on the main track) | Source Han Sans Bold |
| `A1-dark` | near-black `#0C0C0C`, white lines, bright red and blue | the same (white lines) | none | Source Han Sans Bold |
| `B1` minimal hand-drawn | warm paper `#FDFDFC`, faint grid, slightly wobbly lines (as if by hand), stroke ×0.8 | small head, limbs 1.1× longer (slimmer); **can have faces** (storyboard `"face": "neutral/happy/sad/worried/shock"`) | faint 64 px grid | `TsangerShuYuanT-W05` (for Chinese: VN MCP found no handwriting font and this is the closest; for Latin text use Caveat-Bold); dark ink captions on a paper colour box |
| `A2.1` minimal tech | near-white studio, light grey perspective floor grid, cyan accent | **red beanie + yellow T-shirt + black shorts**, thin limbs | perspective floor grid (horizon 0.62) | Source Han Sans Bold; the `glass_card` prop is a blank glass card (stack interfaces or screenshots on it in VN) |
| `B3` retro TV | near-black, white silhouette, restrained scanlines | **solid white head, thick limbs** (silhouette) | 6 px scanlines | `TsangerYuMo-W04` (square and strong, like poster lettering) |
| `BP` blueprint | deep blue sheet `#0E3F73`, thin white lines (stroke ×0.85), pale cyan-blue = focus, coral = distraction | A1 line figure **with small round joints at hips, knees and elbows** (like a drafting mannequin) | 32 px grid, every 4th line heavier, inner border | Source Han Sans Bold |
| `CB` chalkboard | deep green board, chalk-white lines (jitter 2.0), powder blue = focus, pink = distraction | small head, limbs 1.05×, **can have faces** (as B1) | chalk dust smudges (solid ellipses, no filter) + wooden frame | `TsangerShuYuanT-W05` (as B1; no Chinese chalk font found) |
| `IT` pictogram infographic | warm paper `#F7F4EC`, solid navy figure, red and blue accents (stroke ×1.25) | **solid round head detached from the body, thick rounded limbs** (restroom-sign person) | 48 px dot matrix (very faint) | Source Han Sans Bold |

- Faces are drawn only in themes that allow them (B1 and CB); other themes ignore `face`, so one storyboard serves all.
- In A2.1 the shirt is under the arms and the short sleeves over them; the beanie has no pompom (A2 anchor).
- A background texture is one full-frame SVG (the exception to rule 3: the texture really fills the frame), added once in `plan.json` as the lowest overlay from start to end; a solid background is just the main track colour block.
- To add a theme, copy a `tokens/themes/*.json` and change colours and parameters; for a new way to draw the figure or a new texture, add a branch for the `variant` in `stickman.figure` or in `svgkit.background_svg`.

## How to run a video

```bash
cd <this skill's folder>
B=~/Movies/<project>/build
# 1. static keyframes (no voice-over needed): one scene at a time, shown to the user for approval
python3 -m engine.build <storyboard>.json --out $B --scene 1
python3 -m engine.lint_svg $B/layers
python3 -m engine.render $B/composites --sheet $B/scene1.jpg
# 2. after the voice-over (VN generate_tts, the text as one line) → export audio only → analyze_audio silence(-38 dB, 0.2 s) → save as silences.json
python3 -m engine.timing <storyboard>.json --silences silences.json --vo-end <end of narration, s> -o $B/timing.json
# 3. sample gate: the first scene end to end
python3 -m engine.build <storyboard>.json --timing $B/timing.json --out $B/scene1 --scene 1
# 4. the whole video
python3 -m engine.build <storyboard>.json --timing $B/timing.json --out $B/full
```

Then the agent calls VN MCP **in the order of `plan.json`** (see "Rules for executing the plan").

## Storyboard (JSON)

```json
{
  "title": "…", "canvas": {"w": 1920, "h": 1080},
  "narration": ["First whole sentence.", "Second whole sentence."],
  "shots": [
    {"id": "1.1", "scene": 1, "sentences": [0],
     "base":   [ {"prop": "floor"}, {"figure": {"x": 0.27, "floor": 0.796, "arms": "down"}}, {"prop": "mountain", "x": 0.68, "y": 0.796} ],
     "layers": [ {"name": "qmark", "elements": [{"prop": "question_mark", "x": 0.31, "y": 0.17}],
                  "motions": [{"preset": "drop_in", "at": 0.3}]},
                 {"name": "flag", "elements": [{"prop": "flag", "x": 0.68, "y": 0.3056}], "motions": []} ],
     "texts":  [ {"content": "Lazy", "x": 0.43, "y": 0.33, "size": 44, "color": "red", "at": 0.4} ]}
  ]
}
```

- `narration`: **one item per sentence**, joined into one line for TTS. `sentences`: which of them this shot covers (the shot starts 0.12 s before the first).
- `base`: what does not move (**rule 1**). `layers`: elements that move or **might move**, one named layer each; split them even when `motions` is empty (motion can then be added without redrawing).
- Element: `{"prop": name, "x", "y", "s", …prop arguments}` or `{"figure": {"x", "y" or "floor", "body", "arms", "legs", "s", "flip", "col"}}`. Coordinates are fractions of the canvas. Prop and pose names are in `reusable/pose-sheet/INDEX.md`.
- **A layer that rotates or scales** about a chosen point takes `"pivot": [x, y]` (the centre, as fractions) and `"box": [width, height]` (design units, large enough for the element); the engine makes a small picture centred on the pivot and computes the overlay `frame`.
- `texts`: in-scene text (VN text items, not part of the SVG), faded in; may take `rotation`.
- Write colours as `ink` / `red` / `blue` (roles), not hex.

## Motion presets (`motions.py`)

| Preset | What it does | Default sound | Common parameters |
|---|---|---|---|
| `drop_in` | falls from above and fades in | pop | `dy` 0.05, `dur` 0.3 |
| `pop_from` | springs home from an offset and fades in | pop | `dx`, `dy` |
| `fade_in` / `fade_out` | fade in / out | none | `dur` |
| `scale_pop` | grows from small with a bounce (only for pivot layers or elements at the centre of the picture) | bling | `start` 0.5 |
| `slide_in` | appears offset and slides into place | whoosh | `dx` 0.12 |
| `slide_to` | slides from its place to a new one and stays | whoosh | `dx`, `dy` |
| `jiggle` | quick side-to-side shake, back to place | none | `amp` 0.004, `count` |
| `tremble` | keeps shaking | none | `amp` 0.003, `dur` |
| `blink` / `breathe` | opacity rises and falls | none | `low`, `period`, `count` |
| `walk` | walks right with a bob | none | `dx`, `steps`, `step` |
| `rotate` | turns about the centre (pivot layer) | none | `deg`, `dur` |
| `grow` | scales from 1 to `to` (pivot layer, pivot at the foot of the object) | none | `to`, `dur` |
| `drip` | falls and fades, repeated | none | `count` |

`at` = seconds from the start of the shot; several motions on one layer are merged in time order, each starting where the previous one stopped. Any preset's sound can be changed with `"sfx": null / "pop" / "whoosh" / "bling"`; more than 2 "bling" cues and `report.md` warns. **There is no preset for a whole-frame entrance, exit or transition.**

## The two routes (`--route`)

In both, the main track holds one colour block per shot, and every base object and element layer is an overlay.

| | `files` (default) | `inline` |
|---|---|---|
| Elements | `add_overlay` (at most 30 per call) | one `add_svg` per layer (the SVG source goes straight into VN; `update_svg` can change it by id) |
| Number of calls | few | many (one per layer) |
| Suits | many shots | few shots, frequent tweaks in VN |

## Rules for executing the plan (agent)

1. Call `get_project_changes` first (if someone changed the project in VN, tell the user); **only one session at a time works on a VN project**.
2. Execute `calls` in order. A `save` name is bound to the returned id (the `changedItemIds` of `add_overlay` match the `save` list in order); replace `$name` in arguments with that id and `$projectId` with the project id.
3. For the step with `for_each` (hiding the long voiced captions), first get their ids, starts and ends with `get_project view=captions`; **do it before `import_srt`**. Use 1.0 for `$gain` until loudness has been measured.
4. Look at every frame of the final `preview_frames`; judge motion feel on continuous playback (export the sample or have the user watch in VN) and say honestly what was checked.

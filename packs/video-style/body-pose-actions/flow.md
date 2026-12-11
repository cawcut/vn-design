# How to use this pack (step by step)

The engine is standard-library Python 3.11, and **nothing needs installing to write only the SVGs, `script.md` and `plan.json`** (the route for building in VN, or for pasting the script into a model, with the VN MCP). Only two things need local tools: `--video` (rendering `reference.mp4` locally) and `engine.sheet` (the PNG overview sheets) need macOS's built-in QuickLook (`qlmanage`) and the system ffmpeg (`brew install ffmpeg`); if you do not want to install ffmpeg, build `plan.json` in VN and use VN to preview and export. **Run `python3 -m engine.<module>` in the pack directory** (do not add `-I`, or `engine` will not be found). Write the output to your own project directory, not into the pack.

## Confirm the style first
**Before you start, ask the user which style they want (flat / skeleton / outline), and carry on after they answer**; if they already named one, use it. The differences and purposes of the three are in style card section 5. Every `engine.build` / `engine.sheet` command after that takes `--style <the chosen style>`. If several are wanted (for example the colour version to look at and the skeleton version as a reference), ask about each and write each to its own folder: `out/`, `out-skeleton/`, `out-outline/`.

## 0. Write the timeline
Copy `example/timeline-demo.json` and change `segments` (action name, `dur`, facing `facing`, start and end positions `x0/x1`). For action names see style-card section 3.
- To make the figure large: `"camera": "follow"`, `scale` 1.0-1.2.
- To use a fixed camera: `"camera": "static"`, `scale` about 0.7, and write the positions `x0/x1` as fractions of the frame width.
- Auto show / runway: add `{"type": "car", "x": rear-of-car position, "facing": "right"}` to `props` and set `"ground": "runway"`; walk the catwalk in a segment (`catwalk`) and then continue with `runway_pose`. Example: `scenarios/autoshow/5s/`.
- Multi-shot: write `world` at the top level (runway and car, in units of body height) and `"shots": [...]`, where each shot writes only its own camera (`camera`/`scale`/`ground_y`/`view_x`/`cam_x`/`perspective`) and `segments` (see `scenarios/autoshow/20s/timeline.json`); the figure's position only needs `wx0` in the first segment (or `start_x` at the top level) and is handed over automatically afterwards. Use this form if you want "the relative position of the person and the car to be sensible in every shot". With the car on the runway and the person walking right beside the car body: `world.half_width` 1.5, `car.lateral` 0.85, `model_lat` 0.1; for the hand trailing along the car body use `catwalk_front_touch` / `catwalk_back_touch`, and for leaning use `lean_car_front` (close-up = set `cam_x` 1.5-2 body heights in front of her).
- To sit on a chair: write `props` as `{"type": "chair", "x": position of the chair back, "facing": "left" or "right"}` and write `"@chair"` for the `x1` of the walk there; the chair's facing = the person's facing after sitting down. The person walks over, turns round, then sits, so the "walk" facing and the "sit down" facing are opposite, and a 0.5-second `stand` goes in between (the facing changes, and the script will write "turn round first").

## 1. Generate
```bash
python3 -m engine.build my-timeline.json out/ --video
```
The terminal first prints warnings: **sliding** (the distance and the number of cycles do not match), **tempo** (a cycle outside the natural range), **facing flip** (no turn action). If there is a sliding or tempo warning, change `dur` or `x1` until there is none.

You get:

| File | Use |
|---|---|
| `out/reference.mp4` | Reference video (1280×720, 30 fps, rendered locally, about 7 seconds to produce 12 seconds). Feed it straight to the video model |
| `out/script.md` | Segment-by-segment action script, to paste into the prompt (see prompts.md) |
| `out/plan.json` | The operation list for VN (`add_svg` + position keyframes), with absolute paths already |
| `out/svg/` | The flip-book SVG of each segment, plus the ground / chair SVGs |
| `out/poses/` | One static SVG for each key pose of the actions used |

`--joints` adds white dots at the joints (a clearer skeleton, 7 more elements); `--size` changes the video width; `--flip-fps` changes the flip-book frame rate (default 12).

## 1.1 Skeleton version / splitting into chunks (for video models)
```bash
python3 -m engine.build my.json out-skeleton/ --style skeleton --video   # white skeleton on black, posture reference
python3 -m engine.build my.json out-outline/ --style outline --video     # black outlines on white (a cross-section illustration look); actions and positions are the same as in the colour version
python3 -m engine.build my.json out/ --video --max-seg 15                # split every 15 seconds: out/chunks/chunk_NN.{md,mp4}
```
**Per shot**: `out/shots/` holds for each shot a `shot_NN.mp4`, a `shot_NN.md` and first-frame and last-frame pngs, which suits timelines with longer shots (>= 2 seconds) that are generated shot by shot and then cut together; for the 0.3-1 second quick cuts of the samples use `chunks/`.

Many models generate at most about 15 seconds at a time: for each chunk use `chunk_NN.mp4` as the reference and `chunk_NN.md` as the script, and repeat the "world and blocking" in the prompt. The colour version suits people to look at and for building in VN, and the skeleton version suits being the reference video (the model will not pick up the colour-block look); you can generate a small sample from each and compare.

## 2. Route one: use reference.mp4 directly as the reference video
1. Pull frames to check: `ffmpeg -i out/reference.mp4 -vf "fps=1.4,scale=640:-1,tile=4x4" -frames:v 1 contact.png`, and look at the facing, the feet on the ground, and the hip landing on the chair seat when sitting down.
2. Write the prompt following group A of prompts.md, and put the content of `out/script.md` into `{{action script}}`.
3. The first time, make a small sample following "How to verify" at the end of prompts.md.

## 3. Route two: build it in VN (when you need to overlay other footage, or to export a finished video)
The principle is the same as the bust-face-expressions pack: **edit inside one VN project only**; do not use `get_items` to read SVG details (the output is very long); look at each batch with the `preview_frames` sheet.
1. Create a 16:9 project and put one colour block of the same colour as the background (`background` in `tokens/tokens.json`) on the main track, with **duration = `total_sec` of `plan.json`** (an overlay cannot exceed the main track). The colour-block image is made with one command (put it in a directory VN can read): `ffmpeg -f lavfi -i color=c=0x1B2644:s=1920x1080 -frames:v 1 ~/Movies/VN/MCP/inbox/bg.png`, and use `clips: [{path, durationSec}]` in `create_project`.
2. `begin_task`, then follow the `operations` of `plan.json` in order, one `add_svg` at a time: first `world` (follow camera) or `ground`/`chair`, then each action segment.
3. After each addition look at `layer`: the ground / chair at the bottom and the figure on top (`add_svg` lands on the lowest free layer).
4. With a static camera, a walk/run segment has one `set_keyframes` (x and y are **centre points** and must be within 0-1); with a follow camera the figure does not move, the ground scrolls inside the SVG, and there are no keyframes.
5. Preview 12-16 points before exporting; after `export_project`, check the size, frame rate and duration with `ffprobe`.

## 3.0 Pre-landing check (automatic)
At the end `build` runs `tools/plan_lint.py` automatically: keyframe x/y outside 0-1, an overlay longer than the main track, a bad SVG path or viewBox and so on are reported as errors straight away, and **do not call VN while there is an ERROR**. It can also be run alone: `python3 tools/plan_lint.py out/plan.json`.

## 3.1 Syncing VN after changing the timeline (do not rebuild the project)
1. Run `build` again; work out what to do with the id table: `python3 tools/vn_sync.py steps out/plan.json vn-items.json` -> `remove` (the VN ids to delete), `add` (the operations to add again, in plan order), `keep` (untouched).
2. `remove_items` deletes `remove`; then follow the order of `add` with `add_svg` + `set_keyframes` (`set_keyframes` uses the id returned by the `add_svg` with the same key).
3. **Register immediately after every `add_svg`**: `python3 tools/vn_sync.py record vn-items.json out/plan.json KEY returned-id --project project-id`. The sample's id table is in `scenarios/autoshow/20s/vn-items.json` (project 62).
4. To see only the difference between old and new: `python3 tools/plan_diff.py old-plan.json new-plan.json`.

## 4. Changes
- To change the rhythm or position of an action: change the timeline and rerun, then for each SVG swap in the new file with `update_svg` / `trim_clip`.
- To change colours / line widths: change `engine/tokens.json` (the engine's full palette and line widths; `tokens/tokens.json` lists the main colours) and rerun; to change proportions: change `reusable/rig.json`.
- New action: style-card section 5.

## 5. Self-check
```bash
python3 -m pytest -q engine/tests          # all pass
python3 -m engine.slide walk run           # stride and sliding
python3 -m engine.sheet walk sit_down --out /tmp/sheets   # a strip of key-pose PNGs
```

## Parkour (`scenarios/parkour/`)
1. Read `scenarios/parkour/README.md`; the structures and route are in `venue.json` (units of body height, 1 = 1.75 m). To change the structures: edit `venue.json`, and the structures on the route automatically become obstacles.
2. Copy `scenarios/parkour/10s/timeline.json`: `"venue"` at the top level, and each shot writes its own camera (`camera`: follow / static, `scale` controls the shot size, `view_x` / `view_x1` control fixed and panning views, `follow_y` makes the tracking shot follow the height up and down), and the segments write the action and `obstacle`. **No coordinates need writing**: an action with an `obstacle` works out its own start and end points (the speed vault takes off 0.675 in front of the box and lands 0.55 behind it, the climb takes off 0.575 in front of the wall and lands 0.1 onto the platform, the drop walks off from 0.1 inside the platform edge, the leap takes off 0.075 inside the edge of the platform under the feet and lands 0.875 past the front edge of the platform opposite, and the forward roll advances 1.5); write a run-up as `{"action": "run", "to": "next"}`, which runs to the next action's take-off point (the next action may be in the next shot), with the step count set by the distance and the duration automatic; when the distance does not make a whole number of strides it warns and tells you how far and in which direction to move the start point. Only `start_x` has to be written; `wx0` / `wx1` can still be used to override when needed.
3. `python3 -m engine.build my.json out/ --video` (and run it once more with `--style skeleton` for the skeleton version). Look at the warnings: sliding, tempo, `grab` (hand N px from the obstacle), "inside the obstacle / walked off the edge".
4. The position reference is in `out/layout/` (plan view + elevation + camera coverage) and `script.md` (position a->b m | obstacle height h m), both produced by that build command (they are generated, not shipped); for the prompt template see `scenarios/parkour/10s/prompt.md`.
5. For close-ups, extreme close-ups and different angles: add `focus` to a shot (framing the hands / feet / chest), `view: rear/front/top` (rear chase, head-on, top-down, with `cam_h` setting the height); to continue the same action on another camera use `part`. Sample: `scenarios/parkour/coverage/timeline.json`, explained in the "Cameras" table of `scenarios/parkour/README.md`. Perspective and top-down shots are `add_overlay` clips in `plan.json` (`out/clips/`).
6. After changing an action or pose run `python3 -m pytest -q engine/tests` (which covers feet/knees through the obstacle, hand on the obstacle, the roll, and landing).

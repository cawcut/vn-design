# Style card: full-body action poses (Body Pose Actions)

## 0. Style assumption (one sentence)
**A flat, solid-colour full-body little figure (the same palette as the half-length figure in the bust-face-expressions pack), whose torso and limbs are drawn with just a dozen or so round-capped lines; side view at eye level, with the near and far limbs told apart by two shades; the aim is not to look good but to make "who is walking, running, sitting, standing, and how the limbs are arranged" clear at a glance, as an action reference for AI video.**

There has been only one production run and no second reference, so "essence" and "accident" cannot be told apart. **[meas]** = a value actually used in the engine or measured by script; **[seen]** = judged by eye from rendered images; **[infer]** = inferred; **[?]** = unconfirmed.

## 0.1 Core style (must be kept) vs adjustable parameters

| Core (must be kept) | Adjustable parameters (starting values, may be changed) |
|---|---|
| One person, one fixed set of proportions, no facial detail (only an eye dot and a nose dot, to show facing) [meas] | Colours (tokens/tokens.json), body-height proportions (reusable/rig.json) |
| All round-capped lines: torso 62 px, legs 34, arms 26, feet 26; no gradients, no text, no filters [meas] | Line widths, whether to draw white joint dots (`--joints`) |
| Near-side limbs light, far-side limbs one shade darker (arms, legs, feet) [meas] | How big the light/dark difference is |
| One ground line, with the feet always on the line (leaving it only when airborne) [meas] | Ground tick spacing, whether to include a chair |
| Angles are absolute angles (relative to the world, not to the parent bone) [meas] | The specific angles of each pose |
| An action = several key poses + timing; looping actions are computed by cycle, and displacement is worked out from the stride [meas] | Cycle length, how fast the run is |
| Fixed camera, side view at eye level; front view only for waving and jumping jacks [meas] | Frame size (default 1920×1080), follow camera / static camera |

### How to shrink it for fewer assets / different frame sizes
- When the frame cannot hold the whole path: use the **follow camera** (`"camera": "follow"`, the figure fixed at `follow_x`, the ground and chair scrolling), so the figure can be drawn large; or use a static camera and lower `scale` to about 0.7 [meas].
- Portrait (9:16): change `canvas` to `[1080, 1920]` and take `scale` as 0.9-1.0; the figure is 480 px × scale tall, which should be under 60% of the canvas height [infer].
- When the action you need is not in the table: assemble it from the closest action first (for example "crouching to tie a shoelace" = hold `crouch`), or add a new pose per section 5 (edit JSON only, no code).
- If you need hands and fingers, or going up and down stairs: **this pack does not support them** (see section 8); use real footage or another tool. Use `turn` for turning round; for the parkour vault, climb, drop and roll see the end of section 3.

### Multi-shot, world coordinates, camera, IK, turning, segment splitting
These are implementation details, see [engine/README.md](engine/README.md); for the auto show scenario see [scenarios/autoshow/README.md](scenarios/autoshow/README.md).

## 1. The figure and the canvas

Canvas 1920×1080 (16:9) [meas]. Standard body height is about 480 px (44% of the frame height), and `scale` scales everything together. Proportions (reusable/rig.json) [meas]:

| Part | Length px | Part | Length px |
|---|---|---|---|
| Head radius | 36 | Thigh | 118 |
| Neck (neck base to head centre) | 52 | Shin | 112 |
| Torso (hip to neck base) | 165 | Foot (ankle to toe) | 50 |
| Upper arm | 92 | Forearm | 86 |

Colours (tokens/tokens.json, taken from the palette of the bust-face-expressions pack): background `#1B2644`, skin `#F2C4A3` (far side `#D49A74`), top `#C7322F`, trousers near `#6C93D1` / far `#42649E`, shoes near `#F4F4F4` / far `#B9BFCC`, hair `#6B4226`, ground `#4A5A8A`, chair `#7A86A8`.

The SVG of one pose: 12-15 elements, about 1.1 KB (measured over 52 key poses, largest 1104 bytes) [meas]. Order (side view): chair -> far arm -> far leg -> torso -> neck -> near leg -> head (hair, face, nose, eye) -> near arm.

## 2. Angle conventions (every pose table follows this)

| Part | Zero degrees | Positive direction |
|---|---|---|
| Torso `torso`, head `head` | Straight up | Leaning forward in the facing direction (side view) / towards the right of the frame (front view) |
| Upper arm, forearm, thigh, shin | Straight down | Swinging forward in the facing direction / towards the right of the frame |
| Foot | Horizontal, pointing forward | Toes up is positive (toes down is negative) |
| `hx` | — | Hip translation along the facing direction in px (-92 backwards when sitting down) |
| `air` | — | Airborne height in px (the flight phase of a jump or run) |

- Angles are **absolute**: an arm "hanging at the side" is always 0 degrees, however far the torso leans; a bent knee = the shin angle is smaller than the thigh angle.
- The hip height need not be written: the engine automatically puts the lowest foot point on the ground line (minus `air`) [meas].
- `n`/`f` = near / far side (side view); `l`/`r` = left / right of the frame (front view).

## 3. Action vocabulary (35: 15 generic in reusable/, 10 autoshow in scenarios/autoshow/, 7 parkour in scenarios/parkour/, 3 sore-throat-care in scenarios/sore-throat-care/)

| Action | View | Type | Default duration | Key poses | Notes |
|---|---|---|---|---|---|
| `stand` | side | hold | — | stand | Standing straight, arms hanging naturally |
| `walk` | side | loop (mirrored) | cycle 1.0 s (0.8-1.4) | contact -> down -> pass -> up, with left and right swapped in the second half of the cycle | 2 steps per cycle, stride 359 px/cycle, torso leaning forward 3° [meas] |
| `turn` | side -> front/back -> side | macro | 0.8 s | stand -> `stand_front` (or `stand_back`) -> stand | Turning round: the timeline writes `{"action": "turn", "to": "left", "via": "front"}`, and the engine expands it into three small segments (0.3/0.4/0.3), so there is no more "instant flip" warning |
| `stand_back` | back | hold | — | stand_front | Standing with the back to the camera (used when a turn passes through the back) |
| `run` | side | loop (mirrored) | cycle 0.7 s (0.5-0.9) | contact -> low -> push -> flight | Forward lean 12°, elbows about 90°, two flight phases per cycle, stride 684 px/cycle [meas] |
| `jump` | side | sequence | 1.2 s | stand -> load (crouch) -> push -> apex (120 px in the air) -> land -> stand | Jump on the spot |
| `crouch` | side | sequence | 1.4 s | stand -> crouch (hold) -> stand | Deep squat, torso leaning forward 38° |
| `pick_up` | side | sequence | 2.2 s | stand -> bend_squat (hand touches the floor) -> bend_rise -> stand | Bending the knees and leaning forward 60° to pick something up |
| `reach_up` | side | sequence | 1.6 s | stand -> reach_up (on tiptoe, hand raised) -> stand | Head tilted up to look at the hand |
| `sit_down` | side | sequence | 1.8 s | stand -> sit_prep -> sit_mid -> sit_touch -> sit | Sitting down with the back to the chair, hip moving back 92 px |
| `sit` | side | hold | — | sit | Sitting upright, hands on the thighs |
| `stand_up` | side | sequence | 1.6 s | `sit_down` played in reverse | Standing up |
| `stand_front` | front | hold | — | stand_front | Standing facing the camera |
| `wave` | front | loop | cycle 0.7 s | wave_a <-> wave_b | Waving the right hand (right of the frame) |
| `jumping_jack` | front | loop | cycle 0.8 s | jj_closed <-> jj_open | Jumping jack |

**Parkour scenario (7 actions, details in [scenarios/parkour/README.md](scenarios/parkour/README.md))**

| Action | Default duration | Notes |
|---|---|---|
| `leap` | 0.85 s | One-foot take-off from a run-up, "running" in the air, landing across the gap with a deep knee bend; `wx1` sets the span [meas] |
| `speed_vault` | 1.1 s | Hand planted on the top of the obstacle (IK), hip above the top surface, both legs swinging over to one side; `obstacle` names the obstacle [meas] |
| `climb_up` | 1.8 s | Grab the wall edge and hang -> pull up -> press up -> fold the legs -> knee onto the platform -> stand; lands on top of the platform [meas] |
| `drop` | 1.3 s | Walk off the platform edge, free fall (2.2 m ≈ 0.65 s), land in a deep squat [meas] |
| `roll` | 1.0 s | A tucked forward roll with whole-body rotation 55°...305°, the back against the ground [meas] |
| `run_front` / `run_back` | cycle 0.7 s | Running head-on towards the camera / back view running away (loop, mirrored), elbows at right angles, knees high, two flight phases; they replace the side-view `run` only in the rear / head-on perspective cameras [meas] |

**Sore-throat scenario (3 actions, side view; `hold` puts a cup in the near hand, see `engine/props.py`)**

| Action | Default duration | Notes |
|---|---|---|
| `hold_throat` | 1.6 s | Standing -> the hand rises to the front of the throat (the elbow down) -> the head lowers a little more when swallowing -> hold |
| `drink` | 1.6 s | Seated with a cup: the cup is brought to the mouth, the head tilts back slightly for a sip, swallows, and the cup goes back onto the lap; the action carries `hold: cup` itself |
| `sit_decline` | cycle 0.6 s | Seated, the cup in the lap, the other hand raised to the chest with the palm outward and waved from side to side (no / saying nothing); a loop that carries `hold: cup` itself |

Overview picture: [00-style-board/style-board.jpg](00-style-board/style-board.jpg); all key poses of each action: `example/sheets/<action>.png` (auto show actions in `scenarios/autoshow/sheets/`, parkour actions in `scenarios/parkour/sheets/`).


## 3.1 Advanced features, timing and displacement rules, adding a new action
See [engine/README.md](engine/README.md).

## 5. Three styles (the same skeleton, drawn differently)
**Before using the pack, ask the user which one they want, and then continue** (no need to ask if they already named one).

| Style | Command | Purpose | How it is drawn |
|---|---|---|---|
| **flat** (default) | `--style flat` | To look at, and to lay over footage in VN | Dark-blue background, flat colours, no outlines (the palette in section 1 of this card) |
| **skeleton** | `--style skeleton` | As a reference video, so the model cannot learn the look | A white skeleton on black, props dark grey |
| **outline** | `--style outline` | A reference for finished videos in the explainer / cross-section illustration look, or when a white background is wanted | White background, a thin black outline on every shape, light flat fills; each part is drawn as a wider black line first and then the colour, so where parts overlap there is one black line (arm over torso, near leg over far leg, shoe over trouser hem); one pose has 43-45 elements and about 6-6.7 KB (measured over all key poses) (flat: 12-15 elements and about 1.1 KB; measured over all key poses) |

**The outline figure** (a character taken from the reference picture; only the drawing changes, not the skeleton and the times): head: a small round face + clumps of black curly hair (9 clumps from the side, 7 from the front, a ring from behind) + a profile nose, with ears from the front and the back; torso: a blue T-shirt, narrow at the chest (54) and wide at the hem (64); arms: a short sleeve (about 55% of the upper arm, a flat-cut cuff, a little wider than the arm), skin-coloured arms that taper from shoulder to wrist (shoulder 30 -> elbow 26 -> forearm 24 -> wrist 17), a round elbow, a small mitten hand with a thumb; legs: straight brown trousers tapering from thigh 46 -> knee 42 -> ankle 34, a flat-cut hem lifted 12 px above the ankle and lying over the mouth of the shoe, one shade darker on the far side; feet: low white slipper-shaped sports shoes (high at the ankle, low and round at the toe, one thickened black line for the sole; a white oval from the front). Colours: top `#0092ED`, trousers `#865542`, skin `#CC8B5C` (far side `#A86F45`), hair `#1A1A1A`, outline `#111111`; scene: ground and walls grey-green `#D7DAD4`, floors blue-grey `#798590`, earth grey `#C1CACA`, the car and the runway lights pipe green `#8AA745`, the car windows water blue `#74C9F3`. The part sizes are in `outline.shape` and the outline widths in `outline.ink` of `engine/tokens.json`.
**Not learned**: the slight wobble of the hand-drawn lines in the reference picture; the proportions of the figure (in the reference the head is smaller and the body more natural: the skeleton proportions are shared by the whole pack, and changing them would move the contacts and times of every action); small props such as a phone; the cross-section scene itself (floors, pipes, toilet). **When changing the style, only change `engine/tokens.json` and the drawing functions; do not change `reusable/rig.json` and the pose tables.**

## 6. VN feasibility (VN MCP 2026-12, verified in temporary projects)

| Approach | Conclusion |
|---|---|
| `add_svg` imports the action's flip-book SVG (`<animate>` switching opacity), starting to play at `atSec` | Supported; a 2-second walking segment plays frame by frame correctly [meas] |
| Ground / ticks / chair scrolled with `animateTransform translate` (`values` + `keyTimes`) inside the SVG | Supported; in the preview the ticks scroll and the chair enters from the right [meas] |
| Using `set_keyframes` to pan the whole SVG out of the frame | **Not supported**: `x` can only be 0-1 (the centre point is inside the frame), so the follow camera's scrolling is written inside the SVG [meas] |
| An overlay ending later than the main track | Errors; the main track (background colour block) must first be set to the total duration [meas] |
| The whole 5-second sample (`scenarios/autoshow/5s`: scrolling runway + car, flip-book catwalk, freeze pose) built in **one** VN project from plan.json | Supported: 3 `add_svg` calls, with the layer order naturally correct (scrolling background at the bottom, figure on top), and 8 preview frames match the local render [meas] |
| Flip-book SVGs for run, speed vault, climb, leap, drop, forward roll and so on | Supported: previewed in both the parkour 10-second sample (project 64) and the multi-camera sample (project 65), matching the local render [meas]; sitting down, standing up and jumping (general actions) have still **not been previewed in VN on their own** [?] |
| The 20-second 6-shot sample (`scenarios/autoshow/20s`: side tracking shot, front view with a hand trailing along the car body, close-up leaning for 4 seconds, back view walking away, side view with the back against the car's nose, front close-up) built in **one** project | Supported: 21 operations (14 `add_svg` + 7 groups of `set_keyframes`); perspective shots use `scale` + `x`/`y` (6 keyframes), and in the dolly shots the runway/car picture is also approximated with `scale` + position; the side-view pan uses scrolling inside the SVG; the preview matches the local render [meas] |
| The parkour 10-second 6-shot sample (`scenarios/parkour/10s`): obstacle blocks, the tracking shot following the height while climbing | Supported: 31 operations; following the height = the world SVG fills the frame and is moved up and down inside the SVG, with the figure following at one keyframe per 0.15 s; 18 time points of preview match the local render [meas] |
| The multi-camera coverage sample (`scenarios/parkour/coverage`, 13 shots) | Supported: side, close-up and extreme close-up use SVG flip-books + keyframes; **rear / head-on / top-down shots cannot be drawn in VN, so pre-rendered clips (`add_overlay`, `out/clips/`) are used**; 17 time points of preview are consistent [meas] |
| The parkour venue map (plan view + elevation + station text, project 63) | Supported; `replace_media` can swap a modified SVG into the same overlay; the text's `fontSize` on 1080p should be 8-11 (22 gets so big that the labels overlap) [meas] |
| Exporting the finished video (`export_project`) | **Not done** [?] |

## 7. Checklist
- [ ] The key poses of every action have been looked at with `engine.sheet`: feet on the ground line, direction right, no limb passing through the body.
- [ ] `python3 -m pytest -q engine/tests` passes in full (covering: ground contact, mirroring (including front reflection), loop closure, sliding (walk/run <12 px, catwalk <15 px), every pose ≤22 elements and <2.5 KB, no text/gradients, the car (side view 6 / front view 8 elements) and the runway, the back view sharing the pose table, the 5-second and 20-second samples without warnings, **world consistency of the 20-second sample** (position hand-over, the car on the runway surface and right beside the model, car-nose direction, perspective scale, the close-up using the same camera); **parkour**: floor heights joining up segment by segment, hand on the obstacle off by < 2 px, feet/knees not passing through the obstacle, the roll not over-rotating, pose and position continuous across mid-action camera cuts, close-ups keeping the framed part in the frame, rear / head-on camera size and height, the top-down shadow following the height, no colour in the skeleton version).
- [ ] Auto show / runway samples: `scenarios/autoshow/5s/` (5 seconds, single shot) and `scenarios/autoshow/20s/` (20 seconds, 6 shots); both have been built in VN from plan.json and previewed.
- [ ] Parkour samples: `scenarios/parkour/10s/` (6 shots) and `scenarios/parkour/coverage/` (13 shots: close-up, extreme close-up, rear, head-on, top-down); the plan view + elevation + camera coverage in `out/layout/` (generated by `python3 -m engine.build timeline.json out/ --video`) agree with the metres in `script.md`; both have been built in VN and previewed, neither exported.
- [ ] All warnings of the timeline have been looked at: sliding, tempo, facing flips.
- [ ] Frames pulled from `reference.mp4`: the walking feet do not slide, the hip lands on the chair seat when sitting down, the facing is right.
- [ ] The prompt for the video model contains "learn only the action, not the look", and agrees in timing with `script.md`.

## 8. What this pack does not do (limits)
- No fingers, no expressions (only an eye dot), no clothing wrinkles, no hair movement. The hand only has IK touch points and no detail of a "stroking" gesture; the feet have no IK (standing in front of the car's nose, `lean_car_side` is hand-tuned in angle).
- Turning round is a simplified three-segment switch (via front/back, the `turn` action), not a continuous body turn; for a smooth turn use real footage.
- No going up and down stairs, slopes, lying down, or two-person interaction; the parkour vault, climb, leap, drop and roll only have the side view (front/back only have run and stand, with no wall run, flip or hanging swing); the cameras are side (tracking, fixed, pan), back / head-on perspective (adjustable height) and top-down, and close-ups and extreme close-ups rely on `scale` + `focus`; there is no 3/4 view, orbit or whip pan; the props are a chair, a car and the parkour structures (box, platform, elevated platform, vertical board, low wall, with the other structures only on the venue map); in side-view shots the car and the person share one ground line and the person is drawn in front of the car, with no front-to-back depth. **The scene is only "one car + one runway"**, and draws no audience, display boards, turntable or showroom (the user explicitly did not want them).
- The front/back catwalk is simplified (legs shortened to show the foot lifting, the hip shifting left and right), so the real crossing step and the counter-rotation of shoulders and hips cannot be seen; these two features are conveyed only by the prompt's description.
- No 3/4 view; the camera movements are only dolly (perspective shots), side pan and tracking, with no orbit or whip pan (which need real 3D). Turning round via the front/back is a simplified three-segment switch, not a continuous body turn.
- The depth of the side view relies only on the two shades, and when limbs cross, near/far order relies on drawing order.
- The actions are hand-drawn angle tables, not motion-capture data; the proportions are rough adult proportions and do not correspond to a specific height.

## 9. Do not copy
- Everything in this pack is original colour blocks and angle tables. The key poses of walking/running follow the common animation cycle (contact, down, passing, up).
- Do not put a real person, a brand logo or an app interface onto the little figure.

## 10. Unconfirmed
- **[?]** There is no second reference, so "essence vs accident" has not been separated.
- **[?]** How closely video-generation models (Seedance and others) follow this kind of flat reference video has not been tested; see "How to verify" in prompts.md.
- **[?]** Cold-start verification has not been done (a new session making a new video from this pack alone).
- **[?]** The valid height ranges of the parkour actions came from a sweep plus judgement (speed vault 0.79-1.14 m, climb 2.0-2.9 m, drop 0.9-3.15 m, see scenarios/parkour/README.md); "how high a person can jump and how high they can reach" is a judgement written into the sweep constants, and only the boundary heights were spot-checked by eye.
- **[?]** How closely video models follow the parkour reference video and the multi-camera shots (close-up, extreme close-up, rear, head-on, top-down) has not been tested; the multi-camera sample averages under 1 second per shot, so when generating, split it into 4-6 second segments.

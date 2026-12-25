# Skill body-pose-actions (full-body action poses)

> English name **Body Pose Actions**. The full-body version of the bust-face-expressions skill: the same colour palette, one flat little figure drawn with a dozen or so round-capped lines, and 45 common actions (including turning round): walk, runway catwalk (side / front / back, including a hand trailing along the car body), leaning on a car (front view, side view with the back against the car's nose, front view with the back against the car's nose), run, jump, stand, sit, stand up, crouch, bend down to pick something up, reach for something high, wave, jumping jack; parkour: speed vault, climb up onto a platform, leap across a gap, drop down, forward roll, plus front-facing and back-facing walks and runs, and more. It comes with a chair, a desk (with a cup and a phone on it), a car, a runway, a cup or a phone in the hand and parkour venue structures, and supports multiple shots. Purpose: **to give AI video a reference for a person's posture and movement**: a locally rendered reference video plus a segment-by-segment action script prompt. Type: video-style. Version 1.14.0. **Since v1.9 there is a fourth style, `tube` (a dark-night round-tube figure)**; **since v1.11 a fifth, `greybox` (a grey-box / white-box look), and since v1.12 a sixth, `pillar` (a square pillar as a placeholder body)**; **since v1.13 `engine.blocking` blocks several people and a moving car** (for example a family of three getting into a taxi; it draws only the pillar style); **since v1.8 there is a cast of characters: 3 men, 3 women, 1 boy and 1 girl** (different hair, clothes and build, see [scenarios/cast/](scenarios/cast/)).

> **Warning: before you use this skill, ask the user which style they want, and continue only after they answer** (a rule for the AI assistant). The six styles have exactly the same skeleton, actions and positions; only the way of drawing differs:
> - **flat** (dark-blue background, colours, the default; the ground of the parkour scenario is light concrete-coloured and the structures are blue blocks): for people to look at, and to lay over footage in VN;
> - **skeleton** (white skeleton on black): as a reference video, so that the model cannot learn the look of colour blocks;
> - **outline** (white background, black outlines, a cross-section illustration look): for explainer-type videos, or when a white background is wanted;
> - **greybox** (grey box / white box / blockout: a grey room and dark-grey block structures; the person is a box figure in one flat colour, with a block head and a black visor slit, and arms and legs that are straight cuboids with the side face one shade darker; after game-prototype screenshots): for a reference video with a "game prototype / white-box" feel, where the model should learn only the action and the spatial relations and not the details of the look; the characters are told apart by colour (pink, mustard yellow, amber ...);
> - **pillar** (a square pillar / placeholder body: the simplest tier of greybox, where the whole person is just one cuboid pillar from the feet to the top of the head, with one black visor slit across the top to show the facing, and no hands, feet or head; the room, ground, structures and colours are the same as in greybox): use it only when you want the model to learn **blocking, route, camera and spatial relations**. **⚠ Its limit: it can express position, route, the speed and rhythm of movement, facing, the rise and fall of height, the camera and spatial relations; it cannot express the actions of the arms and legs: for running, jumping, climbing and rolling there is no posture information at all, only a single pillar moving along.** Tell the user this limit before recommending it, and if the posture of an action is what should be learned, switch to another style;
> - **tube** (a night-blue background, a grey round-tube figure with two small black dot eyes, after a set of minimal animation stills): for night or dark-toned short films; the characters are told apart by accessories such as a top hat, a bow, a backpack or a dress.
>
> Recommend one for the task and let the user choose; if the request already names a style, use it without asking. Once chosen, add `--style flat|skeleton|outline|tube|greybox|pillar` to `engine.build` / `engine.sheet` (without `--style` they render flat and say so in the log).
>
> When you ask about the style, **ask about the character too** (when there is a person in the picture): `man_1` the man (the original, the default) / `man_2` / `man_3` / `woman_1` / `woman_2` / `woman_3` / `boy` / `girl`, listed in [scenarios/cast/README.md](scenarios/cast/README.md); if the user says nothing, use `man_1` without asking more. Write `"character": "woman_2"` in the timeline (it can switch from shot to shot), or pass `--character woman_2` on the command line.

## Where to look first

| File | Contents |
|---|---|
| [00-style-board/style-board.jpg](00-style-board/style-board.jpg) | One picture with a representative pose for each of the 45 actions (there are also `style-board-outline.jpg`, `style-board-tube.jpg`, `style-board-greybox.jpg` and `style-board-pillar.jpg`; the pillar board shows only height, tilt and facing and is not a pose board; and six 16:9 English style-guide pictures `style-guide-<style>.png`: a typical frame + what it suits / does not suit, to help choose a style) |
| [scenarios/cast/](scenarios/cast/) | **Cast of characters + a 16-second sample** (8 characters, one shot each: walk / run): 3 men, 3 women, 1 boy and 1 girl with different hair, clothes and build; the build is real (the stride, the seat height and the reach change with it); `boards/` has the line-up picture in all six styles |
| [scenarios/office-desk/8.5s/](scenarios/office-desk/8.5s/) | **Office desk 8.5-second sample, drinking water and looking at a phone** (front camera: the right hand reaches for the cup → grips it and raises it to the chest → a sip at the lips, put back → the hand rests on the cup, then lets go → the left hand picks up the phone and raises it to the chest): 4 shots (2+2.5+1+3 s, shot 1 pulls out slowly); the desk top, the cup on it and a block for the phone, no other background; 8 front-view actions whose arms can be shortened (the elbow and the hand reach towards the camera) |
| [scenarios/parkour/multi-camera/](scenarios/parkour/multi-camera/) | **Multi-camera sample** (13 shots, 10.45 seconds): one parkour route, each move filmed from a different camera and cut to another camera in the middle of the move: **top-down aerial, rear chase (low camera), rear camera at the runner's own height, head-on low camera, close-up, hand / foot close-ups**; the prompt contains a shot table |
| [scenarios/parkour/10s/](scenarios/parkour/10s/) | **Parkour 10-second, 6-shot sample** (speed vault, climb up onto a platform, leap, drop down, forward roll): one venue, hands planted on the obstacles, camera following the height. `out/layout/` is the **position reference** (plan view + elevation + camera coverage); like the rest of `out/`, it is generated by `python3 -m engine.build timeline.json out/ --video` and does not ship with the skill |
| [scenarios/parkour/README.md](scenarios/parkour/README.md) | Parkour scenario: venue data, the 5 moves, the problems found and fixed in one test, limits |
| [scenarios/parkour/run-views/](scenarios/parkour/run-views/) | **Rear / head-on run sample** (4.5 seconds): a rear chase of 2.2 seconds cut to a head-on shot of 2.3 seconds, one timeline rendered in all six styles |
| [scenarios/sore-throat-care/10s/](scenarios/sore-throat-care/10s/) | **Sore-throat short story, 10-second sample** (a hand on the throat, walk to the chair and sit down, drink warm water from a cup, wave a hand while seated, stand up): a fixed side camera with only a ground line, one chair and one cup; 3 new actions and the held prop `hold` |
| [scenarios/autoshow/20s/](scenarios/autoshow/20s/) | **20-second, 6-shot sample** (side tracking shot / front view with a hand trailing along the car body / close-up leaning for 4 seconds / back view walking away / side view with the back against the car's nose / front close-up with the person and car in one frame): just one car parked on a runway and one runway, the model walks right beside the car body, and five shots share one world coordinate system |
| [scenarios/autoshow/5s/](scenarios/autoshow/5s/) | **Auto show + runway catwalk, 5-second sample**: timeline, prompt (English only; the Chinese variant was dropped to keep the skill English-only) and checklist; the reference video and script are generated with `python3 -m engine.build timeline.json out/ --video` |
| [example/demo/reference.mp4](example/demo/reference.mp4) | Example reference video (11.9 seconds: stand, walk, run, walk to a chair, turn round, sit down, sit, stand up) |
| [style-card.md](style-card.md) | Style card: core vs adjustable, angle conventions, general action table, VN feasibility, limits |
| [engine/README.md](engine/README.md) | How to use the engine: world coordinates, camera, IK, turning, segment splitting, formulas, adding an action |
| [scenarios/autoshow/README.md](scenarios/autoshow/README.md) | Auto show scenario: world and blocking, 10 scenario actions, samples |
| [prompts.md](prompts.md) | Prompts for video models: reference-video version, text-only version, angle -> wording table, negative words |
| [flow.md](flow.md) | How to use it: write a timeline -> generate -> feed a model / build in VN |
| [pitfalls.md](pitfalls.md) | Pitfalls we hit |
| [example/sheets/](example/sheets/) | Every key pose of each action (one strip per image) |

## Directory structure (general library + scenarios)

```
reusable/          General: body-proportion rig.json, poses poses.json, actions actions.json (19 actions: walk, run, jump, sit, turn, front / back walks and runs ...), cast.json (the 8 characters)
scenarios/autoshow/  Scenario: auto show + runway catwalk (10 actions, poses, samples, prompts); to add a new scenario, copy this directory
scenarios/cast/      The cast: the 16-second sample and the line-up pictures
scenarios/office-desk/ Scenario: office desk in front view (8 actions, a desk + cup + phone block, 8.5-second sample)
scenarios/parkour/   Scenario: parkour (5 actions, venue venue.json, venue maps, 10-second sample, prompts)
engine/            Engine (build / timeline / scene / reach / render ...; blocking.py for several people + a moving car); usage in engine/README.md
tokens/  tools/    Colour palette; gait generator, plan diff
checklist.json, feasibility.json, unrecovered.json, rules.json, verification.json    the vn-design data files (acceptance list, how each effect is made in VN, open questions, the style's rules, the runs that checked the skill)
example/inputs.json   sample inputs for `vn-design plan`
example/           General examples (timeline, example video, key poses of every general action)
```

## How to use it (three steps)

1. Copy `example/timeline-demo.json` and change the actions, durations, facing directions and positions.
2. In the skill directory: `python3 -m engine.build my-timeline.json out/ --style flat` (ask the user the style first; to change the person add `--character woman_2`, or write `"character"` in the timeline), which gives you `script.md`, `plan.json`, `post_export.md` and the flip-book SVGs; add `--video` to also render `reference.mp4` locally. (**By default no ffmpeg / ffprobe is needed**: without `--video` it writes only `script.md`, `plan.json`, the SVGs and `post_export.md`; build and preview in VN with the VN MCP, export, then cut the segments, the shots and the first / last frames with `trim_media` / `extract_frame` as `post_export.md` says. `engine.sheet` needs only macOS's own `qlmanage` and `sips`; only the local `--video` render needs ffmpeg, for timelines with perspective / overhead shots.)
3. Use `reference.mp4` as the reference video and paste `script.md` into the prompt (see [prompts.md](prompts.md)); or build it in VN from `plan.json` (see [flow.md](flow.md)).

A timeline holds only one person. For several people and a moving car (a family of three getting into a taxi, say) use `python3 -m engine.blocking <timeline> <output directory> --video`: it draws only the pillar style and gives only the blocking, the order and the timing, with no actions of the arms and legs (see [flow.md](flow.md) section 1.06).

## How it keeps the SVG as simple as possible

- One person = torso, neck, two arms, two legs and two feet (all round-capped lines) + a head (3-4 circles); one pose is 12-15 elements, about 1.1 KB (measured over 52 key poses); no text, gradients or filters.
- An action = an **angle table** (`reusable/poses.json`) + key-pose timings (`reusable/actions.json`); the SVG is computed on the fly by forward kinematics, so no frame is drawn by hand.
- One action is output as **one** flip-book SVG (SMIL switching opacity), so a whole run is a single overlay layer.

## Usage rules

1. Every asset in this skill is an original colour block or angle table, `rights: reusable`, and can go into a finished video and be distributed.
2. The little figure only conveys the movement and does not appear in the final video; a real-person character is supplied by the user (not included in this skill).
3. CawCut is not used (`cawcut.enabled: false`); video-model generation is a step outside the skill, incurs a cost, and is the user's decision.
4. Run the engine in the skill directory; put the output in your own project directory.

## Status

- 1.0, 2026-12-10 (0.1 the same day): newly built on the palette of the bust-face-expressions skill and the idea of "minimal layered SVG + a timeline engine". 25 actions; the engine has tests (`python3 -m pytest -q engine/tests`); verified in VN: the flip-book SVG of walking and a scrolling ground (temporary project, since deleted); the auto show + runway catwalk 5-second sample was built as one whole project and previewed correctly (the project "body-pose Auto Show Runway Catwalk 5s", translated here from its Chinese name); the 20-second 6-shot sample was likewise built as one whole project and previewed correctly (the project "body-pose Auto Show Runway 20s Five Shots", translated here from its Chinese name; it keeps the old name and is kept for viewing; neither has been exported).
- **Not done yet**: testing how closely a video model follows the reference video (including the parkour samples); VN export (the parkour venue-map project 63 and the 10-second sample project 64 are built and previewed, neither exported); previewing running, sitting, standing up and so on in VN; VN export; cold-start verification (`vn.verification.passed = 0`).
- Limits: no fingers; the pillar style (and so `engine.blocking`) has no actions of the arms and legs, and only gives position, route, speed, facing, height, camera and space; the obstacle moves of the parkour scenario only have the side view (the head-on and rear views have only walk, run and stand, and perspective cameras); see style-card section 8.
- Known limits of the front / rear views (1.10): the limits and the arm numbers come from two real-person reference pictures and there are no more samples, so another way of running (a sprint, a jog) needs new reference pictures; how well a video model follows these reference videos has not been tested (it costs credits, and the user chose not to do it yet); the take-off position offset for running to the left has not been handled; and the asset digests recorded in the `vn-items.json` files are old and cannot be used to tell whether an asset is out of date.

## Windows and macOS

- Commands are written `python3 -m engine...`: on Windows write `python` (or `py -3`) instead, from the skill folder. Everything else in the commands is the same on both systems.
- PNG previews (the sheets, the cast line-up, the bust contact sheet) and the local `--video` render use macOS qlmanage and sips. Without them (Windows) the PNG is skipped with a warning and the SVG is still written; `--video` stops with a message. On Windows use the VN route: put `plan.json` into VN with VN MCP, export there, and cut with `trim_media` / `extract_frame` (see `post_export.md`).
- `--video` also needs ffmpeg on the PATH (macOS: `brew install ffmpeg`).
- A folder written as `~/Movies/...` is the macOS location; on Windows use the folder VN MCP reports (`get_workspace`). Plan files must hold absolute paths (`C:\...` on Windows).

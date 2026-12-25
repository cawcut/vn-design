# stickman-svg-layers

> **Layered SVG stickman explainer**: faceless stick figures in black lines on white, with red and blue carrying meaning. Claude writes the whole picture as SVG (by default with the storyboard-driven engine `engine/`, or drawn directly with VN MCP's `add_svg`; both cost no credits), split into layers by element, and only elements move in VN (no whole-frame transitions). VN preset voice, one-line captions, a few sound effects. Kind: video-style.

In English: this is a script-driven skill (its Python engine turns a storyboard into layers) whose layered SVGs are the drawn artwork itself, an exception to the VN-native-first rule.

It was distilled from **one video made from start to finish** ("How to improve focus", 16:9, 52 s, Chinese narration). You write a JSON storyboard; the engine produces tight-canvas layers, one-line captions and a VN plan with every argument filled in, so changing the topic means changing only the storyboard. It is the sister skill of stickman-family (`vn-stickman-family`): that one goes "AI keyframes → CawCut/AI video", this one "layered SVG + VN element motion". The picture costs no credits and the character stays fully consistent; the price is a simple picture and element-level motion only. **No CawCut.**

The caption limit, speech rate, voice and font choices in these files were measured for **Chinese narration**. The example storyboard, script and captions are English translations of the Chinese originals; the runs recorded below used the Chinese originals.

## What to read first

| File | Content |
|---|---|
| [00-style-board/style-board.jpg](00-style-board/style-board.jpg) | The finished sample at a glance: one frame for each of the 16 shots, with captions and in-scene text (in Chinese) |
| [flow.md](flow.md) | **Production flow (steps 0–14)**: the three hard rules, the tool for each step, stop points, credits; the sample gate; how timing is set; the record of the first sample |
| [engine/README.md](engine/README.md) | **Engine**: storyboard format, visual themes, motion presets (with default sound effects), the two routes, rules for executing the plan |
| [examples/procrastination/storyboard.json](examples/procrastination/storyboard.json) | Example storyboard "How to stop procrastinating" (16 shots) |
| [reusable/themes/compare.jpg](reusable/themes/compare.jpg) | **8 themes compared** on one storyboard (top to bottom: A1 light, A1 dark, B1, A2.1, B3, BP blueprint, CB chalkboard, IT pictogram; the row labels in the image are in Chinese) |
| [reusable/pose-sheet/](reusable/pose-sheet/INDEX.md) | Pose sheet (4 bodies × 13 arms × 7 legs, 156 combinations) and prop sheet (44 props), this skill's own "stickmanly" |
| [templates/HANDOFF-template.md](templates/HANDOFF-template.md) | Handoff note template (start a new session every 3–4 scenes) |
| [style-card.md](style-card.md) | Style card: style hypothesis, core vs adjustable, layer decision table, tokens, VN feasibility, pacing, caption and audio numbers, element motion recipes |
| [prompts.md](prompts.md) | 5 prompt groups: script, opening and ending, SVG layers and motion, captions and timing, audio |
| [pitfalls.md](pitfalls.md) | Pitfalls met: newlines in TTS text, shared caption style, rotation centre, timing estimate error and more |
| [examples/script-focus.md](examples/script-focus.md) | Example script (SCENE/SHOT/TIME/VISUAL/MOTION/VO format) and the single line sent to TTS |
| [tools/README.md](tools/README.md) | The hand-written scripts of the first sample, `split_captions.py`, `tight_svg.py` |
| [01-keyframes/composites/](01-keyframes/composites/) | Full-frame static SVG of the 16 shots |
| [reusable/layers-example/](reusable/layers-example/) | The first sample's layer SVGs (full-frame canvases, made before rule 3, kept as a record; the white background is removed and comes from the colour block on the main track) |
| [reusable/vn-presets.json](reusable/vn-presets.json) | VN presets used (voice, caption style, font, sound effects) |
| [tokens/tokens.json](tokens/tokens.json) | Design tokens (spec 2.1): colours, font, aspect. The other measured values (strokes, figure, captions, audio targets) are in [tokens/measured-values.json](tokens/measured-values.json) |

## Three hard rules

1. **Split into layers while you draw the SVG, not afterwards.**
2. **A caption is one line**; a long sentence is split into phrases when the SRT is written.
3. **Every SVG element's canvas is as small as possible**, never the size of the video frame.

Read them in full in [flow.md](flow.md) before building; the layer decision table is section 0.2 of [style-card.md](style-card.md).

## Usage rules

1. This skill has no third-party reference material. The picture, the script and its metaphors belong to the sample; do not copy them when you change the topic.
2. Resource order: VN presets → SVG you generate → local tools. Quote the price of a step that costs credits (TTS) and get agreement first. No CawCut.
3. **The voice-over sends the narration text to VN's cloud**; ask the user before you run it.
4. The user edits the project directly in VN: read the changes before you act, and **let only one session at a time work on a VN project**.
5. Before publishing a video made with VN preset voices and sound effects, check VN's licence terms.

## Known gaps

- A door can only "slide in", not really swing.
- The figure's hands and expression are filled in by in-scene text.
- Estimating time by character count is off by up to about 1 s: use measured pauses.
- Poses and props are designed for landscape; a vertical (1080×1920) version needs its own composition.

## Before you use it

- **Needs**: Python 3 for the programs in `engine/` and `tools/` (the engine is written for 3.11), vn-design installed, and the VN desktop app with its MCP server running.
- **Plan**: this skill carries its own engine, so `vn-design plan` does not generate its VN calls; it only lists the credit and upload steps the skill declares. Before running the skill's Python programs the agent tells you which ones it will run, and runs them only after you agree. Only run skills from a source you trust.
- **Cost and upload**: the narration uses VN's TTS, about 0.008 credits per character, and sends the narration text to VN's cloud. Picture, captions and sound effects are free.

## Windows and macOS

- Commands in these files say `python3`: on Windows use `python` (or `py -3`). Run the engine modules (`python -m engine.…`) without `-I`: in isolated mode Python cannot import `engine` from the current folder.
- `engine/render.py` (PNG files and contact sheet) needs macOS `qlmanage` and the system ffmpeg; `engine/pose_sheet.py` writes PNG only on macOS, elsewhere only SVG. On Windows, put `plan.json` into VN and look there, extracting frames with VN MCP.
- `tools/make_compare.py` and `tools/check_black_frames.py` need Pillow (`pip install pillow`); `make_compare.py` finds a font on macOS and Windows by itself, otherwise pass a font file as the third argument.
- `~/Movies/...` in these files is the macOS location; on Windows use the folder VN MCP reports (`get_workspace`). Paths in a plan file must be absolute (on Windows `C:\...`).

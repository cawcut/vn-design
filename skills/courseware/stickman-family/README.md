# Skill stickman-family

> **Stickman narrative video family**: 16 visual styles (8 from model engine A, 8 from code engine B) sharing one narrative skeleton: one thing per shot, driven by the narration, with a common caption and sound-effect system. Kind: video-style.

The material comes from the public samples and specification documents of the open-source repository `kaomei/stickman-video-director` (MIT).

## What to read

| File | Contents |
|---|---|
| [flow.md](flow.md) | **Production flow (14 steps)**: idea → script → element assets → voice-over → storyboard → three animation levels → **20-second sample (first SCENE)** → full video → export; three hard rules, asset list and storyboard fields. **Follow this** |
| [style-card.md](style-card.md) | Style card: core and adjustable, five-part skeleton, differences of the 16 styles, rhythm / captions / audio, VN feasibility |
| [prompts.md](prompts.md) | 8 prompt groups (script, opening and ending, captions and transitions, audio, character anchors and pictures, keyframe grid, mixed styles, SVG layers) |
| [00-style-board/family-board.jpg](00-style-board/family-board.jpg) | All 16 styles in one picture |
| [styles/](styles/) | Measurements of each sample (specs, loudness, cut count, dominant colours) |
| [04-captions/caption-spec.json](04-captions/caption-spec.json) | Caption position and font per style |
| [07-audio/loudness.json](07-audio/loudness.json) | Measured loudness of the 31 landscape samples |
| [tokens/tokens.json](tokens/tokens.json) | Colour and font tokens |
| [01-keyframes/](01-keyframes/) | 3 recommended generation references (one each of A1.1, A2.1, A4; MIT licence, reusable) |
| [tools/README.md](tools/README.md) | **The build script** `vn_plan.py` (shot table → VN MCP call plan with every number computed) and the other tools |
| [characters/README.md](characters/README.md) | **Read first for character questions**: find characters and poses at https://stickmanly.com/; structure, use, rights limits (index in `library-index.json`) |
| [modules/product-launch/](modules/product-launch/README.md) | **Product-launch module**: the stickman presents a product, device pictures and UI are laid on in VN; storyboard grammar, UI templates (`templates/`), placeholder rules |
| [pitfalls.md](pitfalls.md) | Known pitfalls: CawCut web overwrite, the storyboard node cannot rerun one panel, VN caption and audio traps, cost |
| [templates/HANDOFF-template.md](templates/HANDOFF-template.md) | Handoff note template (long sessions are expensive) |
| [cawcut/README.md](cawcut/README.md) | CawCut layer: keyframes first → confirm → video, costs and cautions |
| [manifest.json](manifest.json) | Asset index, cost and privacy statement, replaceable inputs |

Choose the style and engine first (A: a video model generates; B: composed in code), then follow `flow.md`.

## Usage rules

1. The pictures and documents of this skill come from an MIT-licensed repository and may be reused with the licence notice; **the sample music may be CC BY 4.0 and must be credited**; do not copy the samples' stories, lines, account identifiers (such as the account name at the upper left of the B5 sample) or the content of the inspiration channels.
2. Resource order: VN presets → your own material → local tools → AI generation. For any step that costs credits, quote first and get agreement.
3. Ask the user before any step that uploads the user's media (cloud recognition, TTS, voice change).
4. CawCut is a product of the VN team, needs sign-in and credits, and is **optional**: this skill uses it to make keyframe grids and animated clips; without it the user's own material still works.
5. No account-private ids go into the public repository; this skill contains none.

## Verification and gaps

- **Verified**: the manifest check passed; the keyframes were checked by eye; specs, loudness, cut counts and dominant colours were measured with ffmpeg.
- **Not verified**: no cold-start run in VN (`verification.json`); the 123-second launch film of 2026-11-27 was made with existing background, **was not exported and its loudness was not measured**; most of the VN feasibility table is "untested"; the voice was auditioned by the user, not by the authors.
- **Known gaps**: stickmanly.com was not visited; the portrait samples are only acceptance clips of about 10 s; the scene-detection threshold misses the "building up within the picture" rhythm (B1/B3/B5).

## Windows and macOS

- Commands in the documents say `python3`: on Windows use `python` (or `py -3`), the rest is the same. The scripts in `tools/` do not depend on system tools; `check_black_frames.py`, `panel_crops.py` and the font measurement of `vn_plan.py` need Pillow (`pip install pillow`).
- `INBOX=~/Movies/VN/MCP/inbox` in the examples is the macOS location; on Windows use the inbox folder that the VN MCP reports. Paths in plan files must be absolute (on Windows `C:\...`).

# Style pack steps-motion-voiceover

> Step-by-step motion graphics + voiceover tutorial (no on-camera person): warm paper background, serif titles + terracotta italic keywords, realistic UI cards, 1–3 word captions appearing word by word at the bottom, voice only with no music, and a comment-keyword call to action at the end.
> Use: a style reference for generating voiceover videos on similar topics or in a similar style, not a 1:1 copy. The top of the style card separates the "core style (must keep)" from the "adjustable parameters".

## Where to look

| File | Content |
|---|---|
| [style-card.md](style-card.md) | Style card: rules and parameters |
| [prompts.md](prompts.md) | System prompts (5 groups) |
| [manifest.json](manifest.json) | Index of all material, inputs, cost and privacy statements |
| [tokens/tokens.json](tokens/tokens.json) | Values for colours, fonts and positions |
| [checklist.json](checklist.json) | Acceptance checklist (10 items) |
| [feasibility.json](feasibility.json) | How to make each effect in VN, with its status |
| [unrecovered.json](unrecovered.json) | Questions not yet confirmed |
| [example/inputs.json](example/inputs.json) | Example inputs |
| [04-captions/caption-spec.json](04-captions/caption-spec.json) | Measured caption specs |
| [06-transitions-fx/count-roll/count-roll-spec.json](06-transitions-fx/count-roll/count-roll-spec.json) | Parameters of the "So easy" number roll |
| [07-audio/loudness.txt](07-audio/loudness.txt) | Loudness record of the reference video (numbers only, no audio) |
| [reusable/vn-presets.json](reusable/vn-presets.json) | VN presets found (fonts, transition) and material you must supply |
| [reusable/animations/](reusable/animations/) | Two self-rendered animated WebP files (bookmark, comment stack) and the render script `render_end.py` |

## Rules of use

1. Only what is in `reusable/` goes into the output: VN presets and our own material. The reference video's picture, voice, text and account never go into the output.
2. Resource order: VN presets → your own material → AI generation (quote first, get consent).
3. The two WebP files in `reusable/animations/` have sample words drawn in them (`VN`, `Full setup guide` and others). For another topic, change the words in `render_end.py` and re-render; do not use them as generic templates.

## Status

- Style pack only, created 2026-11-19: no VN project was built, no video was generated, and there is no cold-start verification (no `verification.json` record).
- Untested: whether each effect works in VN (most entries in `feasibility.json` are `untested` or `approximate`); no video has yet been made with this style pack.
- This pack includes no style board image and no reference frames.
- The third-party thumbnails and account in the reference video are for acceptance checks only; they never go into the output and are not in this pack.

## Windows and macOS

- `reusable/animations/render_end.py` needs Python 3 and Pillow (`pip install pillow`); on Windows use `python` (or `py -3`) where a command says `python3`. The font folder is passed as the first argument, so it does not depend on where the system keeps fonts.
- The two WebP files are ready made and can be used without re-rendering.

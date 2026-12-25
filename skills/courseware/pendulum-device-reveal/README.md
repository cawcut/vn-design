# Pendulum Device Reveal

A skill for VN (spec 2.1, kind video-style). A logo on a rope swings across a desktop browser window and a phone mock-up; the rope line wipes each colour page and its headline into the next, on the beat of a narration.

This skill is **script-driven**: the timeline comes from the narration, not from a fixed recipe. Read `workflow/production-flow.md` first: confirm the theme, write the script, make the voice and word times (quote credits first, or use your own recording for free), build the storyboard, add sound effects, draw and animate, check, export.

## What is in the skill

| Path | What it is |
|---|---|
| `workflow/production-flow.md` | the eight stages and where to stop for the user |
| `prompts.md` | prompts for each stage |
| `style-card.md` | the style in words, tokens and rules |
| `layout/layout.json` | every item of the stage as fractions of a 720 x 1280 canvas, the device geometry, the entry keyframes |
| `engine/pendulum-engine.mjs` | Node script (no dependencies, macOS and Windows): `words`, `storyboard`, `geometry`, `check`, `selftest` |
| `example/` | an example script and inputs |
| `tokens/`, `reusable/vn-presets.json` | colours, fonts and the chosen VN presets |
| `manifest.json`, `checklist.json`, `feasibility.json`, `coverage.json`, `rules.json`, `unrecovered.json`, `verification.json` | skill data checked by `vn-design skill check` |

## Quick start

1. `vn-design skill check <skill>` and `node engine/pendulum-engine.mjs selftest`.
2. `vn-design skill brief <skill> --format text`.
3. `vn-design plan <skill> --inputs example/inputs.json` to see the credit and upload steps.
4. Follow `workflow/production-flow.md`.

## Usage rules

- Never edit the skill inside the vn-design repository; copy it to a work folder.
- Nothing is spent or uploaded without a quoted price and the user's yes.
- The engine only writes files you name; it never calls VN. The agent makes every VN call.

## Status

Version 0.4.0. The engine needs Node.js 18 or later and runs the same on macOS and Windows (no shell, no other dependency; paths are built with `node:path`). Three full runs in VN (macOS) are recorded in `verification.json` (result partial: Windows, the end card and text wipe edges for very different headline widths are not checked).

---
name: vn-stickman-svg-layers
description: "SVG-layered A1 stickman explainer driven by a JSON storyboard: engine/ draws tight-canvas element layers, single-line captions and an ordered VN MCP plan. Use for a video in the stickman-svg-layers style."
metadata:
  internal: true
  version: "0.4.0"
---

This skill needs `vn-design`. Do these steps in order.

1. Read the `vn-design` skill (the folder `vn-design` beside this one): it says how to run the `vn-design` command line. If it
   is not installed, ask the user, then run `npx skills add cawcut/vn-design -g`.
2. Run `vn-design guide produce` and follow it. For its summary and the list of its documents run
   `vn-design skill brief <this folder> --format text`.
3. Its own steps are in `flow.md` in this folder: read it before you build.

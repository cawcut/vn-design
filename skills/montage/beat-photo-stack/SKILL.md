---
name: vn-beat-photo-stack
description: "About 9.5 s landscape short: one moving blurred background, a rotated photo card landing on every beat and stacking up, fixed 2x2 white corner text with brackets around the pile. Use for a video in the beat-photo-stack style."
metadata:
  internal: true
  version: "1.1.0"
---

This skill needs `vn-design`. Do these steps in order.

1. Read the `vn-design` skill (the folder `vn-design` beside this one): it says how to run the `vn-design` command line. If it
   is not installed, ask the user, then run `npx skills add cawcut/vn-design -g`.
2. Run `vn-design guide produce` and follow it. For its summary and the list of its documents run
   `vn-design skill brief <this folder> --format text`.
3. Its own steps are in `prompts.md` in this folder: read it before you build.

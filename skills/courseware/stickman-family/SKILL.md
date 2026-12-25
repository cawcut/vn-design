---
name: vn-stickman-family
description: "Stickman faceless narrated short: 16 visual styles (A model engine, B code engine) sharing one narrative, caption, sound and rhythm skeleton. Use for a video in the stickman-family style."
metadata:
  internal: true
  version: "0.19.0"
---

This skill needs `vn-design`. Do these steps in order.

1. Read the `vn-design` skill (the folder `vn-design` beside this one): it says how to run the `vn-design` command line. If it
   is not installed, ask the user, then run `npx skills add cawcut/vn-design -g`.
2. Run `vn-design guide produce` and follow it. For its summary and the list of its documents run
   `vn-design skill brief <this folder> --format text`.
3. Its own steps are in `flow.md` in this folder: read it before you build.

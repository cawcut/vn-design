---
name: vn-body-pose-actions
description: "Flat full-body figure (same palette as H-bust-face-expressions) driven by joint-angle tables: 45 actions (walk, runway catwalk from side/front/back, run, jump, sit, stand, ...). Use for a video in the body-pose-actions style."
metadata:
  internal: true
  version: "1.14.0"
---

This skill needs `vn-design`. Do these steps in order.

1. Read the `vn-design` skill (the folder `vn-design` beside this one): it says how to run the `vn-design` command line. If it
   is not installed, ask the user, then run `npx skills add cawcut/vn-design -g`.
2. Run `vn-design guide produce` and follow it. For its summary and the list of its documents run
   `vn-design skill brief <this folder> --format text`.
3. Its own steps are in `flow.md` in this folder: read it before you build.

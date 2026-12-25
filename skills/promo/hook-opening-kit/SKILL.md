---
name: vn-hook-opening-kit
description: "Hook opening skill for VN: 3-5 s promo heads (impact title, suspense question, brand wall, number hook) in 16:9 and 9:16, with 2.5D text behind and in front of a cut-out speaker, a face guard. Use for a video in the hook-opening-kit style."
metadata:
  internal: true
  version: "1.0.0"
---

This skill needs `vn-design`. Do these steps in order.

1. Read the `vn-design` skill (the folder `vn-design` beside this one): it says how to run the `vn-design` command line. If it
   is not installed, ask the user, then run `npx skills add cawcut/vn-design -g`.
2. Run `vn-design guide produce` and follow it. For its summary and the list of its documents run
   `vn-design skill brief <this folder> --format text`.
3. Its own steps are in `prompts.md` in this folder: read it before you build.

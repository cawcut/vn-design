---
name: vn-panel-talk-clips
description: "Short vertical clips cut from one long talking video: whole sentences only, a centred 9:16 crop, the clip's captions and a title, one editable VN project per clip. Use to cut short clips from a long video in the panel-talk-clips way."
metadata:
  internal: true
  version: "0.2.0"
---

This skill needs `vn-design`. Do these steps in order.

1. Read the `vn-design` skill (the folder `vn-design` beside this one): it says how to run the `vn-design` command line. If it
   is not installed, ask the user, then run `npx skills add cawcut/vn-design -g`.
2. Run `vn-design guide slice` and follow it. For its summary and the list of its documents run
   `vn-design skill brief <this folder> --format text`.

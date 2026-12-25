# prompts · talk-nametag-kit

Variables are written as {NAME}. VN cannot make some effects (slanted name-bar template, real frosted glass, avatar photo: style-card section 3). Say so plainly and offer the skill's alternative; never pass off another effect as the real one.

## P1 Read the picture (do this first)

Within the time the card will be on screen ({START} to {START}+{DURATION}), take 3–5 frames (`extract_frame`, or the timesSec of `inspect_media`; cover the first, middle and last frame, and take more where there are many gestures). For each frame, write down:
- Frame shape: 16:9 or 9:16 (width and height from `inspect_media`).
- The subject box (face, chest) and the farthest reach of the hands.
- Boxes of important objects (laptop, bookshelf, picture frame, plant, product).
- Picture brightness: bright, medium or dark (if dark, use the dark-bg theme).
- Any caption area, watermark or platform interface area.

Write these as a list of "occupied areas", marking which ones are seen.

## P2 Choose the position, set the duration

1. In the order of style-card section 4 (left-bottom, left-top, left-middle; vertical video has no left-middle), take the first position that does not intersect the occupied areas.
2. Get `card.left` and `card.bottom` from that position's values in section 4.
3. Set `card.durationSec` and `card.startSec` by the duration rule in section 4; the card must end before a shot change.
4. Write `card` in `facts.json`: aspect ("16:9" or "9:16"), left, bottom, startSec, durationSec, nameChars (characters in the name), titleChars (characters in the title).
5. Tell the user the position, the time and the reason, so they can change them.

## P3 Choose the card style

Read the Styles part of `vn-design skill brief <this skill's folder>`; choose one variant by the rules of style-card section 0.2, and say which one and why. The user can change it. Use only one style in the whole video.

## P4 Replace the copy

- Recommended: a name of 9 characters or fewer, a title of 16 or fewer. If longer, first shorten it together with the user.
- If it really does not fit, scale the type (style-card section 1); do not wrap lines (VN does not wrap text automatically).
- avatar-card and swiss-badge take `initials` (the initials of the name); pill-step, social-handle and tag-stack take `tag` (style-card section 2).
- Do not write any person or company name from the reference videos; all sample copy is made up.

## P5 Build

`vn-design plan <this skill's folder> --variant {VARIANT} --inputs inputs.json --facts facts.json [--theme dark-bg]` → show the plan to the user → run `vn-design build ... --stage ...` for the three stages setup, rough and style, one step at a time, stopping at the preview frames of each stage to show the user.

## P6 Check

Go through C1–C10 of `checklist.json` one by one; look again at whether the card's first, middle and last frame cover the face, hands or objects. Fix problems with `update_overlay`, `update_text` or `set_keyframes`; do not rebuild the project.

## P7 Export

`vn-design build ... --stage export`. After the export, use `inspect_media` to check the frame shape and duration, `analyze_audio` to check that the sound was not changed, and `detect_scenes` to check for black frames. Record this run in `verification.json` (only if the user agrees).

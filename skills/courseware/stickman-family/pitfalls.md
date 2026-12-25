# Known pitfalls (add to this list)

## CawCut
- **Saving in the web page overwrites the whole workflow, including command-line changes**: if the user has the workflow page open, one save writes everything back to the old state (happened 3 times in one project). Before changing anything, ask the user to close or refresh the page; after the change wait about 10 seconds, read again, and confirm the key text is still there before running.
- **A Storyboard node cannot regenerate a single panel**, only the whole grid; so give each scene its own node and rerun only that one when it is wrong.
- **`duplicate-node` copies the input connections**: a copied Storyboard is still connected to the original shot-list text node, so `disconnect` and then `connect` it to its own text node.
- The task list command (`cawcut task list`) sometimes returns Server error; take the cost from the `credits_used` of each run receipt.
- Preview prices are low, TTS most of all: figures in `cawcut/README.md`.
- Pictures the user sends in the middle of a conversation are **not saved as files** and cannot be read; ask the user to put the files into the material folder, or to send them after the turn ends.

## Images
- In grids of white-background scenes, gutter detection may take the white background for a gutter; check the range of every panel before use.
- The stick figure is easily drawn with mouth expressions, sleeves or thick arms; fix "thin line arms and legs, no expression" in the system prompt.
- Screens and cards may get content drawn on them even when asked to be blank (road lanes, map pins); cover it with the VN UI overlay or accept it.
- In close-ups the figure is often cut by the picture edge; align with crop and scale in VN and do not count on regenerating.

## VN MCP
- `import_srt` has no font parameter; set font and position with `update_text`, and **changing one caption applies to all captions**; set it again after re-importing captions.
- Captions must be one line: a caption that is too long wraps, is cut off at the bottom of the picture and gets the highlighted word wrong (rule 2 in `flow.md`).
- **`generate_tts` text must not contain line breaks**: with line breaks it returns `internal_error (FlowRequest error -1)`, and succeeds when joined into one line. VN also turns the narration into "long voiced captions" of about 13 seconds and 2-3 lines; hide them with opacity-0 keyframes (the voice stays). VN captions share one style, so changing one also changes these; captions that have keyframes are not affected.
- SVG shots: layers and canvas sizes are rules 1 and 3 in `flow.md` and `style-card.md` 3.3; going back to split a full-picture drawing means redrawing and rebuilding it.
- `add_audio` sometimes records the out point as the end of the file (`trimEndSec` ignored), so narration overlaps; after each add read back `get_project view=items include=["audio"]` and check with `tools/check_audio_items.py`.
- Changing the main-track length with `trim_clip` rounds to whole frames (84.1 → 84.099); leave 0.012 s between the end of an overlay and the end of the main track.
- A colour block overlay sits above the picture and covers the stick figure in it; narrow the block if necessary.
- The highlighted word in captions is estimated from character counts and often splits contractions ("did|n't"); for accuracy use cloud recognition, or accept it.
- The background music can be extended with `update_audio durationSec` as the main track grows; add the fade-out last.

## Flow and cost
- Long sessions cost mostly in cache reads (every step is dearer as the context grows): write a handoff note and start a new session as described under "Longer videos" in `flow.md`.
- Checking frames after each scene is not enough; also check **audio start and end times** and **caption line width** (what does not fit on one line is cut off).
- Third-party brand marks need the user's confirmation of permission; redrawn stand-ins must be marked in the placeholder list.

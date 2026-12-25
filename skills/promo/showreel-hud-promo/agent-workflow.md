# Agent workflow

Follow these steps for a new video in this style. Nothing here authorizes an action;
ask the user before anything that uploads or spends credits.

## Make a new video in this style

1. `get_workspace` (is VN answering? Pro?). Read `tokens/tokens.json`, `style-card.md`,
   `build-spec/scenes.md`.
2. Collect `example/inputs.json` fields from the user: brand, four payoff words, dashboard
   numbers, music. Show the plan: ~330 VN calls in about 9 groups, no credits, no upload
   (manual beats). Get a go-ahead.
3. `create_project` 9:16, 1080, 30 fps. Add the nine colour clips on the main track
   (layout-numbers.json: timing.scene_starts_sec). Add music, `set_beats` every 0.5 s.
4. Scene by scene, in time order (all items attach to their scene clip):
   HUD first, then the scene gesture (see `scenes.md`), wipe or cover overlay last.
   After each scene: `preview_frames` (sheet layout, `maxSize` 480) at 3–6 times.
5. Checkpoints: stop after scenes 1–3 (look and feel), after scene 6 (dashboard), and
   before export. Show frames and wait.
6. Export `export_project` (resolution 1080, fps 30). Check with `inspect_media`.

---
name: vn-design
description: "Make or change videos in VN, the video editor, and save reusable skills. Use for: a new editable VN video from an idea, a topic, a script or an outline; an explainer video with narration, titled pages and captions; short clips cut from a long video (a panel, an interview, a lecture); a one-to-one remake of a reference video; a reusable skill or effects skill from a reference video; changes to an existing VN project (swap a photo, retime, restyle, export again)."
vn:
  kinds: [video-style, courseware, clip-slicing, effects, cover]
  tools: [add_audio, add_clips, add_magnifier, add_mosaic, add_overlay, add_sticker, add_svg, add_text, analyze_audio, analyze_music, cancel_job, change_voice, create_project, detect_beats, detect_scenes, duplicate_items, duplicate_project, export_project, extract_frame, freeze_frame, generate_captions_in_project, generate_tts, get_guide, get_item_raw, get_items, get_job, get_project, get_project_changes, get_resource, get_workspace, import_fonts, import_srt, inspect_media, list_projects, move_clip, move_to_track, preview_frames, remove_items, rename_project, replace_media, restore_project, reverse_clip, search_resources, set_animation, set_aspect_ratio, set_audio_denoise, set_background, set_beats, set_caption_style, set_clip_appearance, set_clip_audio, set_clip_extract_audio, set_clip_fx, set_clip_speed, set_clip_zoom, set_cover, set_crop, set_cutout_image, set_cutout_video, set_keyframes, set_locked, set_mask, set_text_voice, set_transition, set_video_quality, split_item, transcribe_media, trash_project, trim_clip, trim_media, undo, update_audio, update_overlay, update_svg, update_text]
  may_spend_credits: true
  may_upload_media: true
  needs: [node]
---

The command line is in this folder. Wherever the guide or a skill writes `vn-design <command>`, run
`node <this folder>/scripts/vn-design.mjs <command>`.

Use VN only through the VN MCP tools in your own tool list. Never write or run a script or program of your own to
connect to VN (an `mcp.py`, a `curl` call); if the tools are missing, tell the user and stop.

1. Run `vn-design guide`.
2. Pick the row of its table that fits the request, run `vn-design guide <topic>` for the file it names
   (`references/create.md` is `vn-design guide create`), and follow it.

# <project name>: handoff note (<date>)

Opening message for the new session:
> Read `<path>/HANDOFF.md` and `<this skill's folder>/flow.md`. VN project <id> is <project name> (<aspect>, <duration> s). Call `get_project_changes` first, tell me what changed, then continue from "Next steps".

> When to write it: **after every 3–4 scenes, or when the session gets clearly long**. This skill spends few credits; the most expensive thing is session length (every step re-reads the context).

## 1. Where things stand
- Step of the flow reached: (static keyframes confirmed up to which scene / sample gate passed or not / how far the full build is / captions / sound effects / loudness / export)
- Route used: `files` / `inline`
- What the user changed in VN (summary of the latest `get_project_changes`)

## 2. Files
| File | Path |
|---|---|
| storyboard | |
| timing.json (measured / estimated) | |
| build output (plan.json, layers, captions.srt) | |
| temporary audio exports (delete after use) | |

## 3. Ids in VN
(main track clips, each layer's overlay, texts, long voiced captions, sound effects; or "read again by the save names in plan.json")

## 4. Time (actual time per scene, to estimate later work)
| Scene | Shots | Static pictures | VN build | Rework |
|---|---|---|---|---|

## 5. Cost
- Credits: TTS × (quoted / actual receipt)
- Session: about how many turns, any slowdown from a long context

## 6. Rule reminders
- Rule 1: split into layers as you draw; rule 2: captions are one line.
- TTS text as one line; hide the long voiced captions with opacity keyframes, **before import_srt**.
- Only one session at a time works on a VN project.

## 7. Next steps
1. …

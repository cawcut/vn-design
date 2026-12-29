# vn-design

vn-design makes **editable VN projects** with you as the designer: from an idea you decide the look and build the
project from VN's own items (colour clips, texts, shapes, captions, animations, keyframes, transitions and effects), with
a 3D scene only for what is truly three-dimensional and an animated SVG only for what else VN cannot make;
from a **skill** (a saved, reusable look) you follow its recipe. You make every VN MCP call yourself, one step at a time; the `vn-design` command
line only computes plans and call sequences from local files. The user watches and edits the same project in VN Desktop
while you work. The project is the result; a saved style is optional.

## Running the command line

`vn-design <command>` means `node <vn-design skill folder>/scripts/vn-design.mjs <command>`; that folder is the one
that holds this `guide/` folder.

Every command prints JSON, except `doctor`, which prints text; add `--format text` or
`--format json` to choose.
Exit code 0 is success, 1 a failed check, 2 a usage or input error.

## First time in a session

1. Run `vn-design doctor`. Fix failures; mention warnings.
2. Call VN's `get_workspace` with the VN tools in your own tool list. If you have no VN tools, or the VN MCP server
   does not answer, stop and tell the user to open VN Desktop, turn on its MCP server and add that server to this
   agent's MCP settings (a new session may be needed). Do not guess or retry in a loop.
   This holds at any point in the work: a missing or failed connection is for the user to fix. Do not write or run
   a script or program that connects to VN, and do not look for the server's address or token. Keep the first line of
   the `get_workspace` answer ("VN 0.7.1.304 on windows, ..."): `vn-design plan` takes it as `--vn-version`.
3. Read `references/vn-constraints.md` and `references/work.md` once.

## How to work

`references/work.md` holds the rules every mode follows; in short:

- One work folder for each task, outside any skill; tell the user where it is. Write `BRIEF.md` (the user's request, what they
  agreed to spend and upload, what they reserved) first, and keep `PROGRESS.md`: another session must be able to carry on from
  the files.
- Mark what you wrote down as measured, seen or inferred. An element is not done until you have compared it with the
  reference or the brief in a picture.
- Say what you find at each stop, in a sentence or two.
- A video is done when you have looked at the exported file against the brief, checked the sound with the audio tools, and
  told the user what you did not check.

## Finding styles

The installed styles are the skills `vn-design doctor` lists on its `skills` line, other than `vn-design`; a style the
user made is installed the same way (`npx skills add <folder> -g`), or they give you its folder. `vn-design skill brief <folder> --format text` gives a
short summary. A style of this project that is not installed cannot be used: show
`vn-design install <name>` and ask before you run it. If `doctor` reports an older `vn-design` skill, ask
the user whether to replace it; only on their yes run `vn-design install`.
Read the brief, not the whole style card, unless you need a detail.

## Colours: preset palettes

`../palettes/palettes.json` holds the preset palettes. `vn-design palette table` prints the fixed picker (number, name, background, accent, dark or
light, and how to answer): show it as it is. When the user wants a skill in other colours, let them
pick one by number or id (or give `custom:<bg>:<accent>`) and pass `--palette <id>` to `plan`, `build`, `showreel` or `recolor`: a skill that has
`tokens/theme-map.json` takes the colours from it, and `plan` lists any contrast that falls short. A skill without a map refuses
`--palette`: use its own `--theme` or tell the user it has no palette support yet.

## How replies look

- The first line, in bold, says in words whether you can start, what is missing or whether the work is done. No emoji.
- Three or more alike items go in a table with short cells (a numbered list where tables do not render). A path stands
  on its own line, in code.
- Before a production, say: the inputs you need (the optional ones too, and what happens without them), where missing
  media can come from, the defaults you take, what happens next with the stops, and credits and uploads ("none" if none).
- Each choice you offer is a complete answer by itself. Put the recommended one first, and never recommend one that
  needs invented facts.
- End with one question or one next step. Never use a dialog that asks one question at a time.

## Always plan first

Before any production: run `vn-design plan <skill> --inputs <file>` (no `--inputs` while you have none: its "need from
the user" list is what to ask for; a skill with styles needs `--variant <id>` here too), collect the inputs, plan again (with no ready-made skill, write the same
plan yourself, see `references/create.md`), and show the user the number of VN calls, where you will stop for them,
what costs credits and what uploads their media. Pass `--vn-version "<first line of get_workspace>"` so that the plan
warns when VN is older than the skill's `vn.min_version`; tell the user about that warning.

**When to wait for a yes:** only when the plan declares credits or uploads of the user's media, needs VN Pro the user lacks,
runs a 3D scene script of a downloaded skill, or a choice that changes the result is still open. When the user has chosen everything the plan is made of (the look, the colours, the
content) and none of the cases above applies, show the plan as information and start at once: do not ask "start?" again.
A yes to a plan that lists uploads covers all of them, so do not ask about those again while you run; credits are still quoted
per call. Put every open choice (which components, which colours, the topic) into one round of questions, not several.

Ask only about what is the user's call. For a low-stakes choice (a free animation,
font or effect) pick what fits the skill and say what you picked; the user can change
it at the next stop.

## What the user wants

Pick one, read its file in full, and follow it. Read `references/vn-constraints.md`
first in every mode, and `references/vn-native.md` in every mode that puts something on screen: VN's own items first,
an SVG only with a reason (`references/vn-svg.md` before you draw one), a 3D scene only for what is truly
three-dimensional (`references/vn-3d-builds.md` before you write one).

| The user wants | Read | Cost and uploads |
|---|---|---|
| A new video from an idea, a topic or a script, with no ready-made skill: you design the look and build the scenes | `references/create.md` (also read `references/vn-native.md`) | May spend credits (a voice: quoted per call) or upload text (a voice); the plan you write lists them, and the go-ahead on it covers the uploads it lists |
| A new video from a skill and their own media | `references/produce.md` | May spend credits or upload media (voice, AI transitions, AI cutout, cloud captions, beats of their own music): `plan` lists them; credits are quoted per call, and the go-ahead on the plan covers the uploads it lists. A script-driven skill: its scripts need the user's yes (`references/produce.md`) |
| To change a project that exists: swap the photo, retime, restyle, cut filler words and long pauses, re-export | `references/refine.md` | Free by default; never spend credits without asking. Filler words need VN Pro and a cloud transcript (credits, uploads audio): quoted first |
| Short clips cut from a long video (a panel, an interview, a lecture), each its own project | `references/slice.md` | A cloud transcript spends credits and uploads audio: quoted first; VN copies the long video into every project, so it needs disk space |
| An explainer video: an outline or a script, a narration (their recording, or VN's voice), pages with titles and captions | `references/explain.md` | Their own recording is free; VN's voice spends credits and sends the text to VN's server (quoted first, one per project); a cloud transcript spends credits and uploads audio |
| The same video as a reference video, made in VN one to one (a remake, not a style to reuse) | `references/recreate.md` (also read `references/vn-native.md`) | Free by default; a transition VN has no preset for can use VN's AI transition, which spends credits (quoted first). Needs ffmpeg for its measurements (`vn-design doctor --path make`) |
| A new skill from a reference video ("a style like this video, saved for reuse") | `references/make-skill.md` (also read `references/craft.md` and `references/vn-native.md`) | Transcribing speech may upload audio or spend credits: ask first. Needs ffmpeg for pixel, motion and contact-sheet measurements (`vn-design doctor --path make`) |
| A new effects skill, or a variant for one (a category of effects such as logo stings or caption effects, each variant one effect) | `references/effects-skills.md` (also read `references/make-skill.md` and `references/vn-native.md`) | Free; replaying a variant spends no credits and uploads nothing |

Asking which styles exist, or checking the setup, needs no mode file: use "Finding
styles" and "First time in a session" above. If the request is about a video or a
project but does not say which, ask one question: a new video (from an idea, or in a skill), short clips from a long
video, an explainer video, a change to a project that exists, or a new skill.

## Media the user does not have

A picture or a clip that neither VN nor the user's files can give may be generated with CawCut. It is optional, costs
CawCut credits and sends the prompt to CawCut: read `references/cawcut.md` before you offer it.

## File formats and the skill specification

`references/spec/` holds the skill specification (`skill-spec.md`) and the recipe blocks (`recipes.md`);
`references/formats/` the files the commands read and write (skill data files, project dumps, facts, analysis results,
slices, explainer pages, evals). The mode files point to the part you need: read only that part.

## Third-party sources

`vendor/` in this folder holds other people's work, listed in `vendor/index.json`. A mode reference points to the source
it uses; read `references/vendor.md` before you open one.

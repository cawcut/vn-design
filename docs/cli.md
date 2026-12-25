# Command reference

`vn-design` is the local command line of VN-Design. It reads and writes local files only and never talks to VN; `install` alone goes to the network. It ships inside the `vn-design` skill, so where this file says `vn-design`, run `node <skill folder>/scripts/vn-design.mjs`; in a clone, `npm run build` and then `node dist/cli.js`.
The table shows the main flags only.

| Command | What it does |
|---|---|
| `doctor [--path produce\|make]` | checks Node, skills, whether `vnd` is on PATH and (for skill making) ffmpeg |
| `install [name...]` | installs skills with the `skills` tool from GitHub: the `vn-design` skill when no name is given, else the named ones (`talk-lime` is `vn-talk-lime`, `effects-ai` is `vn-effects-ai`); options of that tool, such as `-a <agent>`, are passed on |
| `guide [topic]` | prints how an agent makes and edits a video; a topic prints one of its reference files |
| `skill init <name>` | creates an empty skill in the current folder |
| `skill md <folder...>` | writes the `SKILL.md` that makes a style folder installable as a skill |
| `skill check <skill> [--public]` | checks a skill against the spec; `--public` also checks it is safe to share |
| `skill brief <skill> [--variant <id>]` | short, stable summary of a skill for the agent |
| `skill merge <skill> <entries.json>` | adds or updates asset entries |
| `skill add-variant <skill> <bundle.json>` | puts one variant's parts (its entry, assets, inputs, colours, checklist lines, feasibility entry, a verification run, its README row and its style card line) into the skill's shared files; run again it replaces what it put in, and nothing is written when a part is wrong |
| `skill from-project <dump.json> [--tokens <tokens.json>] [--merge-static] [--out <file>]` | drafts a style recipe from a VN project you built and checked: its colour clips, texts, stickers, overlays, keyframes, animations, transitions and music become blocks, its words one input per scene with a length limit for each word, its colours roles in `tokens` that a theme can change, its SVG overlays reusable files; what has no block yet is listed |
| `plan <skill> --inputs <file> [--facts <file>] [--variant <id>] [--theme <id>] [--mode single-project [--clips n]]` | steps, checkpoints, credits and uploads before anything starts; `--facts` gives facts you already have (a `timeline`, `callouts`, `pages`) so the counts follow them; `--mode single-project` plans one project that holds every clip |
| `build <skill> --stage <stage> --inputs <file> [--facts <file>] [--variant <id>] [--theme <id>] [--mode per-clip\|single-project]` | the VN calls of one stage; `--theme` builds in one of the skill's colour themes (`tokens/themes/<id>.json`) |
| `session classify` / `session overlap` | what to do after a VN error; which steps to skip after the user's edits |
| `verify-export --spec <file> --skill <skill> [--variant <id>]` | technical checks of the exported video |
| `metrics add <record>` / `metrics summary` | records and sums up production runs |
| `captions group --srt <file> [--max-words n] --out <file>` | joins the cues of a word-by-word caption file into groups of at most n words (3 by default), for a skill's captions |
| `analyze transcript <srt>` | word rate and sentences of a transcript |
| `analyze colors <image>` | colors at points and regions (needs ffmpeg) |
| `analyze video <file> --out <folder>` | every cut and transition of a video, with times, kind, direction and what VN can do about it, plus bars and frozen blocks, sound and tempo, camera path and changes of tone; `analysis.md` is a short file to read first (needs ffmpeg) |
| `analyze range <file> --start <s> --end <s> --out <folder>` | pictures of the frames that change in one stretch of a video, or numbers instead: where a colour is in each frame (`--follow`), its outline (`--trace`), brightness (`--curve`), colour grade (`--grade`), how a caption or sticker enters and leaves (`--cue`, with `--crop`) (needs ffmpeg) |
| `compare video --reference <video> --output <video> [--retime]` | how close a recreation is to its reference, frame by frame: a score, the timing offset, the frames that differ most with what to change in each, dropped frames and the colour grade; `--retime` gives the speed curve that matches your own clip to the reference shot (needs ffmpeg) |
| `svg audit <file or folder>` | checks SVG elements against the VN-first rule: a reason on the root (`data-vn-reason`), no words unless they change every frame, no background that fills the canvas |
| `project audit <dump.json>` | how editable a built VN project is: scenes made only of SVG, SVG files without a reason, the most overlay layers on screen at once, groups of still colour blocks that could be one SVG |
| `recolor <dump.json> --project <id> (--map <file> \| --skill <skill> --theme <id>)` | the VN calls that give a built project new colours, item by item, each with the tool VN takes for it (texts, colour blocks, SVG overlays and stickers; around keyframes where VN needs that) |
| `analyze timing --narration <file> --silences <file> [--chunks <file>] [--out <file>]` | when each sentence of a voice-over starts and ends, from its silences and VN's voice chunks |
| `explain sentences` / `explain pages` / `explain captions` | for an explainer video: the sentences of a script, the time of each page from the timing of the narration, the captions |
| `slice candidates` / `slice check` / `slice captions` | for a long video and its transcript: whole-sentence clip candidates, a check of the chosen clips, the captions of a clip |
| `analyze draft <skill> --measurements <file>` | writes token, open-question and source drafts from measurements |
| `analyze sheet <frames>` / `analyze board <skill>` | contact sheet of frames; the style board of a skill (needs ffmpeg) |
| `compare --reference ... --output ...` | brightness, detail, accent and region checks between frames (needs ffmpeg) |
| `guard` | repository checks (maintainers and CI) |
| `dev eval-report` / `dev snapshot-tools` | maintainers only: numbers of a comparison run from a Claude Code session; VN's tool list from a running server |
| `showreel <skill> [--variants <a,b,c>] [--title <text>] [--aspect <ratio>] [--stages rough,style] [--out <file>]` | the calls that play several variants of a skill one after another in one project, each built from its own example inputs and facts, to see them side by side and to find what a skill is missing; the previews and the export are left to the agent |
| `dev sequences <skill> [--variant <id>] [--write]` | maintainers only: checks a sample style's example sequences against its recipe; `--write` regenerates them |

Every command prints JSON, except `doctor`, `guide` and `install`, which print text by default; add `--format text` or
`--format json` to choose. Exit code 0 is
success, 1 a failed check, 2 a usage or input error.

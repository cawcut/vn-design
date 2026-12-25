# Stick-figure reference library: for character questions, look here first

> **Character questions (not sure which character, a missing job or mood, ready-made poses needed) → look at https://stickmanly.com/.** Search by job, scene, mood or pose, download the poses you need, pick 1-3 as generation references and feed them back into the workflow. Follow the site's own terms of use (this skill has not confirmed its licence).

## What it is

According to the user, the site (interface name translated here as "Stickman Sketchbook") offers stick figures in **all kinds of scenes, jobs, moods and poses**, searchable by job, mood and pose, with a "download all poses" action. The site was blocked in the authoring environment and was not visited; no image was copied. The **structure** recorded in `library-index.json` was noted from the user's screenshots; its names are translations of the site's Chinese labels.

## What it adds
- **Choosing a fitting stick figure**: by the idea's topic, find jobs (doctor, nurse, dentist, teacher ...), scenes (office, family and students, sport and hobbies, fantasy and fun, animals) and moods (happy, tired, coffee, meeting ...).
- **Ready-made poses**: the classic stickman has 16 standard poses (standing, waving, walking, running, jumping, pointing, celebrating, sad, thinking, shrugging, surprised, angry, using a computer, presenting, coffee break, sleepy); the bean figures include Worker bean / Overtime bean / Boss bean / Newbie bean.
- **Drawing style** [seen]: thick, slightly irregular black marker lines, a round head with two dot eyes and a small mouth; jobs shown with one or two props; squared-paper background.

## How to use it in the flow
1. After the script, the `Stickman design` node reads the Idea, picks a style (including `S-classic` and `S-bean`), writes the character anchor and gives a **LIBRARY PICK**: a suggested group, character and 3-6 poses.
2. A person or an agent downloads those pose images from the library, **picks 1-3** as generation references (do not feed the whole set to the model), uploads them and connects them to the image input of the character node.
3. It also works without reference images: the character node generates from the text anchor alone (the `S-classic` / `S-bean` descriptions).

## Rights and limits
- The site's licence is **not confirmed**: until the user confirms that they may be used in finished work, library images are **reference only**, do not go into the public repository and are not listed in `manifest.json`.
- Do not copy the site's character names or stories; use its **pose vocabulary** and style traits.

## Not done yet
- There is no local index of downloaded poses. If the user downloads the pose packs needed (for example classic stickman, beans, a few jobs) into a local folder and gives the path, index them by group and pose tag, on that machine only, not in the public repository.

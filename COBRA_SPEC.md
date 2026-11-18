# THE COBRA EFFECT: production spec (every agent reads this fully first)

## What we're making
- **The film:** a ~64 s vertical cartoon short (1080x1920, 30 fps), rendered in **three.js inside Remotion**. The engine is the same one as our previous film, *Mincemeat* (`src/videos/mincemeat/`), and the new film lives in `src/videos/cobra/`.
- **The story:** a town is overrun with cobras. The pompous GOVERNOR pays one gold coin per dead cobra. A HUSTLER starts breeding cobras in his backyard, the neighbours copy him, and the counter goes crazy. The governor doubles the reward, which doubles the farms. One night he sneaks over a fence and sees thousands of baskets, so he cancels the reward. The farmers open their baskets and cobras pour into the town. Next morning a cobra rises out of the governor's bubble bath. Reveal: "It's called the cobra effect." In the last shot the governor nails up an even bigger reward.
  - Script: `../cobra-effect-script.md`.
  - Shot list (37 shots, each with a `note` saying what's in it): `src/videos/cobra/story.ts`.
- **The target look:** a top history-cartoon Shorts channel, measured frame by frame in `../ricks-latest5-study.md`. **Read §2 (picture) and §4 (upgrades) of the study.** The channel is reference only: never copy its characters, shots or text.
- **What the study says matters most:**
  1. **Lighting.** Characters are lit by the scene's own lights: lanterns, lamps and windows light faces and the ground. Practical lights must actually light things, not just glow.
  2. **Ink only on characters.** The bold dark-brown outline belongs to the characters. Environments are painterly, detailed 3D with **no black outlines**.
  3. **Expressive characters.** Textured costumes (plaid, stitched patches, fabric patterns), a hat or prop that identifies each character, and an expression change on almost every key word.
  4. **Story-telling signs and counters.** A big flip counter, the bounty sign that changes, and a gate sign reading "THE COBRA EFFECT".
  5. **Night is deep saturated blue, never black.** A big bright moon, warm lanterns and string lights, glowing eyes.
  6. **Detailed, saturated, warm sets** with soft ambient occlusion, and close-up props that hold up in macro shots.
  7. **Brightness targets:** overall about 0.40-0.50 by day, about 0.25-0.32 for the night section. Blacks (p2) about 0.03-0.12, highlights (p98) about 0.86-0.93, saturation 0.40-0.55.

## Codebase
- **`src/videos/cobra/`** was copied from Mincemeat:
  - toon.ts / cast.ts / cardshade.ts: Canvas2D character cards lit by real scene lights
  - ink.ts, lensblur.ts, grade.ts, lights.ts, shade.ts (two-tone set shading), paint.ts (painted textures)
  - world.ts, plus the set kits `sets/_exterior_kit.ts` and `sets/_interior_kit.ts`
  - The bridge template (`src/videos/bridge/`) and the Mincemeat sets (`src/videos/mincemeat/sets/*.ts`) are good examples of finished sets and characters.
- **Lead-owned files:**
  - `contract.ts`: SetId, LightId, CastId, SetBuild, Pose
  - `story.ts`: shots, cameras, `SwarmSpec`
  - `props.ts`: story-driven prop states per frame, i.e. counterAt, boardAt + SIGN_TEXT, goldAt, basketsAt, basketsOpen, bugsAt
  - `timing.ts`: words and the P("phrase") lookup
  - `Cobra.tsx`, `Captions.tsx`, `Overlays.tsx`
  - `sets/_graybox.ts`: **GRAY_MARKS is the mark contract**. Every real set must expose those mark names at those positions (±0.4 m). If you need to move one, say so in your final message.
- **The voice** (ElevenLabs) is being generated. Until then `public/cobra_words.json` is placeholder timing. Nothing may hard-code seconds; use `P("phrase")` / `wordFrame()` from timing.ts.

## Sandboxes (strict)
- **Each agent has a private copy of the whole film,** `src/videos/cobra_<role>/`, with an entry at `src/sandboxes/cobra_<role>/index.tsx`.
- **Edit only your owned files inside your sandbox** (list in `scripts/cobra_look.py` OWN). Never edit `src/videos/cobra/` (main) or another role's sandbox. The lead merges with `python scripts/cobra_look.py merge <role>`.
- **To pick up other agents' merged work** while keeping yours: `python scripts/cobra_look.py sync <role>`.
- **Environment setup.** Run this in PowerShell before node or npx:
  ```powershell
  $env:Path = "C:\Users\jaysr\AppData\Local\Programs\node\node-v24.22.3-win-x64;" + $env:Path
  $env:REMOTION_TMP = "$PWD\.rtmp"
  ```
  The working directory is the project root (`mincemeat-video`).
- **Render stills:**
  ```powershell
  node scripts/stills.mjs src/sandboxes/cobra_<role>/index.tsx Cobra out/cobra_<role>/x_ <frame,frame,...> <scale> '{\"post\":{\"audio\":false}}'
  ```
  - That's about 40 s to bundle, then about 8 s per still.
  - Use scale 0.3-0.5 for checks.
  - To find frames: shot k starts at `SHOTS[k-1].a`. Print them with a tiny tsx/node script, or read story.ts plus `public/cobra_words.json`.
  - You may add your own test compositions in your sandbox entry if useful.
- **Type-check** with `npx tsc --noEmit`, ignoring the known errors in `src/videos/bridge/Bridge.tsx`.
- **Look at stills** with your image Read tool. Compare against the reference frames in `refs/` and the latest-5 sheets in `C:\Users\jaysr\AppData\Local\Temp\claude\a7bda87041900024\7dd0b412-c64e-424a-b957-4770c45ba778\scratchpad\ricks5\look\` (dense_01..05.jpg, detail_a.jpg, detail_b.jpg). These are for the look only.
- **Be token-efficient.** Batch stills into one call, check montage sheets rather than many single images, and don't re-read big files you've already read.

## Conventions
- **Units:** metres, Y up, ground y=0. An adult card is about 1.75 m tall, with the head centre at about 1.5 m.
- **Text on signs** is painted into Canvas2D textures. Make it big and readable at phone size, English only.
- **The setting** is a sun-baked fictional old town: terracotta and ochre plaster houses, arches, painted shutters, awnings, potted plants, cobbles, palm trees, and a market square. Keep it a fictional cartoon town with **no** real flags, religious symbols or national costumes. The governor is a generic pompous official. Characters are fun and respectful, never ethnic caricatures.
- **Deterministic:** everything is a pure function of the frame, using seeded hashes and never Math.random.
- **Final message:** at most 200 words. List what you built (file paths and exported API), the stills that show it, and any open issues.

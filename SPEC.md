# MINCEMEAT: production spec, shared by every agent (read fully before starting)

## What we are making
- **The video:** a 66 s vertical cartoon short, "How a Dead Man Fooled Hitler" (Operation Mincemeat, 1943). It's 1080x1920 at 30 fps, rendered entirely in **three.js inside Remotion**.
- **Style:** match the measured style of a top history-cartoon Shorts channel (study: `../ricks-clips-study.md`). That means flat 2D characters with **white round or bean heads**, thick dark outlines, stick limbs, simple expressive faces (eyebrows and mouth do the acting) and soft 2-tone shading on head and clothes, standing in **saturated, detailed, painted 3D worlds** with an orange-and-teal palette, lifted blacks, depth of field, bloom on light sources and a camera that's always moving.
- **Originality:** the story, characters, sets and shots are ours. Never copy the reference channel's characters or shots, never use its name, and never upload any reference material.
- **Reference frames to compare against:** `refs/` has full-size frames from the channel, `refs/look_*.jpg` are montages, and `refs/sheet_*.jpg` are per-shot sheets. Use them for the *look* (light, colour, ink, shading, depth, framing), not the content.

## Codebase
- **Starting point:** the template at `src/videos/bridge/` is a finished short in exactly this style ("The Bridge That Fell for a Song"). It already renders, and its look values are tuned. **Reuse its engine:**
  - toon.ts / cast.ts / cardshade.ts: 2D character cards drawn with Canvas2D and lit as billboards
  - ink.ts: the world ink-outline pass
  - lensblur.ts: depth of field
  - grade.ts, lights.ts, shade.ts
  - paint.ts: painted textures
  - Bridge.tsx: the post chain
- **The skill's notes** (`C:\Users\jaysr\.claude\skills\cartoon-3d-short\SKILL.md`, plus `references/reports/*.md` with measured targets) explain the template's look values. Read the parts relevant to your job.
- **The new video** lives in `src/videos/mincemeat/`.
- **Shared types** are in `src/videos/mincemeat/contract.ts`. Don't change the contract without the lead.

### Voice and timing
- `voice/voice.wav` is a 66.0 s scratch narration. It will be replaced later by a real voice with the same lines.
- `voice/words.json` has `[{t, w, line}]`: the start time in seconds of every word.
- **Every visual beat is timed from words.json, never hard-coded seconds, so a new voice can be dropped in.** Shot starts are defined as *(word index, offset frames)*.

### Rendering stills
`node scripts/stills.mjs <entry.tsx> <CompositionId> <outPrefix> <frame,frame,...> [scale=0.5]`
- Example: `node scripts/stills.mjs src/sandboxes/sets_a/index.tsx SetViewer out/sets_a/x_ 0,30 0.5`.
- About 40 s to bundle, then about 5-12 s per still on the RTX 5060.
- PowerShell setup, required before any node or npx command:
  ```powershell
  $env:Path = "C:\Users\jaysr\AppData\Local\Programs\node\node-v24.22.3-win-x64;" + $env:Path
  $env:REMOTION_TMP = "<project>\.rtmp"
  ```
- Type-check with `npx tsc --noEmit`. The template has 6 known harmless errors in Bridge.tsx (EffectComposer children typing), so ignore those.
- To look at a still, open the jpg with your image Read tool. Make side-by-sides against refs with `python scripts/sbs_sheet.py`, or with PIL directly (`python -P -E`).

## Conventions (all agents)
- **Units:** metres, Y up, ground at y=0. Every set is built around the origin, and only one set is visible per shot.
- **Character cards:** camera-facing billboards with their feet at the card origin. An adult is about **1.75 m** tall (3.5 head-heights, legs 1.4 HH, as in the template).
- **Text** on props (labels, letters, signs) is painted into Canvas2D textures. Keep it large and readable at phone size, and English only.
- **Symbols:** no swastikas or Nazi insignia anywhere (platform safety). The enemy side uses plain grey uniforms, a peaked cap and an eagle-free badge. "The general" is a generic cartoon dictator with a toothbrush moustache and a peaked cap, as a comic caricature only.
- **Sandboxes:**
  - Work only in the files and folders you own (see your brief).
  - Test through your own entry under `src/sandboxes/<your-role>/index.tsx`, and render into `out/<your-role>/`.
  - Never edit another agent's files. If you need a change in someone else's file, put it in your final message.
- **Final message:** at most 200 words. Say what you built, list file paths and exported API, list the stills that show it, and name open issues.

## Story beats and shot list (35 shots; dissolve = 9-frame crossfade, cut = hard cut)
**Start (word#)** is the word index in voice/words.json, and the shot begins 2 frames before that word. The time shown is for the scratch voice.

| # | start (word#) | time | set | content | camera | in |
|---|---|---|---|---|---|---|
| 1 | 0 | 0.00 | morgue | Two officers (HERO + ASSISTANT) button a uniform jacket onto MARTIN (pale, eyes closed, peaceful) lying on a steel table under a hanging lamp | slow push-in, slight roll | start |
| 2 | 6 "officer" | 0.96 | morgue | Insert: HERO's hand pins a Royal Marines badge on the lapel | macro push | cut |
| 3 | 8 "threw" | 1.36 | sea | Night: submarine deck, two CREW tip MARTIN (in uniform with briefcase) over the side into black waves, with a splash | pull-out | cut |
| 4 | 13 "You see" | 2.59 | warroom | Overhead map table of the Mediterranean; a pointer taps SICILY | overhead, slow roll | dissolve |
| 5 | 24 "But" | 6.01 | enemyhq | GENERAL (cartoon dictator) circles Sicily on his map, smug, with red-orange lamp light | push-in | dissolve |
| 6 | 32 "So a British spy" | 8.19 | office | HERO (bowler hat, trench coat, sly grin) raises one finger, idea pose | low-angle push | dissolve |
| 7 | 39 "and his boss" | 9.52 | office | BOSS (huge white walrus moustache, uniform, coffee cup) stares, one eyebrow rising | push on eyes | cut |
| 8 | 44 "So our secret weapon" | 10.99 | office | BOSS deadpan, coffee cup frozen mid-sip, with HERO nodding eagerly in the background | creeping hold | dissolve |
| 9 | 52 "First," | 13.10 | london | Rainy London night street, HERO with umbrella at a door marked MORTUARY under a yellow streetlamp | tilt down | dissolve |
| 10 | 62 "He finds" | 15.31 | morgue | A fridge drawer slides out with frosty mist; toe tag "UNCLAIMED" | push-in | dissolve |
| 11 | 75 "like the world's" | 18.11 | morgue | HERO beside the open drawer eating a sandwich; drawer label "DO NOT EAT" | push, comic | cut |
| 12 | 80 "Then," | 19.96 | desk | Overhead warm desk covered in documents, typewriter and lamp | overhead push | dissolve |
| 13 | 90 "Major" | 22.11 | desk | Macro: ID card "MAJOR W. MARTIN, ROYAL MARINES" gets STAMPED (kick) | macro, stamp kick | cut |
| 14 | 93 "A photo" | 23.23 | desk | Photo of smiling PAM slides into a leather wallet | push | dissolve |
| 15 | 99 "Two love" | 24.85 | desk | Two love letters with red heart seals | pan | cut |
| 16 | 102 "A receipt" | 25.58 | desk | Ring box snaps shut with a sparkle, next to a receipt "1 DIAMOND RING" | macro | cut |
| 17 | 107 "And a bank" | 26.49 | desk | Bank letter with huge red "OVERDRAWN!" text, shaking, steam puffs | shake on "yelling" | cut |
| 18 | 119 "Last," | 29.74 | morgue | Handcuff chain clicks a briefcase to MARTIN's belt (now dressed) | macro, kick on click | dissolve |
| 19 | 128 "Inside," | 32.07 | warroom | Envelope stamped TOP SECRET opens; the map behind has a big arrow to GREECE | push-in | dissolve |
| 20 | 139 "Wait," | 35.37 | office | BOSS spits coffee (spray fx), eyes wide | punch-in | cut |
| 21 | 147 "One night," | 38.80 | sea | Black sea with moonlight: the submarine surfaces, water pouring off it (darkest section of the film) | wide pull-out | dissolve |
| 22 | 151 "slides" | 39.85 | sea | CREW salute; MARTIN floats away face-down with the briefcase glinting | tilt down | dissolve |
| 23 | 159 "right where" | 41.67 | beach | Dawn on a Spanish beach: a wave carries MARTIN to the shore; a FISHERMAN points | push-in | dissolve |
| 24 | 167 "a German spy" | 43.16 | beach | SPY (grey suit, fedora, sunglasses) peeks from behind a palm tree with binoculars | push-in | cut |
| 25 | 170 "Two weeks" | 44.13 | spainoffice | Spanish OFFICIAL slides the briefcase across a desk with a forced smile; HERO receives it | push | dissolve |
| 26 | 180 "But under" | 47.09 | lab | HERO peers into a brass microscope | push-in | dissolve |
| 27 | 184 "every letter" | 48.13 | lab | Microscope POV (circle vignette): magnified paper fold with crease marks clearly opened and refolded | macro push | cut |
| 28 | 191 "You see," | 50.34 | enemyhq | SPY inspects a too-shiny "perfect" document with a magnifier, frowns and tosses it | push | dissolve |
| 29 | 201 "Nobody forges" | 52.51 | enemyhq | SPY reads the overdraft letter, nods, convinced, pinning it to the GENERAL's wall | push | cut |
| 30 | 205 "If a stranger" | 53.84 | park | Park bench, day: STRANGER in a pilot cap and goggles; HERO beside him squints, doubtful | two-shot | dissolve |
| 31 | 215 "If he complains" | 55.95 | park | STRANGER holds a sad tray of grey mush; HERO nods, convinced | punch-in | cut |
| 32 | 224 "So Hitler" | 58.47 | greece | A column of 3 grey cartoon tanks rolls into a white Greek village with blue domes | wide pull-out | dissolve |
| 33 | 231 "And in July" | 60.06 | sicily | Golden morning: landing boats hit an almost empty beach; one lone confused GUARD drops his sandwich | wide push | dissolve |
| 34 | 239 "The man" | 62.25 | cemetery | Sunset cemetery in Spain: HONOR GUARD salutes a grave "WILLIAM MARTIN" | slow push | dissolve |
| 35 | 249 "as a hero" | 64.67 | cemetery | Close on the headstone with flowers, warm sunset flare. **Hard stop at the last frame.** | slow push | cut |

**TOTAL:** 1980 frames (66.0 s).

**Act colour/light arc:**
- Shots 1-3: cold teal and night.
- Shots 4-20: warm offices.
- Shots 9-11: night rain.
- Shots 21-22: the darkest night.
- Shots 23-24: dawn.
- Shots 25-31: warm interiors and day.
- Shots 32-33: bright Mediterranean and golden.
- Shots 34-35: sunset.

**Light presets** (LightId in contract.ts):
- **morgue:** cold teal key from the hanging lamp, deep blue shadows
- **office:** warm tungsten desk lamps, teal-ish ambient
- **nightRain:** blue night, yellow sodium streetlamp, wet reflections
- **nightSea:** moonlit blue, darkest
- **dawn:** low orange sun, violet shadows
- **enemyRed:** red-orange lamps, dark
- **lab:** clean white key, warm practicals
- **parkDay:** bright daylight, blue sky
- **medDay:** strong Mediterranean sun, white walls, deep blue sky
- **golden:** low warm sun, long shadows
- **sunset:** pink-orange sky, backlit

## Cast (CastId in contract.ts)
| id | look |
|---|---|
| HERO | British intelligence officer: bowler hat, belted tan trench coat, narrow sly eyebrows, small smug smile |
| ASSISTANT | younger officer, round glasses, navy uniform, nervous |
| BOSS | older senior officer: huge white walrus moustache, peaked cap with gold braid, navy uniform with medals, always holding a coffee cup |
| MARTIN | the corpse: pale blue-white face, closed eyes (two curved lines), peaceful slight smile, Royal Marines khaki uniform, later with a briefcase chained to the belt. Lying and floating poses. |
| CREW | 2 submarine sailors: navy turtlenecks, knit caps |
| GENERAL | generic cartoon dictator: grey uniform, peaked cap, toothbrush moustache, angry-smug brows. No Nazi symbols. |
| SPY | German agent: grey suit, fedora, round black sunglasses, binoculars and magnifier props |
| FISHERMAN | Spanish fisherman: straw hat, striped shirt, rolled trousers |
| OFFICIAL | Spanish official: pencil moustache, white suit, sash, forced smile |
| PAM | (photo only) smiling young woman with a 1940s wave hairstyle |
| STRANGER | pilot cap with goggles, brown leather jacket, holding a food tray |
| GUARD | lone enemy sentry with a sandwich, confused |
| TANKMAN | head popping out of a tank hatch |
| HONORGUARD | 3 Spanish soldiers saluting |
| ALLIES | 4-6 soldiers in landing boats (helmets) |

Expressions needed (template expression library plus new ones): smug, sly, idea (finger up), stare, eyebrow-raise, deadpan, eager, nervous, chewing, spit-take (cheeks puffed), salute, peek, frown, convinced-nod, doubtful-squint, sad, proud, confused, peaceful-dead.

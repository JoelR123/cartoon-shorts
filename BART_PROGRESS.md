# Black Bart: progress (paused 2026-11-17)

Cap: weekly usage up to 68% (about 60% at the pause). Quality reference: youtube.com/shorts/Yhqt0PXhDjE (private study only).

## Done
- Script: ../bart-script.md (45 s, honest true story).
- Voice: Brian (ElevenLabs v4), stored as public/bart_raw.mp3 → public/bart_voice.wav (tighten 0.28 / 1.13 = 46.4 s). Words: public/bart_words.json (vo_align; the NUM map gained 1883 and FOX7).
- Film scaffold: src/videos/bart/ (copied from giant), registered as "Bart" in Root.tsx.
- story.ts: 23 phrase-anchored shots on sets road / city / laundry, plus KICKS.
- props.ts: coachRollAt, gunOpenAt, battleAt, signCard, markCard, laundryCount.
- Overlays.tsx: the "Black Bart, the PO8" card, the F.O.X.7 magnifier bubble, the LAUNDRIES CHECKED counter.
- Bart.tsx: FLASHES and LEAKS re-keyed.

## Stopped mid-way (resume these agents with their original briefs)
- Sets (short-set-builder):
  - It was working on the road set. The city and laundry sets were probably started first.
  - Check src/videos/bart/sets/ and out/bart_sets/.
  - Marks contract:
    - road: road [0,0,0], coach [-2,0,0] facing +x, driver [-1,1.65,0], bart [2.6,0,2.6], box [0.4,0,2], stump [-3.5,0,3.2], rock [6,0,3.5], hank [5.2,0,4.6], gun [-6,0,6], far [0,0,-12]
    - city: street [0,0,0], wf [-4,0,-3], poster [-2,1.7,-3.9], walk [3,0,1], laundry [4,0,-3], gent [1,0,1.5]
    - laundry: counter [0,0,0] (top at y 0.95), clerk [0,0,-0.9], detective [0.6,0,1.1], hank [0.25,0.96,0.05], ledger [-0.7,0.96,0]
- Cast (short-cast-designer):
  - It was midway through adding faces and the flour-sack mask in bart/toon.ts.
  - Needed CastIds: BART, GENT, DRIVER, DETECTIVE, CLERK, AGENT, PASSENGER.
  - Arms used by story.ts: rifle, refuse (hands up), point, down, magnify.
- Sound (short-sound-designer): building audio_bart/ → public/bart_mix.wav.

## Then
- QA: 4 stills per shot (short-qa-director method).
- Fix the shots, run a full render to out/bart_final.mp4, run short_qa, and deliver.

# Giant progress

## Run 2 (2026-11-17, cap 50%)
- Scaffold: src/videos/giant/Giant.tsx (composition "Giant", registered in Root.tsx). Fixed a bloom-line syntax bug from run 1
  (a `//` comment had swallowed the end of the BloomEffect options).
- Crispness fixes: fog far x2.5 (lights.ts), grade contrast +10% around mid-grey and saturation +8% (grade.ts). Grain is not
  in the Doss post chain, so there was nothing to change there.
- Cast: GIANT added (contract/cast/toon GIANT_FIT, scale 2.1 = ~3.7 m). Ridge set: a black cave mouth in the cliff + marks cave / caveOut / team;
  rescue rope disabled; night battle effects only during the gunfire (props.battleAt).
- Voice: ElevenLabs stock "Colton - Storyteller" (XH9EfmIVCl4UzRIMWdMv, energetic 30-year-old American storyteller), eleven_multilingual_v2
  (v4 was busy twice), 1,163 credits. Tightened with maxpause 0.35 and tempo 1.15: 62.9 s. public/giant_voice.wav, public/giant_words.json (vo_align).
- Script: ../giant-script.md (about 211 words). It tells the legend and ends on the truth: no photos, records, body or other witnesses,
  and why it spread.
- Story: 25 phrase-anchored shots (story.ts). Overlays: NO PHOTOS / NO RECORDS / NO BODY stamps.
- Audio: audio_giant/ (eerie score + SFX), built to public/giant_mix.wav.
- QA: 100 stills (4 per shot), sheets in out/giant/sheet_*.jpg. Fixes made:
  - Giant: the beard hid his face, so it was swapped for a walrus moustache and a dark tunic.
  - Ridge: the burning spots, foot fires and idle smoke were removed (smoke now only during the gunfire).
  - Shots 1, 3, 4, 12, 18, 19, 21 and 22 were reframed (cut-off figures, scale against the giant, bunks re-blocked into the aisle).
  - Changed shots re-checked: out/giant/sheet_fix.jpg and final_check.jpg.
- Render: **out/giant_final.mp4** (1080x1920, 30 fps, 1883 frames, 62.8 s).
- short_qa: -14.0 LUFS, -1.7 dBFS peak, LRA 1.3. No silences, no black frames, no frozen frames.
  - The POPS are the planned cuts plus the roar and gunfire kicks and flashes.
- Weekly usage at the end: 48%.

## Known limits / not done
- Word timing comes from vo_align (silence-based, no speech model). Some segments fit poorly, so a few shot starts may be
  off by about 0.5 s. For exact timing, transcribe with Scribe and run vo_words.py.
- Sets are reused from the WWII Doss film: the base and barracks look 1940s, not 2002. The spear, footprints, helicopter and radio studio
  are not shown as props.
- The giant is a scaled human card (stout build, red hair). He is not a bespoke creature design.

# Clever Hans: where we paused (2026-11-15)

## Done
- **Script:** `clever-hans-script.md`, about 210 words.
- **Film scaffold:** `mincemeat-video/src/videos/hans/` (composition `Hans`).
  - 38 phrase-timed shots in story.ts.
  - Hoof-tap schedule: `scripts/hans_taps.py` writes `public/hans_taps.json`.
  - Tap counter badge and chalk "reading faces" arrows: Overlays.tsx.
- **Courtyard set:** built and merged into main. The kid's room is reused from the cobra film.
- **Placeholder timing:** `public/hans_words.json`, until the real voice exists.

## Next (in order)
1. **Characters:** merge the characters agent's work (`python scripts/hans_look.py merge chars`). Its notes are in `mincemeat-video/out/hans_chars/NOTES.md`.
2. **Voice:** generate it with ElevenLabs. Their free tier was busy 3 times, and nothing was charged.
   - Same voice as the cobra video (Clancy, eleven_v4).
   - Or the user pastes the script on elevenlabs.io and shares the MP3.
3. **Re-time:** tighten pauses and tempo with `scripts/vo_pauses.py` (0.30 / about 1.2), transcribe (Scribe), then `scripts/vo_words.py` to write `public/hans_words.json`, then re-run `scripts/hans_taps.py`.
4. **Check the set:** the back wall rendered as sky in the set agent's last render, so confirm it.
5. **Sound:** copy `audio_cobra/` to `audio_hans/`, re-time it to hans_words.json, and use hoof clops from hans_taps.json.
6. **Finish:** do one check montage, fix cameras, run `node scripts/render.mjs src/index.ts Hans out/hans_final.mp4 4`, then QA with `scripts/short_qa.py`.

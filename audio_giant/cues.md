# THE KANDAHAR GIANT - soundtrack cue sheet

Rebuild everything with `python audio_giant/build.py` (deterministic, seeded). All music and SFX are original, synthesized in numpy/scipy (`instruments.py`, `sfx_gen.py`, `foley.py`), placed by `music.py` / `sfx.py`, mixed by `mix.py`. Every time below is derived from `public/giant_words.json + src/videos/giant/story.ts + props.ts math` (W = word start, WF = word picture frame, S = shot start = 2 frames before its story.ts anchor word) - drop in a new voice + words.json with the same 148 words and rebuild.

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz stereo 24-bit, 2,208,000 samples = 46.000 s (1380 frames @ 30 fps) |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (pre bus compressor / limiter) |

## Loudness
- Own BS.1770-4 meter: integrated **-14.0 LUFS**, true peak **-1.8 dBTP**, LRA **1.3 LU**, max momentary -10.5, max short-term -12.9; limiter max GR 1.7 dB
- Stems (at mix gain): voice -13.3, music -22.3, sfx -31.3 LUFS. Voice share of total energy 79 %; mix energy in 150 Hz-4 kHz 64 %.
- No silence: quietest 100 ms window -38.6 dBFS (at 35.44 s); last 10 ms -27.0 dBFS (hard stop, 1 ms de-click only)
- SFX: 34 placed events = 0.74 / s (onset detector on the SFX stem: 89)

ffmpeg ebur128:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.0 LUFS
  Loudness range:
    LRA:         1.3 LU
    Threshold: -34.0 LUFS
    LRA low:   -14.6 LUFS
    LRA high:  -13.3 LUFS
  True peak:
    Peak:       -1.8 dBFS
[out#0/null @ 0000027fc602fa80] video:0KiB audio:8625KiB subtitle:0KiB other streams:0KiB global headers:0KiB muxing overhead: unknown
size=N/A time=00:00:46.00 bitrate=N/A speed= 519x elapsed=0:00:00.08
```

## Per section (LUFS at mix gain; bands = share of mix energy in dB: <150 | 150-600 | 600-2.5k | 2.5-6k | >6k Hz)
| section (shots) | time s | voice | music | sfx | mix | bands |
|---|---|---|---|---|---|---|
| 1 hook+build (1-8) | 0.00-18.30 | -13.3 | -26.5 | -34.8 | -14.2 | -6 / -3 / -8 / -11 / -15 |
| 2 reveal (9-12) | 18.30-24.40 | -13.4 | -23.6 | -28.0 | -14.3 | -4 / -5 / -9 / -11 / -13 |
| 3 gunfire (13-14) | 24.40-27.23 | -12.7 | -19.8 | -22.8 | -13.2 | -4 / -5 / -7 / -12 / -13 |
| 4 sombre (15-16) | 27.23-30.83 | -13.6 | -28.5 | -32.4 | -14.2 | -7 / -4 / -6 / -12 / -15 |
| 5 truth (17-19) | 30.83-40.17 | -13.5 | -20.0 | -33.9 | -13.9 | -6 / -3 / -8 / -14 / -18 |
| 6 ending (20-21) | 40.17-46.00 | -13.1 | -19.7 | -37.8 | -13.4 | -6 / -3 / -9 / -13 / -17 |

## Shot starts (frame = round(30 * word start) - 2)
| shot | word | frame | time s | set | in |
|---|---|---|---|---|---|
| 1 | 0 'In' | 0 | 0.00 | golden | cut |
| 2 | 10 'and' | 123 | 4.10 | golden | cut |
| 3 | 18 'Deep' | 193 | 6.43 | day | dissolve |
| 4 | 24 'one' | 246 | 8.20 | day | cut |
| 5 | 32 'At' | 303 | 10.10 | day | cut |
| 6 | 39 'A' | 361 | 12.03 | day | cut |
| 7 | 42 'And' | 393 | 13.10 | day | cut |
| 8 | 49 'One' | 458 | 15.27 | day | cut |
| 9 | 56 'Then' | 549 | 18.30 | day | cut |
| 10 | 63 'Twelve' | 608 | 20.27 | day | cut |
| 11 | 66 'Wild' | 644 | 21.47 | day | cut |
| 12 | 69 'Six' | 681 | 22.70 | day | cut |
| 13 | 74 'The' | 732 | 24.40 | day | cut |
| 14 | 78 'until' | 765 | 25.50 | day | cut |
| 15 | 83 'A' | 817 | 27.23 | golden | dissolve |
| 16 | 88 'Every' | 861 | 28.70 | golden | cut |
| 17 | 95 'But' | 925 | 30.83 | interior | dissolve |
| 18 | 112 'No' | 1065 | 35.50 | day | cut |
| 19 | 118 'No' | 1137 | 37.90 | day | cut |
| 20 | 125 'So' | 1205 | 40.17 | night | dissolve |
| 21 | 132 'Or' | 1261 | 42.03 | interior | cut |

## Music map (original score: eerie pulsing build -> silence hit -> low impacts -> taiko climax -> sombre pad -> sly pluck groove -> sting)
Music sits -1.0 LU vs the voice, dips -6 dB while the voice sounds (keyed from the voice envelope), section rides (dB from shot): S1 +2.0, S9 +1.0, S13 -0.5, S15 +2.0, S17 -3.0, S20 -2.0, S21 -3.0.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | 1 hook: low D drone (strings), dissonant high piano D6/Eb6, slow pulse that accelerates and swells until the cave |
| 6.43 | 193 | build: low-string pulse ostinato (D1/Eb1 eighths) swelling, taiko accents |
| 18.37 | 551 | 2 SILENCE HIT on 'Then something stepped out': all music cut dead, tails muted |
| 19.00 | 570 | giant steps out: sub swell, low tritone cluster D1/G#1 (slow, growing) |
| 20.33 | 610 | 3 BIG LOW IMPACT on 'Twelve feet': sub boom + taiko |
| 21.53 | 646 | 3 BIG LOW IMPACT on 'Wild red hair': sub boom + taiko (bigger) |
| 22.77 | 683 | 3 BIG LOW IMPACT on 'Six fingers': sub boom + taiko (bigger) |
| 23.57 | 707 | snare roll + timpani roll into the gunfire |
| 24.97 | 749 | 4 CLIMAX: taiko 8ths at 160 bpm, snare 16ths, driving low strings, cymbal; cut on 'finally fell' |
| 26.55 | 796 | 5 SOMBRE: low pad D1 A1 F2 Bb2 + sparse low piano under the helicopter and the order of silence |
| 30.90 | 927 | 6 TRUTH: shift to a sly, curious light-pluck groove (pizz bass, plucks, snaps, hats), 104 bpm swung |
| 35.57 | 1067 | groove stays dry and ducked while the NO stamps land (SFX carry the hits) |
| 40.17 | 1205 | 7 question: groove thins to bass + plucks, D pedal + tritone pad creeps back (night, silhouette) |
| 42.03 | 1261 | 8 last line: sly groove returns (full) |
| 45.47 | 1364 | 9 FINAL STING on 'internet': boom + dissonant stab (D1 / G#1 / D4 / Eb6) held to the last sample |

## SFX events + beds
Level = LU vs the voice stem (events: max momentary; beds: integrated). Anchor = how the time is derived.

| # | time s | frame | cue | anchor | what | level LU |
|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | bed_valley_golden (bed) | S1 | desert wind + distant gusts (golden hour) (shots 1-2) | -23 |
| 2 | 0.050 | 1.5 | boots_gravel | S1 | patrol boots on gravel, walking toward the cave | -25 |
| 3 | 4.100 | 123.0 | whoosh_cut | S2 | whoosh into the hard cut at shot 2 | -27 |
| 4 | 4.150 | 124.5 | scramble | S2 | soldiers stumble back out of the cave over gravel | -23 |
| 5 | 6.233 | 187.0 | bed_valley_day (bed) | S3 | desert wind + distant gusts (daylight) (shots 3-14) | -24 |
| 6 | 6.483 | 194.5 | boots_gravel | S3 | patrol boots on gravel along the trail | -26 |
| 7 | 8.200 | 246.0 | whoosh_cut | S4 | whoosh into the hard cut at shot 4 | -27 |
| 8 | 10.100 | 303.0 | whoosh_cut | S5 | whoosh into the hard cut at shot 5 | -27 |
| 9 | 11.567 | 347.0 | sting_spear | spear | spear discovery sting (swell into metallic ping + low thud) | -17 |
| 10 | 12.033 | 361.0 | whoosh_cut | S6 | whoosh into the hard cut at shot 6 | -27 |
| 11 | 13.100 | 393.0 | whoosh_cut | S7 | whoosh into the hard cut at shot 7 | -27 |
| 12 | 13.367 | 401.0 | sting_print | footprints | footprint discovery sting (two dust thuds over a low swell) | -18 |
| 13 | 15.267 | 458.0 | whoosh_cut | S8 | whoosh into the hard cut at shot 8 | -27 |
| 14 | 15.902 | 477.1 | laugh | laughed | one soldier laughs | -22 |
| 15 | 18.747 | 562.4 | giant_step | Then something stepped out | giant heavy footstep from the cave mouth | -15 |
| 16 | 19.000 | 570.0 | giant_growl | stepped | deep growl as it steps out of the dark | -13 |
| 17 | 19.347 | 580.4 | giant_step | Then something stepped out | giant heavy footstep from the cave mouth | -14 |
| 18 | 19.887 | 596.6 | giant_step | Then something stepped out | giant heavy footstep from the cave mouth | -13 |
| 19 | 20.267 | 608.0 | whoosh_cut | S10 | whoosh into the hard cut at shot 10 | -28 |
| 20 | 20.333 | 610.0 | giant_thud | Twelve feet | heavy footstep thud punctuating the reveal | -13 |
| 21 | 21.533 | 646.0 | giant_thud | Wild red hair | heavy footstep thud punctuating the reveal | -13 |
| 22 | 22.767 | 683.0 | giant_thud | Six fingers | heavy footstep thud punctuating the reveal | -13 |
| 23 | 24.400 | 732.0 | whoosh_cut | S13 | whoosh into the hard cut at shot 13 | -27 |
| 24 | 24.967 | 749.0 | m4_fire | opened fire | layered M4 rifle bursts (1.43 s, 4 shooters, every round randomised) | -9 |
| 25 | 26.400 | 792.0 | body_fall | finally fell | huge ground-shaking body-fall thud | -8 |
| 26 | 27.033 | 811.0 | bed_base_golden (bed) | S15 | base: generator hum + distant radio + light wind (golden) (shots 15-16) | -25 |
| 27 | 27.233 | 817.0 | chinook | S15 | Chinook tandem-rotor chop: ramps up, lifts away | -17 |
| 28 | 28.700 | 861.0 | whoosh_cut | S16 | whoosh into the hard cut at shot 16 | -27 |
| 29 | 30.633 | 919.0 | bed_studio_interior (bed) | S17 | radio-studio room tone + faint ON AIR hum (shots 17-17) | -27 |
| 30 | 30.853 | 925.6 | mic_bump | S17 | mic bump as the host pulls the mic closer | -22 |
| 31 | 31.133 | 934.0 | chair_creak | S17 | chair creak as the host leans in | -26 |
| 32 | 35.425 | 1062.8 | bed_valley_day (bed) | S18 | desert wind + distant gusts (daylight) (shots 18-18) | -24 |
| 33 | 35.567 | 1067.0 | stamp | No photos | rubber-stamp slam | -14 |
| 34 | 36.267 | 1088.0 | stamp | No records | rubber-stamp slam | -14 |
| 35 | 37.200 | 1116.0 | stamp | No body | rubber-stamp slam | -14 |
| 36 | 37.825 | 1134.7 | bed_base_day (bed) | S19 | base: generator hum + distant radio + light wind (day) (shots 19-19) | -25 |
| 37 | 37.900 | 1137.0 | whoosh_cut | S19 | whoosh into the hard cut at shot 19 | -27 |
| 38 | 39.967 | 1199.0 | bed_valley_night (bed) | S20 | cold desert night wind, gusts, crickets (shots 20-20) | -24 |
| 39 | 41.958 | 1258.7 | bed_studio_interior (bed) | S21 | radio-studio room tone + faint ON AIR hum (shots 21-21) | -27 |
| 40 | 42.033 | 1261.0 | whoosh_cut | S21 | whoosh into the hard cut at shot 21 | -27 |
| 41 | 42.183 | 1265.5 | chair_creak | S21 | chair creak, the host grins and settles back | -26 |
| 42 | 45.467 | 1364.0 | whoosh_end | internet | air whoosh into the hard stop on 'internet' | -22 |

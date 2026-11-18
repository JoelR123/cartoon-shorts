# THE MEDIC WHO REFUSED A GUN - soundtrack cue sheet

Rebuild everything with `python audio_doss/build.py` (deterministic, seeded). All music and SFX are original, synthesized in numpy/scipy (`instruments.py`, `sfx_gen.py`, `foley.py`), placed by `music.py` / `sfx.py`, mixed by `mix.py`. Every time below is derived from `public/doss_words.json + src/videos/doss/story.ts + props.ts math` (W = word start, WF = word picture frame, S = shot start = 2 frames before its story.ts anchor word) - drop in a new voice + words.json with the same 224 words and rebuild.

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz stereo 24-bit, 3,160,000 samples = 65.833 s (1975 frames @ 30 fps) |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (pre bus compressor / limiter) |

## Loudness
- Own BS.1770-4 meter: integrated **-14.0 LUFS**, true peak **-1.8 dBTP**, LRA **1.9 LU**, max momentary -9.4, max short-term -12.8; limiter max GR 5.5 dB
- Stems (at mix gain): voice -11.4, music -22.2, sfx -28.1 LUFS. Voice share of total energy 88 %; mix energy in 150 Hz-4 kHz 72 %.
- No silence: quietest 100 ms window -35.9 dBFS (at 14.77 s); last 10 ms -15.3 dBFS (hard stop, 1 ms de-click only)
- SFX: 161 placed events = 2.45 / s (onset detector on the SFX stem: 132)

ffmpeg ebur128:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.0 LUFS
  Loudness range:
    LRA:         1.9 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.0 LUFS
    LRA high:  -13.1 LUFS
  True peak:
    Peak:       -1.8 dBFS
[out#0/null @ 0000021b16a001c0] video:0KiB audio:12344KiB subtitle:0KiB other streams:0KiB global headers:0KiB muxing overhead: unknown
size=N/A time=00:01:05.83 bitrate=N/A speed= 542x elapsed=0:00:00.12
```

## Per section (LUFS at mix gain; bands = share of mix energy in dB: <150 | 150-600 | 600-2.5k | 2.5-6k | >6k Hz)
| section (shots) | time s | voice | music | sfx | mix | bands |
|---|---|---|---|---|---|---|
| 1 camp theme (1-6) | 0.00-11.47 | -11.2 | -24.2 | -31.7 | -14.2 | -7 / -2 / -7 / -16 / -19 |
| 2 barracks (7-8) | 11.47-14.90 | -11.4 | -27.8 | -25.0 | -14.3 | -7 / -2 / -9 / -15 / -19 |
| 2b sergeant/court (9-12) | 14.90-24.07 | -11.1 | -23.8 | -36.8 | -13.9 | -8 / -2 / -7 / -14 / -17 |
| 3 Okinawa approach (13-15) | 24.07-31.03 | -11.4 | -23.0 | -33.5 | -14.2 | -6 / -3 / -7 / -17 / -22 |
| 4 battle (16-18) | 31.03-36.63 | -11.7 | -18.6 | -25.9 | -13.9 | -6 / -4 / -6 / -14 / -15 |
| 4b drop + wounded (19-20) | 36.63-40.30 | -11.8 | -27.0 | -32.2 | -14.1 | -7 / -3 / -8 / -12 / -15 |
| 5 rescue (21-25) | 40.30-51.63 | -11.8 | -23.3 | -27.9 | -14.4 | -5 / -4 / -7 / -15 / -18 |
| 6 prayer (26-28) | 51.63-55.97 | -11.1 | -21.6 | -25.0 | -13.3 | -5 / -3 / -8 / -14 / -17 |
| 7 dawn (29-31) | 55.97-60.70 | -10.9 | -22.6 | -31.1 | -13.2 | -7 / -3 / -9 / -12 / -15 |
| 8 medal + last line (32-35) | 60.70-65.83 | -11.1 | -18.7 | -27.6 | -13.5 | -6 / -3 / -7 / -18 / -22 |

## Shot starts (frame = round(30 * word start) - 2)
| shot | word | frame | time s | set | in |
|---|---|---|---|---|---|
| 1 | 0 'He' | 0 | 0.00 | day | cut |
| 2 | 7 'and' | 54 | 1.80 | day | cut |
| 3 | 15 'You' | 114 | 3.80 | day | dissolve |
| 4 | 19 'Desmond' | 175 | 5.83 | day | cut |
| 5 | 26 'but' | 232 | 7.73 | day | cut |
| 6 | 33 'He'll' | 286 | 9.53 | day | cut |
| 7 | 39 'His' | 344 | 11.47 | night | dissolve |
| 8 | 45 'They' | 390 | 13.00 | night | cut |
| 9 | 53 'His' | 447 | 14.90 | day | dissolve |
| 10 | 61 '"When' | 502 | 16.73 | day | cut |
| 11 | 74 'They' | 614 | 20.47 | day | dissolve |
| 12 | 81 'He' | 674 | 22.47 | day | cut |
| 13 | 88 'Then,' | 722 | 24.07 | golden | dissolve |
| 14 | 94 'and' | 807 | 26.90 | golden | cut |
| 15 | 102 'They' | 882 | 29.40 | golden | dissolve |
| 16 | 108 'At' | 931 | 31.03 | night | cut |
| 17 | 116 'The' | 1002 | 33.40 | night | cut |
| 18 | 119 'and' | 1030 | 34.33 | night | cut |
| 19 | 126 'Everyone' | 1099 | 36.63 | night | cut |
| 20 | 129 'Dozens' | 1149 | 38.30 | night | cut |
| 21 | 137 'So' | 1209 | 40.30 | night | cut |
| 22 | 145 'and' | 1306 | 43.53 | night | cut |
| 23 | 151 'One' | 1342 | 44.73 | night | cut |
| 24 | 155 'Then' | 1399 | 46.63 | night | cut |
| 25 | 161 'For' | 1504 | 50.13 | night | dissolve |
| 26 | 165 'he' | 1549 | 51.63 | night | cut |
| 27 | 171 '"Lord,' | 1590 | 53.00 | night | cut |
| 28 | 173 'help' | 1612 | 53.73 | night | cut |
| 29 | 178 'When' | 1679 | 55.97 | morning | dissolve |
| 30 | 181 'he's' | 1704 | 56.80 | morning | cut |
| 31 | 187 'Some' | 1761 | 58.70 | morning | cut |
| 32 | 199 'He' | 1821 | 60.70 | golden | dissolve |
| 33 | 208 'Medal' | 1855 | 61.83 | golden | cut |
| 34 | 211 'And' | 1874 | 62.47 | golden | cut |
| 35 | 218 'never' | 1920 | 64.00 | golden | cut |

## Music map (original cinematic score: D minor piano/strings theme -> taiko + low strings battle -> heartbeat rescue -> D major dawn + horn -> noble medal theme)
Music sits -4.5 LU vs the voice, dips -7 dB while the voice sounds (keyed from the voice envelope), section rides (dB from shot): S1 +2.0, S7 +0.0, S9 +1.0, S13 +1.0, S16 +0.0, S20 +1.0, S26 +0.0, S29 +0.5, S32 -0.5.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | 1 camp theme: solo piano D minor 70 bpm, LH arpeggios, soft strings from bar 2, light military snare |
| 11.47 | 344 | 2 barracks: sparse high piano (A5 F5 E5 ... D5) over a faint Dm9 string pad, no drums |
| 14.90 | 447 | 2b sergeant: theme low on piano, soft march snare, Gm -> Dm/A -> Bb strings |
| 21.73 | 652 | timpani D2 + dark Bb on 'court-martial' |
| 22.47 | 674 | warm F major on 'He still won't pick up a gun' (Doss calm): piano A4-C5-F5 rising |
| 24.07 | 722 | 3 Okinawa: low D drone (D1/A1/D2), slow taiko build accelerating 1.6 s -> 0.25 s, low tremolo riser |
| 31.10 | 933 | 4 BIG IMPACT on 'At the top': taiko + sub boom + cymbal + low Dm string stab + horns |
| 32.00 | 960 | 4 battle: urgent low-string 8ths 132 bpm Dm-Bb-Gm-A, taiko on beats, snare fills, high A/Bb tension |
| 36.68 | 1100 | 4b DROP on 'Everyone except Doss': all stops, one sustained A4 + faint low D |
| 38.38 | 1151 | 5 heartbeat enters (58 -> 86 bpm) under 'Dozens of wounded' |
| 40.38 | 1211 | 5 pulse ostinato (low string 8ths on the heartbeat) Dm-Bb-F-C, from 'So he ties a rope' |
| 44.81 | 1344 | 5 build: mid-string pad + piano 8ths join on 'One at a time' |
| 50.19 | 1506 | 5 build: taiko on each bar + high strings join on 'For hours' |
| 53.05 | 1592 | 6 prayer: strings swell Bb -> Asus4 -> A, violins F5 -> G5 -> A5 on 'help me get one more' |
| 56.02 | 1681 | 7 dawn: warm D major strings + gentle piano arpeggios (D - D - G - Em - G - A) |
| 57.37 | 1721 | 7 SOLO HORN on 'seventy-five': D4 - F#4 - A4 (held) |
| 59.53 | 1786 | 7 SOLO HORN on 'same men who threw boots': G4 - A4 - B4 -> A4 |
| 60.77 | 1823 | 8 medal: noble D major tutti (strings + horns + timpani), theme in major on horns |
| 64.63 | 1939 | 8 FINAL held D major chord on 'picked up a gun' (strings + horns + timpani roll), hard cut at the last sample |

## SFX events + beds
Level = LU vs the voice stem (events: max momentary; beds: integrated). Anchor = how the time is derived.

| # | time s | frame | cue | anchor | what | level LU |
|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | bed_camp_day (bed) | S1 | parade ground breeze, a few birds (shots 1-6) | -29 |
| 2 | 0.000 | 0.0 | marching | S1 | troops marching behind (distant) | -25 |
| 3 | 0.060 | 1.8 | steps_doss | S1+0.06 | Doss's footsteps across the parade ground | -21 |
| 4 | 1.900 | 57.0 | laugh | S2+0.1 | soldiers point and laugh | -19 |
| 5 | 2.350 | 70.5 | laugh | S2+0.55 | soldiers point and laugh | -19 |
| 6 | 2.800 | 84.0 | laugh | S2+1.0 | soldiers point and laugh | -19 |
| 7 | 3.900 | 117.0 | marching | S3+0.1 | troops drilling across the camp | -21 |
| 8 | 6.383 | 191.5 | salute | S4+0.55 | Doss salutes: sleeve snap + heel click | -15 |
| 9 | 7.983 | 239.5 | rifle_offer | S5+0.25 | sergeant shoves a rifle at him: sling rustle, stock knock, swivel clinks | -13 |
| 10 | 9.833 | 295.0 | bag | S6+0.3 | Doss lifts his medic bag | -18 |
| 11 | 11.267 | 338.0 | bed_bunks_night (bed) | S7 | barracks room tone + crickets outside (shots 7-8) | -31 |
| 12 | 11.487 | 344.6 | hut_door | S7 | barracks hut door creaks + latch | -16 |
| 13 | 11.917 | 357.5 | laugh | S7+0.45 | laughing on the bunks (room) | -19 |
| 14 | 12.367 | 371.0 | laugh | S7+0.9 | laughing on the bunks (room) | -19 |
| 15 | 13.067 | 392.0 | boot_throw | BOOT_FRAMES[0] | boot thrown (whoosh) | -18 |
| 16 | 13.367 | 401.0 | boot_throw | BOOT_FRAMES[1] | boot thrown (whoosh) | -18 |
| 17 | 13.367 | 401.0 | boot_thump | BOOT_FRAMES[0]+0.30 | boot thumps beside the praying Doss | -14 |
| 18 | 13.667 | 410.0 | boot_thump | BOOT_FRAMES[1]+0.30 | boot thumps beside the praying Doss | -14 |
| 19 | 13.700 | 411.0 | boot_throw | BOOT_FRAMES[2] | boot thrown (whoosh) | -18 |
| 20 | 14.000 | 420.0 | boot_thump | BOOT_FRAMES[2]+0.30 | boot thumps beside the praying Doss | -14 |
| 21 | 14.700 | 441.0 | bed_camp_day (bed) | S9 | parade ground breeze, a few birds (shots 9-12) | -29 |
| 22 | 14.980 | 449.4 | stomp | S9+0.08 | sergeant stomps up | -16 |
| 23 | 20.667 | 620.0 | papers | S11+0.2 | court-martial table papers | -22 |
| 24 | 21.733 | 652.0 | knock | WF court-martial | officer's knuckles on the table | -17 |
| 25 | 23.867 | 716.0 | bed_ridge_golden (bed) | S13 | cliff wind + distant artillery rumble (shots 13-15) | -27 |
| 26 | 24.667 | 740.0 | artillery | S13-15 | distant artillery (low) | -22 |
| 27 | 26.900 | 807.0 | whoosh | S14 | camera tilts up the cliff | -21 |
| 28 | 28.100 | 843.0 | artillery | S13-15 | distant artillery (low) | -22 |
| 29 | 29.550 | 886.5 | ladder | S15 | rope ladder creak as they climb | -20 |
| 30 | 29.950 | 898.5 | ladder | S15 | rope ladder creak as they climb | -20 |
| 31 | 30.300 | 909.0 | artillery | S13-15 | distant artillery (low) | -22 |
| 32 | 30.350 | 910.5 | ladder | S15 | rope ladder creak as they climb | -20 |
| 33 | 30.750 | 922.5 | ladder | S15 | rope ladder creak as they climb | -20 |
| 34 | 30.913 | 927.4 | whoosh | S16-0.12 | whoosh on the hard cut into shot 16 | -17 |
| 35 | 30.958 | 928.8 | bed_ridge_night (bed) | S16 | ridge wind, low artillery rumble, smoke ambience, crackling fires (shots 16-28) | -25 |
| 36 | 31.100 | 933.0 | boom | WF At the top | shell burst on the plateau (with the music impact) | -11 |
| 37 | 31.383 | 941.5 | flare | S16+0.35 | flare hiss, swaying overhead | -17 |
| 38 | 31.700 | 951.0 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 39 | 32.600 | 978.0 | artillery | battle grid | distant artillery rumble (low) | -23 |
| 40 | 33.280 | 998.4 | whoosh | S17-0.12 | whoosh on the hard cut into shot 17 | -17 |
| 41 | 33.363 | 1000.9 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 42 | 33.450 | 1003.5 | scramble | S17-S19 | soldiers scramble back to the edge | -18 |
| 43 | 34.213 | 1026.4 | whoosh | S18-0.12 | whoosh on the hard cut into shot 18 | -17 |
| 44 | 34.533 | 1036.0 | ladder | S18 | ladders rattle under the retreat | -21 |
| 45 | 35.130 | 1053.9 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 46 | 35.133 | 1054.0 | ladder | S18 | ladders rattle under the retreat | -21 |
| 47 | 35.733 | 1072.0 | ladder | S18 | ladders rattle under the retreat | -21 |
| 48 | 36.143 | 1084.3 | artillery | battle grid | distant artillery rumble (low) | -23 |
| 49 | 37.033 | 1111.0 | breath | S19+0.4 | Doss breathes, alone in the smoke | -21 |
| 50 | 38.180 | 1145.4 | whoosh | S20-0.12 | whoosh on the hard cut into shot 20 | -17 |
| 51 | 39.227 | 1176.8 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 52 | 39.696 | 1190.9 | artillery | battle grid | distant artillery rumble (low) | -23 |
| 53 | 40.719 | 1221.6 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 54 | 40.933 | 1228.0 | rope_tie | WF ties | rope looped and cinched around a wounded man | -16 |
| 55 | 42.251 | 1267.5 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 56 | 42.944 | 1288.3 | artillery | battle grid | distant artillery rumble (low) | -23 |
| 57 | 43.700 | 1311.0 | rope_strain | lowerAt cycle 0 | rope creak + strain, descent 1 (lowerAt cycle) | -18 |
| 58 | 43.900 | 1317.0 | tick | rescuedAt frame 1317 | MEN SAVED counter -> 1 | -24 |
| 59 | 44.583 | 1337.5 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 60 | 44.767 | 1343.0 | tick | rescuedAt frame 1343 | MEN SAVED counter -> 2 | -24 |
| 61 | 45.467 | 1364.0 | tick | rescuedAt frame 1364 | MEN SAVED counter -> 3 | -24 |
| 62 | 45.570 | 1367.1 | catch_thud | lowerAt cycle 0 + 1.87 | soft thud: man 1 caught at the foot | -17 |
| 63 | 45.640 | 1369.2 | artillery | battle grid | distant artillery rumble (low) | -23 |
| 64 | 45.900 | 1377.0 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 65 | 45.900 | 1377.0 | rope_strain | lowerAt cycle 1 | rope creak + strain, descent 2 (lowerAt cycle) | -18 |
| 66 | 45.967 | 1379.0 | tick | rescuedAt frame 1379 | MEN SAVED counter -> 4 | -24 |
| 67 | 46.400 | 1392.0 | tick | rescuedAt frame 1392 | MEN SAVED counter -> 5 | -24 |
| 68 | 46.513 | 1395.4 | whoosh | S24-0.12 | whoosh on the hard cut into shot 24 | -17 |
| 69 | 46.767 | 1403.0 | tick | rescuedAt frame 1403 | MEN SAVED counter -> 6 | -24 |
| 70 | 46.833 | 1405.0 | crawl | S24+0.2 | Doss crawls back through the dirt | -20 |
| 71 | 47.133 | 1414.0 | tick | rescuedAt frame 1414 | MEN SAVED counter -> 7 | -24 |
| 72 | 47.233 | 1417.0 | breath | S24+0.6 | effort breath while crawling | -22 |
| 73 | 47.433 | 1423.0 | tick | rescuedAt frame 1423 | MEN SAVED counter -> 8 | -24 |
| 74 | 47.733 | 1432.0 | tick | rescuedAt frame 1432 | MEN SAVED counter -> 9 | -24 |
| 75 | 47.770 | 1433.1 | catch_thud | lowerAt cycle 1 + 1.87 | soft thud: man 2 caught at the foot | -17 |
| 76 | 48.000 | 1440.0 | tick | rescuedAt frame 1440 | MEN SAVED counter -> 10 | -24 |
| 77 | 48.017 | 1440.5 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 78 | 48.100 | 1443.0 | rope_strain | lowerAt cycle 2 | rope creak + strain, descent 3 (lowerAt cycle) | -18 |
| 79 | 48.267 | 1448.0 | tick | rescuedAt frame 1448 | MEN SAVED counter -> 11 | -24 |
| 80 | 48.500 | 1455.0 | tick | rescuedAt frame 1455 | MEN SAVED counter -> 12 | -24 |
| 81 | 48.640 | 1459.2 | artillery | battle grid | distant artillery rumble (low) | -23 |
| 82 | 48.733 | 1462.0 | tick | rescuedAt frame 1462 | MEN SAVED counter -> 13 | -24 |
| 83 | 48.967 | 1469.0 | tick | rescuedAt frame 1469 | MEN SAVED counter -> 14 | -24 |
| 84 | 49.200 | 1476.0 | tick | rescuedAt frame 1476 | MEN SAVED counter -> 15 | -24 |
| 85 | 49.400 | 1482.0 | tick | rescuedAt frame 1482 | MEN SAVED counter -> 16 | -24 |
| 86 | 49.600 | 1488.0 | tick | rescuedAt frame 1488 | MEN SAVED counter -> 17 | -24 |
| 87 | 49.800 | 1494.0 | tick | rescuedAt frame 1494 | MEN SAVED counter -> 18 | -24 |
| 88 | 49.970 | 1499.1 | catch_thud | lowerAt cycle 2 + 1.87 | soft thud: man 3 caught at the foot | -17 |
| 89 | 50.000 | 1500.0 | tick | rescuedAt frame 1500 | MEN SAVED counter -> 19 | -24 |
| 90 | 50.200 | 1506.0 | tick | rescuedAt frame 1506 | MEN SAVED counter -> 20 | -24 |
| 91 | 50.233 | 1507.0 | drag | S25+0.1 | dragging a wounded man to the edge | -19 |
| 92 | 50.233 | 1507.0 | flare | S25+0.1 | flare hiss, swaying overhead | -19 |
| 93 | 50.300 | 1509.0 | rope_strain | lowerAt cycle 3 | rope creak + strain, descent 4 (lowerAt cycle) | -18 |
| 94 | 50.320 | 1509.6 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 95 | 50.400 | 1512.0 | tick | rescuedAt frame 1512 | MEN SAVED counter -> 21 | -24 |
| 96 | 50.567 | 1517.0 | tick | rescuedAt frame 1517 | MEN SAVED counter -> 22 | -24 |
| 97 | 50.733 | 1522.0 | tick | rescuedAt frame 1522 | MEN SAVED counter -> 23 | -24 |
| 98 | 50.933 | 1528.0 | tick | rescuedAt frame 1528 | MEN SAVED counter -> 24 | -24 |
| 99 | 51.100 | 1533.0 | tick | rescuedAt frame 1533 | MEN SAVED counter -> 25 | -24 |
| 100 | 51.267 | 1538.0 | tick | rescuedAt frame 1538 | MEN SAVED counter -> 26 | -24 |
| 101 | 51.433 | 1543.0 | tick | rescuedAt frame 1543 | MEN SAVED counter -> 27 | -24 |
| 102 | 51.600 | 1548.0 | tick | rescuedAt frame 1548 | MEN SAVED counter -> 28 | -24 |
| 103 | 51.733 | 1552.0 | tick | rescuedAt frame 1552 | MEN SAVED counter -> 29 | -24 |
| 104 | 51.783 | 1553.5 | breath | S26+0.15 | exhausted breath at the edge | -19 |
| 105 | 51.900 | 1557.0 | tick | rescuedAt frame 1557 | MEN SAVED counter -> 30 | -24 |
| 106 | 52.067 | 1562.0 | tick | rescuedAt frame 1562 | MEN SAVED counter -> 31 | -24 |
| 107 | 52.086 | 1562.6 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 108 | 52.170 | 1565.1 | catch_thud | lowerAt cycle 3 + 1.87 | soft thud: man 4 caught at the foot | -17 |
| 109 | 52.200 | 1566.0 | tick | rescuedAt frame 1566 | MEN SAVED counter -> 32 | -24 |
| 110 | 52.208 | 1566.2 | artillery | battle grid | distant artillery rumble (low) | -25 |
| 111 | 52.367 | 1571.0 | tick | rescuedAt frame 1571 | MEN SAVED counter -> 33 | -24 |
| 112 | 52.500 | 1575.0 | rope_strain | lowerAt cycle 4 | rope creak + strain, descent 5 (lowerAt cycle) | -18 |
| 113 | 52.500 | 1575.0 | tick | rescuedAt frame 1575 | MEN SAVED counter -> 34 | -24 |
| 114 | 52.667 | 1580.0 | tick | rescuedAt frame 1580 | MEN SAVED counter -> 35 | -24 |
| 115 | 52.800 | 1584.0 | tick | rescuedAt frame 1584 | MEN SAVED counter -> 36 | -24 |
| 116 | 52.933 | 1588.0 | tick | rescuedAt frame 1588 | MEN SAVED counter -> 37 | -24 |
| 117 | 53.050 | 1591.5 | flare | S27+0.05 | flare hiss, swaying overhead | -22 |
| 118 | 53.067 | 1592.0 | tick | rescuedAt frame 1592 | MEN SAVED counter -> 38 | -24 |
| 119 | 53.233 | 1597.0 | tick | rescuedAt frame 1597 | MEN SAVED counter -> 39 | -24 |
| 120 | 53.367 | 1601.0 | tick | rescuedAt frame 1601 | MEN SAVED counter -> 40 | -24 |
| 121 | 53.500 | 1605.0 | tick | rescuedAt frame 1605 | MEN SAVED counter -> 41 | -24 |
| 122 | 53.613 | 1608.4 | whoosh | S28-0.12 | whoosh on the hard cut into shot 28 | -17 |
| 123 | 53.633 | 1609.0 | tick | rescuedAt frame 1609 | MEN SAVED counter -> 42 | -24 |
| 124 | 53.767 | 1613.0 | tick | rescuedAt frame 1613 | MEN SAVED counter -> 43 | -24 |
| 125 | 53.900 | 1617.0 | tick | rescuedAt frame 1617 | MEN SAVED counter -> 44 | -24 |
| 126 | 54.033 | 1621.0 | tick | rescuedAt frame 1621 | MEN SAVED counter -> 45 | -24 |
| 127 | 54.133 | 1624.0 | tick | rescuedAt frame 1624 | MEN SAVED counter -> 46 | -24 |
| 128 | 54.267 | 1628.0 | tick | rescuedAt frame 1628 | MEN SAVED counter -> 47 | -24 |
| 129 | 54.369 | 1631.1 | gunfire | battle grid | muffled far gunfire burst | -26 |
| 130 | 54.370 | 1631.1 | catch_thud | lowerAt cycle 4 + 1.87 | soft thud: man 5 caught at the foot | -17 |
| 131 | 54.400 | 1632.0 | tick | rescuedAt frame 1632 | MEN SAVED counter -> 48 | -24 |
| 132 | 54.533 | 1636.0 | tick | rescuedAt frame 1636 | MEN SAVED counter -> 49 | -24 |
| 133 | 54.633 | 1639.0 | tick | rescuedAt frame 1639 | MEN SAVED counter -> 50 | -24 |
| 134 | 54.700 | 1641.0 | rope_strain | lowerAt cycle 5 | rope creak + strain, descent 6 (lowerAt cycle) | -18 |
| 135 | 54.767 | 1643.0 | tick | rescuedAt frame 1643 | MEN SAVED counter -> 51 | -24 |
| 136 | 54.900 | 1647.0 | tick | rescuedAt frame 1647 | MEN SAVED counter -> 52 | -24 |
| 137 | 55.000 | 1650.0 | tick | rescuedAt frame 1650 | MEN SAVED counter -> 53 | -24 |
| 138 | 55.133 | 1654.0 | tick | rescuedAt frame 1654 | MEN SAVED counter -> 54 | -24 |
| 139 | 55.233 | 1657.0 | tick | rescuedAt frame 1657 | MEN SAVED counter -> 55 | -24 |
| 140 | 55.367 | 1661.0 | tick | rescuedAt frame 1661 | MEN SAVED counter -> 56 | -24 |
| 141 | 55.467 | 1664.0 | tick | rescuedAt frame 1664 | MEN SAVED counter -> 57 | -24 |
| 142 | 55.600 | 1668.0 | tick | rescuedAt frame 1668 | MEN SAVED counter -> 58 | -24 |
| 143 | 55.700 | 1671.0 | tick | rescuedAt frame 1671 | MEN SAVED counter -> 59 | -24 |
| 144 | 55.767 | 1673.0 | bed_ridge_morning (bed) | S29 | dawn: soft wind, dawn birds, dying embers (shots 29-31) | -28 |
| 145 | 55.833 | 1675.0 | tick | rescuedAt frame 1675 | MEN SAVED counter -> 60 | -24 |
| 146 | 55.933 | 1678.0 | tick | rescuedAt frame 1678 | MEN SAVED counter -> 61 | -24 |
| 147 | 56.033 | 1681.0 | tick | rescuedAt frame 1681 | MEN SAVED counter -> 62 | -24 |
| 148 | 56.167 | 1685.0 | tick | rescuedAt frame 1685 | MEN SAVED counter -> 63 | -24 |
| 149 | 56.267 | 1688.0 | breath | S29+0.3 | long, spent exhale at dawn | -19 |
| 150 | 56.267 | 1688.0 | tick | rescuedAt frame 1688 | MEN SAVED counter -> 64 | -24 |
| 151 | 56.367 | 1691.0 | tick | rescuedAt frame 1691 | MEN SAVED counter -> 65 | -24 |
| 152 | 56.500 | 1695.0 | tick | rescuedAt frame 1695 | MEN SAVED counter -> 66 | -24 |
| 153 | 56.570 | 1697.1 | catch_thud | lowerAt cycle 5 + 1.87 | soft thud: man 6 caught at the foot | -17 |
| 154 | 56.600 | 1698.0 | tick | rescuedAt frame 1698 | MEN SAVED counter -> 67 | -24 |
| 155 | 56.700 | 1701.0 | tick | rescuedAt frame 1701 | MEN SAVED counter -> 68 | -24 |
| 156 | 56.800 | 1704.0 | tick | rescuedAt frame 1704 | MEN SAVED counter -> 69 | -24 |
| 157 | 56.900 | 1707.0 | tick | rescuedAt frame 1707 | MEN SAVED counter -> 70 | -24 |
| 158 | 57.033 | 1711.0 | tick | rescuedAt frame 1711 | MEN SAVED counter -> 71 | -24 |
| 159 | 57.133 | 1714.0 | tick | rescuedAt frame 1714 | MEN SAVED counter -> 72 | -24 |
| 160 | 57.233 | 1717.0 | tick | rescuedAt frame 1717 | MEN SAVED counter -> 73 | -24 |
| 161 | 57.333 | 1720.0 | tick | rescuedAt frame 1720 | MEN SAVED counter -> 74 | -24 |
| 162 | 57.367 | 1721.0 | tick | rescuedAt frame 1721 | MEN SAVED counter -> 75 | -24 |
| 163 | 60.500 | 1815.0 | bed_camp_golden (bed) | S32 | ceremony: breeze, birds, open-air crowd tone (shots 32-35) | -29 |
| 164 | 61.200 | 1836.0 | pin | S32+0.5 | the medal pinned on (cloth) | -20 |
| 165 | 61.900 | 1857.0 | medal | WF Medal | Medal of Honor clink + glint | -13 |
| 166 | 62.517 | 1875.5 | applause | S34 | the ranks applaud | -16 |
| 167 | 63.267 | 1898.0 | salute | S34+0.8 | the sergeant snaps a salute | -13 |
| 168 | 64.250 | 1927.5 | steps_doss | S35+0.25 | Doss walks away across the parade ground | -23 |

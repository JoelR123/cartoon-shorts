# MINCEMEAT - soundtrack cue sheet

Rebuild everything with `python audio/build.py` (deterministic, seeded). All music and SFX are original, synthesized in numpy/scipy (`instruments.py`, `sfx_gen.py`, `foley.py`), placed by `music.py` / `sfx.py`, mixed by `mix.py`. Every time below is derived from `voice/words.json` (W = word start, S = shot start = 2 frames before its anchor word) - drop in a new voice + words.json with the same 255 words and rebuild.

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz stereo 24-bit, 3,168,000 samples = 66.000 s (1980 frames @ 30 fps) |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (pre bus compressor / limiter) |

## Loudness
- Own BS.1770-4 meter: integrated **-14.0 LUFS**, true peak **-1.8 dBTP**, LRA **1.7 LU**, max momentary -10.8, max short-term -13.0; limiter max GR 4.8 dB
- Stems (at mix gain): voice -11.6, music -25.5, sfx -25.2 LUFS. Voice share of total energy 92 %; mix energy in 150 Hz-4 kHz 83 %.
- No silence: quietest 100 ms window -41.4 dBFS (at 12.67 s); last 10 ms -24.8 dBFS (hard stop, 1 ms de-click only)
- SFX: 62 placed events = 0.94 / s (onset detector on the SFX stem: 75)

ffmpeg ebur128:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         1.7 LU
    Threshold: -34.1 LUFS
    LRA low:   -14.9 LUFS
    LRA high:  -13.3 LUFS
  True peak:
    Peak:       -1.8 dBFS
[out#0/null @ 000002557f5de800] video:0KiB audio:12375KiB subtitle:0KiB other streams:0KiB global headers:0KiB muxing overhead: unknown
size=N/A time=00:01:06.00 bitrate=N/A speed= 365x elapsed=0:00:00.18
```

## Per section (LUFS at mix gain; bands = share of mix energy in dB: <150 | 150-600 | 600-2.5k | 2.5-6k | >6k Hz)
| section (shots) | time s | voice | music | sfx | mix | bands |
|---|---|---|---|---|---|---|
| A cold open (1-3) | 0.00-2.53 | -11.0 | -26.0 | -23.2 | -13.0 | -9 / -2 / -8 / -11 / -21 |
| A war room/HQ (4-5) | 2.53-8.13 | -11.3 | -25.8 | -28.8 | -13.5 | -10 / -2 / -8 / -10 / -22 |
| A office (6-8) | 8.13-13.03 | -11.6 | -25.7 | -31.1 | -14.4 | -10 / -2 / -7 / -10 / -21 |
| A rain/morgue (9-11) | 13.03-19.90 | -11.7 | -28.1 | -24.5 | -14.4 | -10 / -2 / -7 / -13 / -23 |
| A desk montage (12-17) | 19.90-29.67 | -11.6 | -24.7 | -24.6 | -13.9 | -9 / -2 / -8 / -13 / -23 |
| A cuffs/envelope/spit (18-20) | 29.67-38.73 | -12.0 | -25.5 | -25.4 | -14.6 | -10 / -2 / -8 / -11 / -22 |
| B dark night (21-22) | 38.73-41.60 | -10.7 | -23.9 | -23.0 | -12.9 | -9 / -2 / -7 / -11 / -21 |
| C dawn (23-24) | 41.60-44.07 | -11.5 | -24.8 | -26.9 | -14.0 | -11 / -2 / -6 / -14 / -23 |
| D sly reveal (25-31) | 44.07-58.40 | -11.7 | -25.9 | -27.2 | -14.2 | -9 / -2 / -8 / -12 / -23 |
| E triumph (32-33) | 58.40-62.20 | -11.0 | -24.0 | -22.1 | -13.3 | -8 / -3 / -8 / -10 / -21 |
| F ending (34-35) | 62.20-66.00 | -11.2 | -25.9 | -28.4 | -13.5 | -10 / -2 / -8 / -15 / -27 |

## Shot starts (frame = round(30 * word start) - 2)
| shot | word | frame | time s | set | in |
|---|---|---|---|---|---|
| 1 | 0 'They' | 0 | 0.00 | morgue | start |
| 2 | 6 'officer' | 27 | 0.90 | morgue | cut |
| 3 | 8 'threw' | 39 | 1.30 | sea | cut |
| 4 | 13 'You' | 76 | 2.53 | warroom | dissolve |
| 5 | 24 'But' | 178 | 5.93 | enemyhq | dissolve |
| 6 | 32 'So' | 244 | 8.13 | office | dissolve |
| 7 | 39 'and' | 284 | 9.47 | office | cut |
| 8 | 44 'So' | 328 | 10.93 | office | dissolve |
| 9 | 52 'First,' | 391 | 13.03 | london | dissolve |
| 10 | 62 'He' | 457 | 15.23 | morgue | dissolve |
| 11 | 75 'like' | 541 | 18.03 | morgue | cut |
| 12 | 80 'Then,' | 597 | 19.90 | desk | dissolve |
| 13 | 90 'Major' | 661 | 22.03 | desk | cut |
| 14 | 93 'A' | 695 | 23.17 | desk | dissolve |
| 15 | 99 'Two' | 744 | 24.80 | desk | cut |
| 16 | 102 'A' | 765 | 25.50 | desk | cut |
| 17 | 107 'And' | 793 | 26.43 | desk | cut |
| 18 | 119 'Last,' | 890 | 29.67 | morgue | dissolve |
| 19 | 128 'Inside,' | 960 | 32.00 | warroom | dissolve |
| 20 | 139 'Wait,' | 1059 | 35.30 | office | cut |
| 21 | 147 'One' | 1162 | 38.73 | sea | dissolve |
| 22 | 151 'slides' | 1194 | 39.80 | sea | dissolve |
| 23 | 159 'right' | 1248 | 41.60 | beach | dissolve |
| 24 | 167 'a' | 1293 | 43.10 | beach | cut |
| 25 | 170 'Two' | 1322 | 44.07 | spainoffice | dissolve |
| 26 | 180 'But' | 1411 | 47.03 | lab | dissolve |
| 27 | 184 'every' | 1442 | 48.07 | lab | cut |
| 28 | 191 'You' | 1508 | 50.27 | enemyhq | dissolve |
| 29 | 201 'Nobody' | 1573 | 52.43 | enemyhq | cut |
| 30 | 205 'If' | 1613 | 53.77 | park | dissolve |
| 31 | 215 'If' | 1677 | 55.90 | park | cut |
| 32 | 224 'So' | 1752 | 58.40 | greece | dissolve |
| 33 | 231 'And' | 1800 | 60.00 | sicily | dissolve |
| 34 | 239 'The' | 1866 | 62.20 | cemetery | dissolve |
| 35 | 249 'as' | 1938 | 64.60 | cemetery | cut |

## Music map (original spy-caper score, 120 bpm swing)
Music sits -7.5 LU vs the voice, dips -7 dB while the voice sounds (keyed from the voice envelope), section rides (dB from shot): S1 +0.0, S9 -1.0, S12 +0.0, S20 +0.0, S21 +2.0, S23 +1.5, S25 +0.0, S32 +1.0, S34 +1.5.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | A sneaky-comic: D minor swing groove from sample 0 (pizz walking bass, brushes, celesta) |
| 0.00 | 0 | opener hit: pizz D + muted-trumpet 'bwah' + celesta D6 |
| 2.53 | 76 | groove adds hi-hats, clarinet sneak motif and muted-trumpet stabs (war room) |
| 6.91 | 207 | villain sting on 'Hitler': low brass tritone Bb1/E2 + timpani |
| 12.01 | 360 | band STOPS after 'weapon...' (button chord), beds only under 'is a dead guy?' |
| 12.70 | 381 | comic muted-trumpet 'wah-waaah' after 'dead guy?' |
| 13.03 | 391 | A re-enters on 'First,': rain two-feel (bass halves, brushes, low clarinet motif) |
| 19.90 | 597 | desk montage: full walking groove, kick, stabs, celesta |
| 22.68 | 680 | band hit with the rubber STAMP on 'Martin.' (kick + stab + cymbal) |
| 29.00 | 870 | brass BLARE on 'yelling.' (E7 open brass + tuba + cymbal) |
| 35.34 | 1060 | DEAD STOP on 'Wait,' (spit-take): muted trumpet falls off |
| 35.80 | 1074 | tiptoe pizzicato alone under 'a fake letter? From a corpse? Well...' |
| 38.73 | 1162 | B dark night: low D drone, heartbeat pulse every 0.82 s, low clarinet A3, eerie celesta |
| 41.60 | 1248 | C hopeful dawn: F major pad swell, celesta arpeggio rising, clarinet C5-F5 |
| 44.07 | 1322 | D sly reveal groove: G minor walking bass + finger snaps; celesta call / muted-trumpet answer |
| 50.11 | 1503 | celesta 'ting-ting' after 'refolded.' |
| 53.11 | 1593 | stab on 'overdraft.' |
| 57.45 | 1723 | muted-trumpet 'wah-waow' fall after 'airplane food,' |
| 58.40 | 1752 | E triumphant-comic: D major march (tuba oom-pah, snare, open-brass fanfare) |
| 61.44 | 1843 | TRIUMPH STING on 'Sicily.': D major brass tutti + timpani + cymbal |
| 62.10 | 1863 | F bittersweet: Bbmaj7 - Gm9 - Fmaj7/A - Gm6/Bb - Asus4 on word anchors, celesta line |
| 65.40 | 1962 | final D(add9) chord on 'existed.' rings to the hard stop at the last sample |

## SFX events + beds
Level = LU vs the voice stem (events: max momentary; beds: integrated). Anchor = how the time is derived.

| # | time s | frame | cue | anchor | what | level LU |
|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | bed_morgue (bed) | S1 | morgue: mains hum + lamp ballast buzz + cold room tone (shots 1-2) | -27 |
| 2 | 0.000 | 0.0 | rustle | S1 | uniform jacket buttoned onto MARTIN: fabric rustle | -16 |
| 3 | 1.113 | 33.4 | badge_click | W6 officer +0.15 | Royal Marines badge pinned on the lapel: cloth push + clasp clicks | -11 |
| 4 | 1.285 | 38.6 | bed_sea (bed) | S3 | night sea: slow swells, wash, crest hiss (shots 3-3) | -22 |
| 5 | 1.300 | 39.0 | sonar | S3 | submarine sonar ping (with echo) | -16 |
| 6 | 2.006 | 60.2 | splash | W12 sea. +0.05 | SPLASH: MARTIN hits the black sea | -7 |
| 7 | 2.383 | 71.5 | bed_warroom (bed) | S4 | war room: room tone (shots 4-4) | -29 |
| 8 | 2.533 | 76.0 | whoosh | S4 | subtle dissolve whoosh into shot 4 | -19 |
| 9 | 4.211 | 126.3 | map_tap | W19 +0.0 | pointer taps the map table (SICILY) | -14 |
| 10 | 5.350 | 160.5 | map_tap | W23 +0.02 | pointer taps the map table (SICILY) | -14 |
| 11 | 5.490 | 164.7 | map_tap | W23 +0.16 | pointer taps the map table (SICILY) | -14 |
| 12 | 5.783 | 173.5 | bed_enemyhq (bed) | S5 | enemy HQ: low dark room tone (shots 5-5) | -28 |
| 13 | 6.283 | 188.5 | marker | S5 +0.35 | GENERAL circles Sicily with a squeaky marker | -18 |
| 14 | 7.983 | 239.5 | bed_office (bed) | S6 | office: room tone + slow wall clock tick-tock (shots 6-8) | -23 |
| 15 | 8.383 | 251.5 | idea_ding | S6 +0.25 | HERO's idea: finger up 'ding' | -18 |
| 16 | 10.282 | 308.5 | brow_whistle | W43 stares. +0.05 | BOSS's eyebrow rises: tiny slide whistle up | -19 |
| 17 | 10.933 | 328.0 | whoosh | S8 | subtle dissolve whoosh into shot 8 | -19 |
| 18 | 10.983 | 329.5 | slurp | S8 +0.05 | BOSS slurps coffee, then freezes | -17 |
| 19 | 12.883 | 386.5 | bed_london (bed) | S9 | London rain: hiss, drops, gutter trickle (shots 9-9) | -21 |
| 20 | 13.133 | 394.0 | umbrella | S9 +0.1 | umbrella shaken open | -17 |
| 21 | 13.383 | 401.5 | thunder | S9 +0.35 | distant thunder roll | -13 |
| 22 | 15.083 | 452.5 | bed_morgue (bed) | S10 | morgue: mains hum + lamp ballast buzz + cold room tone (shots 10-11) | -27 |
| 23 | 15.283 | 458.5 | drawer | S10 +0.05 | fridge drawer slides out on rollers + end clunk | -10 |
| 24 | 15.411 | 462.3 | knock | end W61 drowned. +0.12 | knock knock knock on the MORTUARY door | -12 |
| 25 | 15.633 | 469.0 | frost | S10 +0.4 | frost hiss / mist pouring out | -16 |
| 26 | 18.083 | 542.5 | bite | S11 +0.05 | HERO bites the sandwich: crunch | -10 |
| 27 | 19.750 | 592.5 | bed_desk (bed) | S12 | desk: room tone + faint lamp hum (shots 12-17) | -29 |
| 28 | 19.755 | 592.7 | chew | end W79 +0.05 | chew chew chew after 'leftovers.' | -15 |
| 29 | 19.900 | 597.0 | whoosh | S12 | subtle dissolve whoosh into shot 12 | -19 |
| 30 | 20.000 | 600.0 | typing | S12 +0.1 | typewriter clacks | -14 |
| 31 | 21.483 | 644.5 | carriage | end W86 life. +0.02 | typewriter bell 'ding' + carriage return | -13 |
| 32 | 22.682 | 680.5 | STAMP | W92 Martin. | rubber STAMP thump on the ID card (kick) on 'Martin.' | -5 |
| 33 | 23.167 | 695.0 | whoosh | S14 | subtle dissolve whoosh into shot 14 | -19 |
| 34 | 23.317 | 699.5 | photo_slide | S14 +0.15 | photo of PAM slides into the leather wallet | -15 |
| 35 | 24.850 | 745.5 | letters | S15 +0.05 | love letters rustle | -15 |
| 36 | 26.118 | 783.5 | ring_snap | W106 ring. | ring box SNAPS shut on 'ring.' | -9 |
| 37 | 26.188 | 785.6 | sparkle | W106 +0.07 | diamond sparkle | -17 |
| 38 | 26.483 | 794.5 | letter_shake | S17 +0.05 | angry bank letter shaking | -16 |
| 39 | 27.288 | 818.6 | steam_puff | W112 +0.05 | steam puff off the angry letter ('angry') | -16 |
| 40 | 27.861 | 835.8 | steam_puff | W115 +0.05 | steam puff off the angry letter ('overdraft,') | -16 |
| 41 | 28.516 | 855.5 | kettle | W117 practically -> end W118 +0.35 | angry kettle / steam WHISTLE rising into 'yelling.' | -12 |
| 42 | 29.517 | 885.5 | bed_morgue (bed) | S18 | morgue: mains hum + lamp ballast buzz + cold room tone (shots 18-18) | -27 |
| 43 | 29.667 | 890.0 | whoosh | S18 | subtle dissolve whoosh into shot 18 | -19 |
| 44 | 30.184 | 905.5 | chain | W121 chains | handcuff chain rattles on 'chains' | -15 |
| 45 | 31.609 | 948.3 | CUFF_CLICK | W127 belt. | handcuff CLICK locks the briefcase to the belt (kick) | -8 |
| 46 | 31.850 | 955.5 | bed_warroom (bed) | S19 | war room: room tone (shots 19-19) | -29 |
| 47 | 32.192 | 965.8 | envelope_rip | W128 Inside, +0.12 | TOP SECRET envelope torn open | -11 |
| 48 | 34.578 | 1037.3 | arrow_swoosh | W138 Greece. | big arrow swooshes to GREECE on the map | -16 |
| 49 | 35.285 | 1058.5 | bed_office (bed) | S20 | office: room tone + slow wall clock tick-tock (shots 20-20) | -23 |
| 50 | 35.380 | 1061.4 | SPIT | S20 +0.08 (on 'Wait,') | BOSS spits coffee: pfff spray + droplets | -6 |
| 51 | 35.880 | 1076.4 | cup_clatter | S20 +0.58 | cup clatters onto the saucer | -15 |
| 52 | 38.583 | 1157.5 | bed_sea (bed) | S21 | night sea: slow swells, wash, crest hiss (shots 21-22) | -22 |
| 53 | 38.733 | 1162.0 | surfacing | S21 | submarine SURFACES: displacement whoosh + water pouring off the hull + hull groan | -8 |
| 54 | 39.233 | 1177.0 | sonar | S21 +0.5 | sonar ping in the dark | -18 |
| 55 | 40.000 | 1200.0 | body_slip | W151 slides +0.15 | MARTIN slides into the sea: drag + soft heavy splash | -11 |
| 56 | 41.450 | 1243.5 | bed_beach (bed) | S23 | dawn beach: shore break, fizz, gulls (shots 23-24) | -22 |
| 57 | 41.600 | 1248.0 | whoosh | S23 | subtle dissolve whoosh into shot 23 | -19 |
| 58 | 41.850 | 1255.5 | wave_carry | S23 +0.25 | a wave carries MARTIN up the sand | -14 |
| 59 | 43.400 | 1302.0 | binoculars | S24 +0.3 | binocular focus squeak | -13 |
| 60 | 43.917 | 1317.5 | bed_spainoffice (bed) | S25 | Spanish office: ceiling fan whirr, sparrows outside (shots 25-25) | -27 |
| 61 | 44.417 | 1332.5 | briefcase_slide | S25 +0.35 | OFFICIAL slides the briefcase across the desk + bump | -10 |
| 62 | 46.883 | 1406.5 | bed_lab (bed) | S26 | lab: room tone (shots 26-27) | -29 |
| 63 | 47.033 | 1411.0 | whoosh | S26 | subtle dissolve whoosh into shot 26 | -19 |
| 64 | 47.543 | 1426.3 | focus | W183 microscope, | microscope focus knob ticks | -13 |
| 65 | 50.117 | 1503.5 | bed_enemyhq (bed) | S28 | enemy HQ: low dark room tone (shots 28-29) | -28 |
| 66 | 52.486 | 1574.6 | paper_toss | end W200 perfect. +0.02 | crumple, toss, paper ball bounces | -11 |
| 67 | 53.359 | 1600.8 | pin | W204 overdraft. +0.25 | pin pushed into the cork wall | -10 |
| 68 | 53.617 | 1608.5 | bed_park (bed) | S30 | park: breeze, sparrows, blackbird (shots 30-31) | -25 |
| 69 | 53.967 | 1619.0 | bench | S30 +0.2 | park bench creak | -15 |
| 70 | 55.950 | 1678.5 | tray | S31 +0.05 | metal tray of grey mush clatters | -9 |
| 71 | 57.131 | 1713.9 | splat | W220 food, | mush plops on 'food,' | -14 |
| 72 | 58.250 | 1747.5 | bed_greece (bed) | S32 | Greek village: warm wind, sparrows (shots 32-32) | -26 |
| 73 | 58.400 | 1752.0 | tanks | S32 -> S33 | tank column: engine rumble + track clank | -9 |
| 74 | 59.850 | 1795.5 | bed_sicily (bed) | S33 | Sicily beach: surf, gulls (shots 33-33) | -22 |
| 75 | 60.350 | 1810.5 | ramp_clank | S33 +0.35 | landing-boat bow ramp drops: chain run + steel CLANK + surf slap | -8 |
| 76 | 61.234 | 1837.0 | sandwich_drop | W236 land +0.1 | GUARD drops his sandwich in the sand | -15 |
| 77 | 62.050 | 1861.5 | bed_cemetery (bed) | S34 | sunset cemetery: breeze, crickets, blackbird (shots 34-35) | -27 |
| 78 | 62.200 | 1866.0 | whoosh | S34 | subtle dissolve whoosh into shot 34 | -19 |
| 79 | 62.300 | 1869.0 | drum | S34 +0.1 | soft muffled drum at the grave | -14 |
| 80 | 62.500 | 1875.0 | salute | S34 +0.3 | honour guard salute: cloth snap | -18 |
| 81 | 63.896 | 1916.9 | bugle | W247 military | single bugle note (A4) at the grave | -14 |
| 82 | 64.800 | 1944.0 | flare | S35 +0.2 | warm sunset flare shimmer | -20 |

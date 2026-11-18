# THE COBRA EFFECT - soundtrack cue sheet

Rebuild everything with `python audio_cobra/build.py` (deterministic, seeded). All music and SFX are original, synthesized in numpy/scipy (`instruments.py`, `sfx_gen.py`, `foley.py`), placed by `music.py` / `sfx.py`, mixed by `mix.py`. Every time below is derived from `public/cobra_words.json` (W = word start, WF = word picture frame, S = shot start = 2 frames before its story.ts anchor word) - drop in a new voice + words.json with the same 243 words and rebuild.

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz stereo 24-bit, 3,192,000 samples = 66.500 s (1995 frames @ 30 fps) |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (pre bus compressor / limiter) |

## Loudness
- Own BS.1770-4 meter: integrated **-14.0 LUFS**, true peak **-1.8 dBTP**, LRA **1.3 LU**, max momentary -10.3, max short-term -13.1; limiter max GR 6.0 dB
- Stems (at mix gain): voice -11.8, music -24.4, sfx -26.8 LUFS. Voice share of total energy 92 %; mix energy in 150 Hz-4 kHz 79 %.
- No silence: quietest 100 ms window -44.8 dBFS (at 13.24 s); last 10 ms -22.3 dBFS (hard stop, 1 ms de-click only)
- SFX: 70 placed events = 1.05 / s (onset detector on the SFX stem: 79)

ffmpeg ebur128:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.0 LUFS
  Loudness range:
    LRA:         1.3 LU
    Threshold: -34.0 LUFS
    LRA low:   -14.8 LUFS
    LRA high:  -13.5 LUFS
  True peak:
    Peak:       -1.8 dBFS
[out#0/null @ 000001ed46aa2b00] video:0KiB audio:12469KiB subtitle:0KiB other streams:0KiB global headers:0KiB muxing overhead: unknown
size=N/A time=00:01:06.50 bitrate=N/A speed= 427x elapsed=0:00:00.15
```

## Per section (LUFS at mix gain; bands = share of mix energy in dB: <150 | 150-600 | 600-2.5k | 2.5-6k | >6k Hz)
| section (shots) | time s | voice | music | sfx | mix | bands |
|---|---|---|---|---|---|---|
| 1 day hustle (1-15) | 0.00-21.73 | -11.7 | -24.5 | -26.3 | -13.9 | -8 / -2 / -7 / -16 / -19 |
| 2 business boom (16-24) | 21.73-37.37 | -11.9 | -23.2 | -27.5 | -14.2 | -8 / -2 / -7 / -16 / -20 |
| 3 night (25-28) | 37.37-46.37 | -12.1 | -26.6 | -28.2 | -14.2 | -7 / -3 / -7 / -13 / -15 |
| 4 open baskets (29) | 46.37-47.73 | -10.8 | -28.1 | -21.1 | -13.5 | -12 / -2 / -7 / -15 / -17 |
| 5 morning bath (30-31) | 47.73-52.33 | -11.9 | -28.1 | -24.0 | -13.5 | -5 / -3 / -8 / -12 / -15 |
| 6 reveal (32-36) | 52.33-61.40 | -11.8 | -24.5 | -30.1 | -14.1 | -9 / -2 / -8 / -15 / -18 |
| 7 last line (37-38) | 61.40-66.50 | -11.2 | -22.8 | -25.9 | -13.5 | -8 / -2 / -6 / -17 / -24 |

## Shot starts (frame = round(30 * word start) - 2)
| shot | word | frame | time s | set | in |
|---|---|---|---|---|---|
| 1 | 0 'He' | 0 | 0.00 | yard | cut |
| 2 | 4 'in' | 27 | 0.90 | yard | cut |
| 3 | 7 'because' | 57 | 1.90 | square | cut |
| 4 | 13 'to' | 94 | 3.13 | square | cut |
| 5 | 16 'You' | 117 | 3.90 | square | cut |
| 6 | 25 'in' | 192 | 6.40 | square | cut |
| 7 | 28 'the' | 215 | 7.17 | square | cut |
| 8 | 30 'the' | 243 | 8.10 | square | cut |
| 9 | 32 'So' | 263 | 8.77 | square | cut |
| 10 | 39 'one' | 314 | 10.47 | square | cut |
| 11 | 46 '"Problem' | 373 | 12.43 | square | cut |
| 12 | 50 'and' | 416 | 13.87 | bath | cut |
| 13 | 57 'And' | 465 | 15.50 | square | cut |
| 14 | 67 'Twelve...' | 552 | 18.40 | square | cut |
| 15 | 71 'But' | 613 | 20.43 | square | cut |
| 16 | 77 'Why' | 652 | 21.73 | square | cut |
| 17 | 85 'He' | 714 | 23.80 | yard | cut |
| 18 | 89 'By' | 745 | 24.83 | golden | cut |
| 19 | 95 'Then' | 802 | 26.73 | golden | cut |
| 20 | 100 'and' | 835 | 27.83 | golden | cut |
| 21 | 110 'The' | 910 | 30.33 | golden | cut |
| 22 | 114 'and' | 946 | 31.53 | treasury | cut |
| 23 | 125 'So' | 1023 | 34.10 | golden | cut |
| 24 | 130 'Which,' | 1067 | 35.57 | golden | cut |
| 25 | 136 'Then' | 1121 | 37.37 | night | cut |
| 26 | 145 'and' | 1192 | 39.73 | night | cut |
| 27 | 151 'He' | 1270 | 42.33 | night | cut |
| 28 | 158 'Now' | 1322 | 44.07 | night | cut |
| 29 | 166 'so' | 1391 | 46.37 | night | cut |
| 30 | 171 'The' | 1432 | 47.73 | bath | cut |
| 31 | 181 'and' | 1516 | 50.53 | bath | cut |
| 32 | 188 'You' | 1570 | 52.33 | morning | cut |
| 33 | 196 'He' | 1640 | 54.67 | morning | cut |
| 34 | 201 'Pay' | 1683 | 56.10 | kidroom | cut |
| 35 | 211 'and' | 1741 | 58.03 | kidroom | cut |
| 36 | 219 'It's' | 1800 | 60.00 | morning | cut |
| 37 | 224 'And' | 1842 | 61.40 | morning | cut |
| 38 | 234 'Because' | 1929 | 64.30 | morning | cut |

## Music map (original comedy-caper score, 126 bpm swing)
Music sits -6.0 LU vs the voice, dips -7 dB while the voice sounds (keyed from the voice envelope), section rides (dB from shot): S1 +0.0, S12 -1.5, S13 +0.0, S18 +1.0, S25 -0.5, S29 +2.0, S30 -1.0, S32 +0.0, S36 +1.0.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | 1 day hustle: D minor swing groove from sample 0 (pizz bass, celesta, clarinet slither motif) |
| 0.00 | 0 | opener: pizz D + celesta D6 + clarinet smear up to D5 |
| 1.90 | 57 | groove adds hats, brushes, octave bass pops |
| 2.80 | 84 | coin-slap hit (kick + muted stab + celesta ting) on 'paying' |
| 3.90 | 117 | town crawling: kick + muted-trumpet stabs join |
| 6.69 | 201 | muted-trumpet 'bwap' stings rising on 'shoes' / 'laundry' / 'soup' (wah-wah fall on soup) |
| 10.53 | 316 | band hit with the hammer on 'one' (picture kick) after two lighter kicks on 'nails' / 'sign:' |
| 13.28 | 398 | smug little button after 'Problem solved,' |
| 13.87 | 416 | bath shot: groove thins to two-feel + celesta |
| 15.84 | 475 | 'works!' hit: open-brass stab + tuba + kick + cymbal, full groove back |
| 18.46 | 554 | STOP-TIME on the counter: stab + pizz + kick + celesta on 'Twelve...' 'forty...' 'three' 'hundred.' (each higher, cymbal on 'hundred') |
| 20.43 | 613 | tiptoe pizz alone under 'But our guy does the math.', celesta idea 'ting-ting' after 'math.' |
| 21.73 | 652 | 2 business boom: groove jumps up a tone to E minor, sly ('Why hunt cobras...'), clarinet up |
| 23.31 | 699 | wink ting on 'grow' |
| 24.38 | 731 | two muted 'pip-pop's on 'two.' (two baby cobras) |
| 24.83 | 745 | golden boom: full band, claps on 2 & 4, straight hats, stabs every other bar, celesta |
| 26.14 | 784 | stab on 'two hundred.' |
| 29.87 | 896 | hit on 'cobra farm.' |
| 30.38 | 912 | 'counter goes crazy': clarinet chromatic run up E4-F5 over the whirr |
| 32.42 | 973 | 'melts': clarinet melts down a major 6th (bend) + muted-trumpet fall; celesta drip on 'July.' |
| 34.47 | 1034 | BIG hit with the sign slap on 'doubles' (picture kick) |
| 36.45 | 1094 | second 'doubles' hit, a tone higher |
| 37.34 | 1120 | button into the night |
| 37.37 | 1121 | 3 night: low D drone, tiptoe pizz descending chromatically, soft brushes, low clarinet smears, eerie celesta |
| 41.05 | 1231 | 'Thousands' sting: snare roll in, low brass cluster + timpani + cymbal |
| 43.53 | 1306 | stab with the sign rip on 'spot.' (picture kick) |
| 45.45 | 1364 | sad muted-trumpet wah-wah-wah-waah under 'worthless snakes...' |
| 46.42 | 1393 | 4 'open the baskets': snare roll crescendo + clarinet/pizz chromatic rush up, cymbal on the cut to morning |
| 47.73 | 1432 | 5 morning bath: lazy F major waltz (harp glissando, pizz on 1, celesta on 2-3, dreamy clarinet) |
| 50.55 | 1517 | HARD STOP right before 'and something rises' (beds + bubbles only) |
| 50.88 | 1526 | tension: quiet chromatic clarinet creep up under 'something rises' |
| 51.50 | 1545 | BIG COMIC STING on the cobra out of the bubbles (picture kick 'out'): open brass A7b9 + tuba + kick + cymbal |
| 52.33 | 1570 | 6 reveal: sly two-feel (pizz halves, snaps, brushes), celesta call |
| 55.47 | 1664 | stab on 'He was paying for COBRAS.' |
| 56.10 | 1683 | kid room: walking pizz + snaps, celesta call / muted-trumpet answer |
| 59.52 | 1785 | muted 'bwap' on 'bugs.', then a 1-beat break |
| 60.07 | 1802 | full groove RETURNS on 'It's called' (hit + claps + clarinet motif) |
| 60.85 | 1826 | BUTTON hit on 'effect.' (open brass + tuba + kick + cymbal), rings to 'And our guy?' |
| 61.46 | 1844 | 7 last line: groove re-enters on 'And our guy?' (clarinet motif again) |
| 65.20 | 1956 | STOP-TIME: stabs on the hammer taps 'nailed' / 'a new' |
| 65.97 | 1979 | FINAL tutti D minor hit on the last hammer (picture kick 'sign.'), held to the hard stop at the last sample |

## SFX events + beds
Level = LU vs the voice stem (events: max momentary; beds: integrated). Anchor = how the time is derived.

| # | time s | frame | cue | anchor | what | level LU |
|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | bed_yard (bed) | S1 | hustler's yard: breeze, blackbird (shots 1-2) | -25 |
| 2 | 0.050 | 1.5 | hiss | S1 | baby cobra hiss from the basket | -17 |
| 3 | 1.100 | 33.0 | hiss_chorus | S2+0.2 | rows of baskets: swaying cobras hiss | -18 |
| 4 | 1.400 | 42.0 | rattle | S2+0.5 | rattle shake | -20 |
| 5 | 1.840 | 55.2 | bed_square (bed) | S3 | town square: breeze, sparrows, distant townsfolk chatter (shots 3-11) | -24 |
| 6 | 2.000 | 60.0 | bucket | S3+0.1 | bucket of limp cobras clanks onto the desk | -14 |
| 7 | 2.800 | 84.0 | COIN_SLAP | WF 'paying' | gold coin SLAPS the desk (picture kick) | -7 |
| 8 | 3.900 | 117.0 | swish | S5 | transition swish into shot 5 | -20 |
| 9 | 3.902 | 117.1 | clink | end 'them.' | coin clink in his palm | -15 |
| 10 | 4.000 | 120.0 | slither | S5+0.1 | cobras slither over the cobbles | -17 |
| 11 | 4.600 | 138.0 | whoa | S5+0.7 | townsfolk yelp, leap onto barrels | -17 |
| 12 | 6.689 | 200.7 | shoe_pop | W 'shoes' | cobra POPS out of a boot | -10 |
| 13 | 7.217 | 216.5 | laundry | S7 | laundry basket rustle | -15 |
| 14 | 7.777 | 233.3 | shriek | W 'laundry'+0.4 | the washer SHRIEKS | -14 |
| 15 | 8.120 | 243.6 | bloop | S8 | soup bloop | -17 |
| 16 | 8.300 | 249.0 | SOUP | WF 'soup' | cobra out of the soup: bloop + splash (picture kick) | -9 |
| 17 | 9.500 | 285.0 | hammer | W 'nails' | hammer tap on the nail | -13 |
| 18 | 10.025 | 300.8 | hammer | W 'sign:' | hammer tap | -12 |
| 19 | 10.533 | 316.0 | HAMMER | WF 'one' | big hammer blow on the bounty sign (picture kick) | -7 |
| 20 | 13.807 | 414.2 | bed_bath (bed) | S12 | bathroom: room tone, soft bubbles (shots 12-12) | -26 |
| 21 | 13.867 | 416.0 | tap | S12->S13 | brass tap fills the bath: running water + bubbles | -16 |
| 22 | 15.098 | 452.9 | duck | W 'bath.' | rubber duck squeak | -16 |
| 23 | 15.440 | 463.2 | bed_square (bed) | S13 | town square: breeze, sparrows, distant townsfolk chatter (shots 13-16) | -24 |
| 24 | 15.800 | 474.0 | bucket | S13+0.3 | bucket clank in the queue | -16 |
| 25 | 15.944 | 478.3 | payout | W59+0.1 | clerk pays out: coin clink | -15 |
| 26 | 17.248 | 517.4 | payout | W63+0.1 | clerk pays out: coin clink | -15 |
| 27 | 17.969 | 539.1 | payout | W66+0.1 | clerk pays out: coin clink | -15 |
| 28 | 18.459 | 553.8 | flip | W67 | flip counter clacks over | -12 |
| 29 | 19.213 | 576.4 | flip | W68 | flip counter clacks over | -12 |
| 30 | 19.770 | 593.1 | flip | W69 | flip counter clacks over | -12 |
| 31 | 21.705 | 651.1 | ding | end 'math.' | idea ding | -19 |
| 32 | 23.311 | 699.3 | wink | W 'grow' | wink sparkle on 'grow' | -19 |
| 33 | 23.740 | 712.2 | bed_yard (bed) | S17 | hustler's yard: breeze, blackbird (shots 17-17) | -25 |
| 34 | 24.177 | 725.3 | pop | W 'two.'-0.2 | baby cobra 1 pops out | -14 |
| 35 | 24.427 | 732.8 | pop | W 'two.'+0.05 | baby cobra 2 pops out | -14 |
| 36 | 24.773 | 743.2 | bed_golden (bed) | S18 | golden yards: warm breeze, sparrows, first crickets (shots 18-21) | -24 |
| 37 | 24.833 | 745.0 | swish | S18 | transition swish into shot 18 | -20 |
| 38 | 25.033 | 751.0 | hiss_chorus | S18+0.2 | 200 baskets: swaying hiss chorus | -19 |
| 39 | 26.833 | 805.0 | fence | S19+0.1 | neighbours peek over the fence: wood creak | -16 |
| 40 | 27.574 | 827.2 | slide | W 'on,' | sly slide whistle up | -19 |
| 41 | 29.869 | 896.1 | hiss_chorus | W 'farm.' | every backyard hisses | -19 |
| 42 | 30.383 | 911.5 | COUNTER | S21+0.05 | counter flip-clacks speeding to a whirr | -10 |
| 43 | 31.041 | 931.2 | steam | W 'crazy,' | counter smokes: steam hiss | -15 |
| 44 | 31.241 | 937.2 | sparks | W 'crazy,'+0.2 | counter sparks crackle | -15 |
| 45 | 31.473 | 944.2 | bed_treasury (bed) | S22 | governor's treasury: room tone (shots 22-22) | -29 |
| 46 | 32.418 | 972.5 | melt | W 'melts' | gold pile melts: coins slide down + sizzle | -13 |
| 47 | 33.402 | 1002.1 | drop | W 'July.' | sweat drop plip | -19 |
| 48 | 34.040 | 1021.2 | bed_golden (bed) | S23 | golden yards: warm breeze, sparrows, first crickets (shots 23-24) | -24 |
| 49 | 34.467 | 1034.0 | SIGN_SLAP | WF 'doubles' | '2 GOLD COINS!' sign SLAPPED on (picture kick) | -7 |
| 50 | 35.867 | 1076.0 | baskets | S24+0.3 | stacks of baskets thump down | -15 |
| 51 | 36.811 | 1104.3 | baskets | W 'farms.' | more baskets thump | -15 |
| 52 | 37.307 | 1119.2 | bed_night (bed) | S25 | night: crickets, low breeze (shots 25-29) | -22 |
| 53 | 37.367 | 1121.0 | swish | S25 | transition swish into shot 25 | -20 |
| 54 | 38.877 | 1166.3 | FENCE | W 'over' | fence creaks as he climbs | -13 |
| 55 | 40.033 | 1201.0 | hiss_dark | S26+0.3 | baskets in the dark: soft hiss swell | -21 |
| 56 | 41.049 | 1231.5 | swarm | W 'Thousands' | crane up on 'Thousands': hiss swarm swell | -15 |
| 57 | 43.533 | 1306.0 | RIP | WF 'spot.' | bounty sign RIPPED off the board (picture kick) | -8 |
| 58 | 44.267 | 1328.0 | basket_creak | S28+0.2 | farmers slump on baskets: wicker creak | -17 |
| 59 | 46.934 | 1408.0 | lid | W 'open'+0.00 | wicker lid pops | -13 |
| 60 | 47.066 | 1412.0 | SWARM_RUSH | W 'the baskets' | hiss swarm RUSH: cobras pour into the street | -10 |
| 61 | 47.084 | 1412.5 | lid | W 'open'+0.15 | wicker lid pops | -13 |
| 62 | 47.234 | 1417.0 | lid | W 'open'+0.30 | wicker lid pops | -13 |
| 63 | 47.673 | 1430.2 | bed_bath (bed) | S30 | bathroom: room tone, soft bubbles (shots 30-31) | -26 |
| 64 | 47.733 | 1432.0 | swish | S30 | transition swish into shot 30 | -20 |
| 65 | 49.410 | 1482.3 | sink | W 'sinks' | governor sinks into the bath: slosh | -14 |
| 66 | 50.877 | 1526.3 | bloop | W 'something' | single bubble bloop in the silence | -16 |
| 67 | 51.500 | 1545.0 | RISE | WF 'out' | cobra RISES out of the bubbles: splash + water pouring (picture kick) | -7 |
| 68 | 51.650 | 1549.5 | hiss | WF 'out'+0.15 | bath cobra hiss in his face | -12 |
| 69 | 52.273 | 1568.2 | bed_morning (bed) | S32 | morning: birdsong, breeze (shots 32-33) | -24 |
| 70 | 52.533 | 1576.0 | hiss_chorus | S32+0.2 | square overrun: hiss chorus | -18 |
| 71 | 54.867 | 1646.0 | coil | S33+0.2 | cobra coiled on the sign: hiss + wood creak | -16 |
| 72 | 56.040 | 1681.2 | bed_kidroom (bed) | S34 | kid room: room tone (shots 34-35) | -28 |
| 73 | 56.100 | 1683.0 | swish | S34 | transition swish into shot 34 | -20 |
| 74 | 56.631 | 1698.9 | dollar | W 'dollar' | dollar note crinkle | -16 |
| 75 | 58.083 | 1742.5 | jar | S35 | jar lid pops | -13 |
| 76 | 58.233 | 1747.0 | bugs | S35+0.2->S36 | bugs skitter all over the room | -15 |
| 77 | 59.940 | 1798.2 | bed_morning (bed) | S36 | morning: birdsong, breeze (shots 36-38) | -24 |
| 78 | 60.000 | 1800.0 | swish | S36 | transition swish into shot 36 | -20 |
| 79 | 60.525 | 1815.8 | gate_hiss | W 'cobra' | gate-post cobra hiss on 'cobra' | -17 |
| 80 | 63.358 | 1900.7 | baby_hiss | W 'breeding' | baby cobra hiss in the yard | -17 |
| 81 | 65.197 | 1955.9 | hammer | W 'nailed' | hammer tap | -12 |
| 82 | 65.557 | 1966.7 | hammer | W 'a new' | hammer tap | -12 |
| 83 | 65.967 | 1979.0 | FINAL_HAMMER | WF 'sign.' | FINAL hammer blow (picture kick + flash), rings to the hard stop | -6 |

# CLEVER HANS - soundtrack cue sheet

Rebuild everything with `python audio_hans/build.py` (deterministic, seeded). All music and SFX are original, synthesized in numpy/scipy (`instruments.py`, `sfx_gen.py`, `foley.py`), placed by `music.py` / `sfx.py`, mixed by `mix.py`. Every time below is derived from `public/hans_words.json + public/hans_taps.json (TAP = hoof-tap frame)` (W = word start, WF = word picture frame, S = shot start = 2 frames before its story.ts anchor word) - drop in a new voice + words.json with the same 213 words and rebuild.

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz stereo 24-bit, 2,884,800 samples = 60.100 s (1803 frames @ 30 fps) |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (pre bus compressor / limiter) |

## Loudness
- Own BS.1770-4 meter: integrated **-14.0 LUFS**, true peak **-1.8 dBTP**, LRA **1.6 LU**, max momentary -10.4, max short-term -13.2; limiter max GR 4.5 dB
- Stems (at mix gain): voice -11.9, music -24.5, sfx -22.6 LUFS. Voice share of total energy 89 %; mix energy in 150 Hz-4 kHz 79 %.
- No silence: quietest 100 ms window -40.4 dBFS (at 36.70 s); last 10 ms -27.9 dBFS (hard stop, 1 ms de-click only)
- SFX: 151 placed events = 2.51 / s (onset detector on the SFX stem: 122)

ffmpeg ebur128:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.0 LUFS
  Loudness range:
    LRA:         1.6 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.0 LUFS
    LRA high:  -13.4 LUFS
  True peak:
    Peak:       -1.8 dBFS
[out#0/null @ 0000018cf5c7fec0] video:0KiB audio:11269KiB subtitle:0KiB other streams:0KiB global headers:0KiB muxing overhead: unknown
size=N/A time=00:01:00.10 bitrate=N/A speed= 384x elapsed=0:00:00.15
```

## Per section (LUFS at mix gain; bands = share of mix energy in dB: <150 | 150-600 | 600-2.5k | 2.5-6k | >6k Hz)
| section (shots) | time s | voice | music | sfx | mix | bands |
|---|---|---|---|---|---|---|
| A bright show (1-17) | 0.00-22.07 | -11.9 | -23.6 | -23.4 | -14.2 | -8 / -3 / -6 / -15 / -19 |
| B suspicious (18-19) | 22.07-26.70 | -10.9 | -27.1 | -35.3 | -13.3 | -10 / -2 / -6 / -14 / -18 |
| C evening test (20-27) | 26.70-34.97 | -12.4 | -29.5 | -18.6 | -14.3 | -7 / -3 / -6 / -13 / -18 |
| stop + reveal (28-31) | 34.97-43.53 | -12.2 | -28.9 | -20.1 | -14.0 | -7 / -3 / -7 / -14 / -19 |
| E kid cutaway (32) | 43.53-46.47 | -11.7 | -30.4 | -29.7 | -13.9 | -8 / -2 / -8 / -18 / -21 |
| F results (33-34) | 46.47-51.33 | -11.6 | -27.7 | -31.5 | -13.5 | -7 / -2 / -9 / -15 / -20 |
| G groove back (35-36) | 51.33-55.40 | -11.6 | -21.5 | -32.5 | -13.8 | -9 / -3 / -6 / -16 / -19 |
| H tour ending (37-38) | 55.40-60.10 | -11.4 | -21.4 | -23.8 | -13.6 | -8 / -3 / -5 / -17 / -24 |

## Shot starts (frame = round(30 * word start) - 2)
| shot | word | frame | time s | set | in |
|---|---|---|---|---|---|
| 1 | 0 'He' | 0 | 0.00 | day | cut |
| 2 | 4 'to' | 23 | 0.77 | day | cut |
| 3 | 7 'and' | 45 | 1.50 | day | cut |
| 4 | 16 'You' | 112 | 3.73 | day | dissolve |
| 5 | 22 'Ask' | 181 | 6.03 | day | cut |
| 6 | 30 'and' | 269 | 8.97 | day | cut |
| 7 | 35 'five' | 298 | 9.93 | day | cut |
| 8 | 37 'Fractions.' | 322 | 10.73 | day | cut |
| 9 | 38 'Dates.' | 341 | 11.37 | day | cut |
| 10 | 39 'Spelling.' | 347 | 11.57 | day | cut |
| 11 | 40 'The' | 363 | 12.10 | day | cut |
| 12 | 44 'So' | 409 | 13.63 | day | dissolve |
| 13 | 49 'A' | 469 | 15.63 | day | cut |
| 14 | 51 'a' | 480 | 16.00 | day | cut |
| 15 | 54 'even' | 505 | 16.83 | day | cut |
| 16 | 58 'They' | 546 | 18.20 | day | cut |
| 17 | 66 'and' | 624 | 20.80 | day | cut |
| 18 | 71 'But' | 662 | 22.07 | golden | dissolve |
| 19 | 78 '"My' | 718 | 23.93 | golden | cut |
| 20 | 88 'So' | 801 | 26.70 | night | dissolve |
| 21 | 94 'He' | 853 | 28.43 | night | cut |
| 22 | 101 'without' | 892 | 29.73 | night | cut |
| 23 | 105 'Hans' | 923 | 30.77 | night | cut |
| 24 | 108 'Ten...' | 958 | 31.93 | night | cut |
| 25 | 109 'twenty...' | 975 | 32.50 | night | cut |
| 26 | 110 'thirty...' | 993 | 33.10 | night | cut |
| 27 | 111 'and' | 1012 | 33.73 | night | cut |
| 28 | 116 'You' | 1049 | 34.97 | night | dissolve |
| 29 | 123 'He' | 1105 | 36.83 | night | cut |
| 30 | 127 'Every' | 1143 | 38.10 | night | cut |
| 31 | 140 'relaxed,' | 1230 | 41.00 | night | cut |
| 32 | 148 'It's' | 1306 | 43.53 | kidroom | dissolve |
| 33 | 162 'When' | 1394 | 46.47 | golden | dissolve |
| 34 | 174 'When' | 1489 | 49.63 | golden | cut |
| 35 | 179 'Scientists' | 1540 | 51.33 | golden | dissolve |
| 36 | 187 'It's' | 1606 | 53.53 | golden | cut |
| 37 | 194 'And' | 1662 | 55.40 | morning | dissolve |
| 38 | 204 'and' | 1731 | 57.70 | morning | cut |

## Music map (original 1900s carnival / music-hall score: oompah polka 132-138 bpm)
Music sits -6.0 LU vs the voice, dips -7 dB while the voice sounds (keyed from the voice envelope), section rides (dB from shot): S1 +0.0, S7 +0.0, S18 -1.0, S20 -2.0, S24 -0.5, S29 -1.0, S32 -1.0, S33 -0.5, S35 +1.0, S37 +1.5.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | A bright show: F polka 132 bpm, oompah tuba + pah brass, clar/piccolo/calliope tune |
| 9.72 | 292 | stop-time under the five hoof taps |
| 10.37 | 311 | STING "five times" (after the 5th tap) |
| 12.10 | 363 | piccolo trill-up + calliope for 'The crowds go wild' |
| 21.63 | 649 | STING "no trick" (C7 stab, report) |
| 22.07 | 662 | B suspicious: D minor tiptoe 104 bpm, staccato tuba, pizz, sly low clarinet |
| 26.23 | 787 | tuba ho-ho-ho for 'the owner laughs' |
| 26.70 | 801 | C evening TEST: low drone, timpani, woodblock tick-tock 92 bpm |
| 31.47 | 944 | tick locks onto every hoof tap (47 taps) and speeds up with them |
| 35.03 | 1051 | HARD STOP after 'keeps going.' (choked hit) |
| 36.83 | 1105 | D reveal: curious pizz + glock question motif + clarinet, 100 bpm |
| 43.07 | 1292 | dead stop + glock 'plink' on 'Hans stopped.' |
| 43.53 | 1306 | E cutaway: music-box waltz + slide whistles (hot / cold) |
| 46.47 | 1394 | F results: curious reprise, building to the sting |
| 50.90 | 1527 | STING "just six." (wry Db chord) |
| 51.33 | 1540 | G groove back: Bb polka + calliope for 'Clever Hans effect' |
| 53.10 | 1593 | BUTTON hit on "effect." |
| 55.40 | 1662 | H tour ending: F polka 138 bpm full tutti + calliope, runs to the last sample |
| 59.53 | 1786 | final tutti on the last "wrong." ringing into the hard stop |

## SFX events + beds
Level = LU vs the voice stem (events: max momentary; beds: integrated). Anchor = how the time is derived.

| # | time s | frame | cue | anchor | what | level LU |
|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | bed_day (bed) | S1 | courtyard by day: breeze, pigeons, sparrows, crowd murmur, distant street + far hooves (shots 1-17) | -24 |
| 2 | 0.300 | 9.0 | CLOP | TAP 9 | hoof clop on tap frame 9 | -9 |
| 3 | 0.600 | 18.0 | CLOP | TAP 18 | hoof clop on tap frame 18 | -9 |
| 4 | 0.887 | 26.6 | dust | S2+0.12 | dust puff off the cobbles under the stamping hoof | -20 |
| 5 | 0.900 | 27.0 | CLOP | TAP 27 | hoof clop on tap frame 27 | -9 |
| 6 | 1.200 | 36.0 | CLOP | TAP 36 | hoof clop on tap frame 36 | -9 |
| 7 | 1.550 | 46.5 | applause | S3 | crowd applauds, small cheers | -16 |
| 8 | 2.400 | 72.0 | snort | S3+0.9 | Hans snorts smugly | -15 |
| 9 | 3.733 | 112.0 | swish | S4 | dissolve swish into shot 4 | -21 |
| 10 | 3.833 | 115.0 | murmur | S4 | packed crowd murmur swells under the wide | -22 |
| 11 | 6.133 | 184.0 | card | S5 | owner holds up the '3 + 2 = ?' card (paper rustle) | -18 |
| 12 | 9.800 | 294.0 | CLOP | TAP 294 | hoof clop on tap frame 294 | -12 |
| 13 | 9.900 | 297.0 | CLOP | TAP 297 | hoof clop on tap frame 297 | -12 |
| 14 | 9.933 | 298.0 | swish | S7 | cut swish into shot 7 | -25 |
| 15 | 10.033 | 301.0 | CLOP | TAP 301 | hoof clop on tap frame 301 | -9 |
| 16 | 10.167 | 305.0 | CLOP | TAP 305 | hoof clop on tap frame 305 | -12 |
| 17 | 10.267 | 308.0 | CLOP | TAP 308 | hoof clop on tap frame 308 | -12 |
| 18 | 10.417 | 312.5 | GASP | last tap of five +0.15 | crowd GASPS after the fifth tap | -13 |
| 19 | 10.783 | 323.5 | chalk | S8 | chalk squeak: fractions on the board | -17 |
| 20 | 10.967 | 329.0 | CLOP | TAP 329 | hoof clop on tap frame 329 | -9 |
| 21 | 11.133 | 334.0 | CLOP | TAP 334 | hoof clop on tap frame 334 | -9 |
| 22 | 11.333 | 340.0 | CLOP | TAP 340 | hoof clop on tap frame 340 | -9 |
| 23 | 11.387 | 341.6 | paper | S9 | calendar page flipped | -17 |
| 24 | 11.533 | 346.0 | CLOP | TAP 346 | hoof clop on tap frame 346 | -9 |
| 25 | 11.597 | 347.9 | board | S10 | letter board clack | -18 |
| 26 | 11.667 | 350.0 | CLOP | TAP 350 | hoof clop on tap frame 350 | -12 |
| 27 | 11.767 | 353.0 | CLOP | TAP 353 | hoof clop on tap frame 353 | -12 |
| 28 | 11.833 | 355.0 | CLOP | TAP 355 | hoof clop on tap frame 355 | -12 |
| 29 | 11.933 | 358.0 | CLOP | TAP 358 | hoof clop on tap frame 358 | -12 |
| 30 | 12.100 | 363.0 | CLOP | TAP 363 | hoof clop on tap frame 363 | -9 |
| 31 | 12.100 | 363.0 | swish | S11 | cut swish into shot 11 | -25 |
| 32 | 12.120 | 363.6 | CHEER | S11 | the crowds go wild: cheers + applause | -12 |
| 33 | 12.450 | 373.5 | hats | S11+0.35 | hats fly (cloth flaps) | -19 |
| 34 | 12.700 | 381.0 | neigh | S11+0.6 | Hans whinnies with the crowd | -17 |
| 35 | 13.633 | 409.0 | swish | S12 | dissolve swish into shot 12 | -21 |
| 36 | 13.783 | 413.5 | steps | S12 | thirteen experts file in (boots on cobbles) | -20 |
| 37 | 15.633 | 469.0 | swish | S13 | cut swish into shot 13 | -25 |
| 38 | 15.713 | 471.4 | BOOP | S13 | stethoscope boop + lub-dub | -14 |
| 39 | 16.100 | 483.0 | binoculars | S14 | binocular squeak | -18 |
| 40 | 16.833 | 505.0 | swish | S15 | cut swish into shot 15 | -25 |
| 41 | 17.657 | 529.7 | WHIP | W 'trainer.' | circus trainer's whip CRACK (Hans doesn't flinch) | -9 |
| 42 | 18.572 | 557.2 | poke | W 'poke' | poke | -18 |
| 43 | 19.156 | 574.7 | prod | W 'prod' | prod | -18 |
| 44 | 19.739 | 592.2 | ruler | W 'watch' | measuring tape / ruler ticks | -20 |
| 45 | 20.323 | 609.7 | snort | W 'weeks' | Hans snorts, annoyed | -14 |
| 46 | 20.800 | 624.0 | swish | S17 | cut swish into shot 17 | -25 |
| 47 | 20.900 | 627.0 | paper | S17 | report 'NO TRICK FOUND' rustles | -16 |
| 48 | 21.917 | 657.5 | bed_golden (bed) | S18 | courtyard golden hour: breeze, pigeons, distant street, first crickets (shots 18-19) | -25 |
| 49 | 22.067 | 662.0 | swish | S18 | dissolve swish into shot 18 | -21 |
| 50 | 23.337 | 700.1 | notebook | W 'buying' | scientist's notebook page | -19 |
| 51 | 26.550 | 796.5 | bed_night (bed) | S20 | courtyard evening: crickets, gas-lamp hiss, low breeze, hushed crowd (shots 20-31) | -23 |
| 52 | 26.700 | 801.0 | swish | S20 | dissolve swish into shot 20 | -21 |
| 53 | 26.750 | 802.5 | gas | S20 | gas-lamp hiss swells in | -24 |
| 54 | 26.750 | 802.5 | lamp | S20 | gas lamp lit: ignition puff | -17 |
| 55 | 26.900 | 807.0 | ticktock | S20 -> first test tap | courtyard clock tick-tock until the tapping starts | -22 |
| 56 | 27.500 | 825.0 | HAT | S20+0.8 | top hat of number cards thumps onto the table | -13 |
| 57 | 28.433 | 853.0 | swish | S21 | cut swish into shot 21 | -25 |
| 58 | 28.914 | 867.4 | CARD | W 'number' | card drawn from the hat | -14 |
| 59 | 29.933 | 898.0 | chest | S22+0.2 | card pressed to his chest (cloth pat) | -19 |
| 60 | 30.767 | 923.0 | swish | S23 | cut swish into shot 23 | -25 |
| 61 | 31.467 | 944.0 | CLOP | TAP 944 | hoof clop on tap frame 944 (night) | -12 |
| 62 | 31.533 | 946.0 | CLOP | TAP 946 | hoof clop on tap frame 946 (night) | -14 |
| 63 | 31.567 | 947.0 | CLOP | TAP 947 | hoof clop on tap frame 947 (night) | -14 |
| 64 | 31.633 | 949.0 | CLOP | TAP 949 | hoof clop on tap frame 949 (night) | -12 |
| 65 | 31.700 | 951.0 | CLOP | TAP 951 | hoof clop on tap frame 951 (night) | -12 |
| 66 | 31.767 | 953.0 | CLOP | TAP 953 | hoof clop on tap frame 953 (night) | -14 |
| 67 | 31.800 | 954.0 | CLOP | TAP 954 | hoof clop on tap frame 954 (night) | -14 |
| 68 | 31.867 | 956.0 | CLOP | TAP 956 | hoof clop on tap frame 956 (night) | -12 |
| 69 | 31.933 | 958.0 | CLOP | TAP 958 | hoof clop on tap frame 958 (night) | -12 |
| 70 | 31.983 | 959.5 | murmur | S24 | lamplit crowd leans in (hushed murmur) | -23 |
| 71 | 32.000 | 960.0 | CLOP | TAP 960 | hoof clop on tap frame 960 (night) | -14 |
| 72 | 32.033 | 961.0 | CLOP | TAP 961 | hoof clop on tap frame 961 (night) | -14 |
| 73 | 32.100 | 963.0 | CLOP | TAP 963 | hoof clop on tap frame 963 (night) | -12 |
| 74 | 32.167 | 965.0 | CLOP | TAP 965 | hoof clop on tap frame 965 (night) | -12 |
| 75 | 32.233 | 967.0 | CLOP | TAP 967 | hoof clop on tap frame 967 (night) | -14 |
| 76 | 32.267 | 968.0 | CLOP | TAP 968 | hoof clop on tap frame 968 (night) | -14 |
| 77 | 32.333 | 970.0 | CLOP | TAP 970 | hoof clop on tap frame 970 (night) | -12 |
| 78 | 32.400 | 972.0 | CLOP | TAP 972 | hoof clop on tap frame 972 (night) | -12 |
| 79 | 32.467 | 974.0 | CLOP | TAP 974 | hoof clop on tap frame 974 (night) | -14 |
| 80 | 32.500 | 975.0 | CLOP | TAP 975 | hoof clop on tap frame 975 (night) | -14 |
| 81 | 32.567 | 977.0 | CLOP | TAP 977 | hoof clop on tap frame 977 (night) | -12 |
| 82 | 32.633 | 979.0 | CLOP | TAP 979 | hoof clop on tap frame 979 (night) | -12 |
| 83 | 32.700 | 981.0 | CLOP | TAP 981 | hoof clop on tap frame 981 (night) | -12 |
| 84 | 32.767 | 983.0 | CLOP | TAP 983 | hoof clop on tap frame 983 (night) | -14 |
| 85 | 32.800 | 984.0 | CLOP | TAP 984 | hoof clop on tap frame 984 (night) | -14 |
| 86 | 32.867 | 986.0 | CLOP | TAP 986 | hoof clop on tap frame 986 (night) | -12 |
| 87 | 32.933 | 988.0 | CLOP | TAP 988 | hoof clop on tap frame 988 (night) | -12 |
| 88 | 33.000 | 990.0 | CLOP | TAP 990 | hoof clop on tap frame 990 (night) | -12 |
| 89 | 33.067 | 992.0 | CLOP | TAP 992 | hoof clop on tap frame 992 (night) | -12 |
| 90 | 33.100 | 993.0 | swish | S26 | cut swish into shot 26 | -25 |
| 91 | 33.133 | 994.0 | CLOP | TAP 994 | hoof clop on tap frame 994 (night) | -14 |
| 92 | 33.138 | 994.2 | sparks | TAP (shot 26) | sparks off the horseshoe | -22 |
| 93 | 33.167 | 995.0 | CLOP | TAP 995 | hoof clop on tap frame 995 (night) | -14 |
| 94 | 33.233 | 997.0 | CLOP | TAP 997 | hoof clop on tap frame 997 (night) | -12 |
| 95 | 33.300 | 999.0 | CLOP | TAP 999 | hoof clop on tap frame 999 (night) | -12 |
| 96 | 33.305 | 999.1 | sparks | TAP (shot 26) | sparks off the horseshoe | -22 |
| 97 | 33.400 | 1002.0 | CLOP | TAP 1002 | hoof clop on tap frame 1002 (night) | -12 |
| 98 | 33.533 | 1006.0 | CLOP | TAP 1006 | hoof clop on tap frame 1006 (night) | -12 |
| 99 | 33.633 | 1009.0 | CLOP | TAP 1009 | hoof clop on tap frame 1009 (night) | -12 |
| 100 | 33.638 | 1009.2 | sparks | TAP (shot 26) | sparks off the horseshoe | -22 |
| 101 | 33.733 | 1012.0 | CLOP | TAP 1012 | hoof clop on tap frame 1012 (night) | -12 |
| 102 | 33.733 | 1012.0 | swish | S27 | cut swish into shot 27 | -25 |
| 103 | 33.867 | 1016.0 | CLOP | TAP 1016 | hoof clop on tap frame 1016 (night) | -12 |
| 104 | 33.933 | 1018.0 | baffled | S27 | crowd baffled murmur | -22 |
| 105 | 33.967 | 1019.0 | CLOP | TAP 1019 | hoof clop on tap frame 1019 (night) | -12 |
| 106 | 34.067 | 1022.0 | CLOP | TAP 1022 | hoof clop on tap frame 1022 (night) | -12 |
| 107 | 34.167 | 1025.0 | CLOP | TAP 1025 | hoof clop on tap frame 1025 (night) | -12 |
| 108 | 34.300 | 1029.0 | CLOP | TAP 1029 | hoof clop on tap frame 1029 (night) | -12 |
| 109 | 34.400 | 1032.0 | CLOP | TAP 1032 | hoof clop on tap frame 1032 (night) | -12 |
| 110 | 34.500 | 1035.0 | CLOP | TAP 1035 | hoof clop on tap frame 1035 (night) | -12 |
| 111 | 34.633 | 1039.0 | CLOP | TAP 1039 | hoof clop on tap frame 1039 (night) | -12 |
| 112 | 34.733 | 1042.0 | CLOP | TAP 1042 | hoof clop on tap frame 1042 (night) | -12 |
| 113 | 34.833 | 1045.0 | CLOP | TAP 1045 | hoof clop on tap frame 1045 (night) | -12 |
| 114 | 34.967 | 1049.0 | CLOP | TAP 1049 | hoof clop on tap frame 1049 (night) | -9 |
| 115 | 34.967 | 1049.0 | swish | S28 | dissolve swish into shot 28 | -21 |
| 116 | 36.833 | 1105.0 | swish | S29 | cut swish into shot 29 | -25 |
| 117 | 37.133 | 1114.0 | chalk | S29+0.3 | chalk arrows drawn at the eyebrows | -18 |
| 118 | 38.167 | 1145.0 | CLOP | TAP 1145 | hoof clop on tap frame 1145 (night) | -9 |
| 119 | 38.500 | 1155.0 | CLOP | TAP 1155 | hoof clop on tap frame 1155 (night) | -9 |
| 120 | 38.833 | 1165.0 | CLOP | TAP 1165 | hoof clop on tap frame 1165 (night) | -9 |
| 121 | 39.167 | 1175.0 | CLOP | TAP 1175 | hoof clop on tap frame 1175 (night) | -9 |
| 122 | 39.500 | 1185.0 | CLOP | TAP 1185 | hoof clop on tap frame 1185 (night) | -9 |
| 123 | 39.833 | 1195.0 | CLOP | TAP 1195 | hoof clop on tap frame 1195 (night) | -9 |
| 124 | 40.167 | 1205.0 | CLOP | TAP 1205 | hoof clop on tap frame 1205 (night) | -9 |
| 125 | 40.500 | 1215.0 | CLOP | TAP 1215 | hoof clop on tap frame 1215 (night) | -9 |
| 126 | 40.833 | 1225.0 | CLOP | TAP 1225 | hoof clop on tap frame 1225 (night) | -9 |
| 127 | 41.073 | 1232.2 | exhale | W 'relaxed' | the owner exhales | -17 |
| 128 | 41.133 | 1234.0 | CLOP | TAP 1234 | hoof clop on tap frame 1234 (night) | -9 |
| 129 | 41.467 | 1244.0 | CLOP | TAP 1244 | hoof clop on tap frame 1244 (night) | -9 |
| 130 | 41.800 | 1254.0 | CLOP | TAP 1254 | hoof clop on tap frame 1254 (night) | -9 |
| 131 | 42.133 | 1264.0 | CLOP | TAP 1264 | hoof clop on tap frame 1264 (night) | -9 |
| 132 | 42.467 | 1274.0 | CLOP | TAP 1274 | hoof clop on tap frame 1274 (night) | -9 |
| 133 | 42.800 | 1284.0 | CLOP | TAP 1284 | hoof clop on tap frame 1284 (night) | -9 |
| 134 | 43.383 | 1301.5 | bed_kidroom (bed) | S32 | kid room: room tone + soft clock (shots 32-32) | -28 |
| 135 | 43.533 | 1306.0 | swish | S32 | dissolve swish into shot 32 | -21 |
| 136 | 44.033 | 1321.0 | giggle | S32+0.5 | blindfolded kid giggles | -15 |
| 137 | 45.029 | 1350.9 | giggle | W 'cold'+0.3 | kid giggles again | -16 |
| 138 | 46.024 | 1380.7 | bump | W 'playing' | kid bumps into a chair | -18 |
| 139 | 46.317 | 1389.5 | bed_golden (bed) | S33 | courtyard golden hour: breeze, pigeons, distant street, first crickets (shots 33-36) | -25 |
| 140 | 46.467 | 1394.0 | swish | S33 | dissolve swish into shot 33 | -21 |
| 141 | 46.667 | 1400.0 | chalk | S33+0.2 | chalking the results 'KNEW 89%' | -17 |
| 142 | 48.859 | 1465.8 | chalk | W 'percent' | chalk underline | -18 |
| 143 | 49.633 | 1489.0 | swish | S34 | cut swish into shot 34 | -25 |
| 144 | 49.833 | 1495.0 | chalk | S34+0.2 | '6%' circled hard | -16 |
| 145 | 51.333 | 1540.0 | swish | S35 | dissolve swish into shot 35 | -21 |
| 146 | 53.533 | 1606.0 | swish | S36 | cut swish into shot 36 | -25 |
| 147 | 53.883 | 1616.5 | snort | S36+0.35 | Hans snorts in his blinkers | -15 |
| 148 | 54.433 | 1633.0 | screen | S36+0.9 | the asker slides behind a screen | -19 |
| 149 | 55.250 | 1657.5 | bed_morning (bed) | S37 | courtyard morning: birdsong, pigeons, street (shots 37-38) | -24 |
| 150 | 55.400 | 1662.0 | swish | S37 | dissolve swish into shot 37 | -21 |
| 151 | 55.650 | 1669.5 | neigh | S37+0.25 | Hans whinnies as he's loaded onto the wagon | -16 |
| 152 | 56.100 | 1683.0 | wheels | S37+0.7 | WORLD TOUR wagon wheels roll on the cobbles | -19 |
| 153 | 57.700 | 1731.0 | swish | S38 | cut swish into shot 38 | -25 |
| 154 | 57.750 | 1732.5 | CHEER | S38 -> end | a new crowd cheers + applauds to the end | -15 |
| 155 | 58.867 | 1766.0 | CLOP | TAP 1766 | hoof clop on tap frame 1766 | -8 |
| 156 | 59.233 | 1777.0 | CLOP | TAP 1777 | hoof clop on tap frame 1777 | -8 |
| 157 | 59.600 | 1788.0 | CLOP | TAP 1788 | hoof clop on tap frame 1788 | -8 |

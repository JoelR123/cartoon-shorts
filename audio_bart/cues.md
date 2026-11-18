# BLACK BART - soundtrack cue sheet

Rebuild everything with `python audio_bart/build.py` (deterministic, seeded). All music and SFX are original, synthesized in numpy/scipy (`instruments.py`, `sfx_gen.py`, `foley.py`), placed by `music.py` / `sfx.py`, mixed by `mix.py`. Every time below is derived from `public/bart_words.json + src/videos/bart/story.ts + props.ts math` (W = word start, WF = word picture frame, S = shot start = 2 frames before its story.ts anchor word) - drop in a new voice + words.json of the same script and rebuild. SFX anchors `B:name` = props.ts BEATS (picture action frames).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz stereo 24-bit, 2,393,600 samples = 49.867 s (1496 frames @ 30 fps) |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (pre bus compressor / limiter) |

## Loudness
- Own BS.1770-4 meter: integrated **-14.0 LUFS**, true peak **-1.5 dBTP**, LRA **1.8 LU**, max momentary -9.8, max short-term -12.6; limiter max GR 6.0 dB
- Stems (at mix gain): voice -13.8, music -24.5, sfx -20.3 LUFS. Voice share of total energy 79 %; mix energy in 150 Hz-4 kHz 81 %.
- No silence: quietest 100 ms window -34.8 dBFS (at 0.00 s); last 10 ms -31.3 dBFS (hard stop, 1 ms de-click only)
- SFX: 213 placed events = 4.27 / s; onset detector: SFX stem 2.43 / s, full mix 1.62 / s; mix energy above 6 kHz -11.3 dB (master high shelf +2.5 dB @ 5500 Hz)
- Shots from story.ts: 15 (resolved against this take: True)

ffmpeg ebur128:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.0 LUFS
  Loudness range:
    LRA:         1.8 LU
    Threshold: -34.0 LUFS
    LRA low:   -14.8 LUFS
    LRA high:  -13.1 LUFS
  True peak:
    Peak:       -1.4 dBFS
[out#0/null @ 000002237771e480] video:0KiB audio:9350KiB subtitle:0KiB other streams:0KiB global headers:0KiB muxing overhead: unknown
size=N/A time=00:00:49.86 bitrate=N/A speed= 548x elapsed=0:00:00.09
```

## Per section (LUFS at mix gain; bands = share of mix energy in dB: <150 | 150-600 | 600-2.5k | 2.5-6k | >6k Hz)
| section (shots) | time s | voice | music | sfx | mix | bands |
|---|---|---|---|---|---|---|
| 1 hook + robbery | 0.00-14.33 | -13.5 | -26.9 | -21.2 | -13.7 | -11 / -2 / -7 / -13 / -10 |
| 2 poem | 14.33-18.40 | -14.1 | -24.3 | -24.6 | -14.7 | -13 / -2 / -5 / -15 / -14 |
| 3 city fury | 18.40-22.23 | -13.4 | -21.1 | -19.6 | -13.4 | -12 / -2 / -9 / -15 / -11 |
| 4 1883 + shot | 22.23-26.13 | -13.4 | -38.0 | -14.2 | -14.2 | -7 / -3 / -8 / -11 / -14 |
| 5 chase | 26.13-28.83 | -14.4 | -22.3 | -18.6 | -14.2 | -8 / -3 / -6 / -12 / -12 |
| 6 laundry clue | 28.83-32.60 | -16.0 | -29.0 | -22.6 | -15.2 | -7 / -3 / -10 / -13 / -10 |
| 7 detective montage | 32.60-36.76 | -13.3 | -27.6 | -20.0 | -13.7 | -12 / -2 / -7 / -12 / -11 |
| 8 clerk | 36.76-39.16 | -13.9 | -25.1 | -23.3 | -14.4 | -14 / -3 / -5 / -14 / -11 |
| 9 gentleman + caught | 39.16-46.86 | -13.7 | -21.0 | -22.0 | -13.9 | -11 / -2 / -6 / -16 / -14 |
| 10 wry end | 46.86-49.87 | -13.2 | -26.9 | -20.3 | -13.5 | -14 / -2 / -6 / -13 / -12 |

## Shot starts (frame = round(30 * word start) - 2)
| shot | word | frame | time s | set | in |
|---|---|---|---|---|---|
| 1 | 0 'For' | 0 | 0.00 | road | cut |
| 2 | 10 'and' | 122 | 4.07 | road | cut |
| 3 | 16 'He'd' | 186 | 6.20 | road | cut |
| 4 | 34 'and' | 296 | 9.87 | road | cut |
| 5 | 43 'And' | 380 | 12.67 | road | cut |
| 6 | 51 'leave' | 450 | 15.00 | road | cut |
| 7 | 60 'Wells' | 552 | 18.40 | city | cut |
| 8 | 72 'Then' | 667 | 22.23 | road | dissolve |
| 9 | 79 'A' | 753 | 25.10 | road | cut |
| 10 | 92 'On' | 865 | 28.83 | laundry | cut |
| 11 | 101 'So' | 978 | 32.60 | city | cut |
| 12 | 115 'Until' | 1103 | 36.77 | laundry | cut |
| 13 | 123 'Charles' | 1175 | 39.17 | city | dissolve |
| 14 | 136 'The' | 1299 | 43.30 | city | cut |
| 15 | 148 'And' | 1406 | 46.87 | road | cut |

## Music map (original score: sly caper groove -> cheeky poems -> angry brass stab -> tremolo tension -> silence + gunshot -> chase -> curious laundry -> detective groove + ticks -> reveal sting -> comic triumph -> wry final sting)
Music sits -2.5 LU vs the voice, dips -9 dB while the voice sounds (keyed from the voice envelope), section rides (dB from word): 'For eight years' +1.5, 'Then Bart would leave' +0.5, 'Wells Fargo was' +1.0, 'Then in 1883' +0.0, 'Bart ran' +1.5, 'dropped his' -1.0, 'On the corner' +0.0, 'So a detective' +1.0, 'Charles Bolton.' +0.5, 'caught by' +1.0, 'And that shotgun' -0.5.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | 1 hook: sly creeping upright bass (A minor, 100 bpm), then banjo plucks, brush shuffle, whistle; tremolo bed builds the tension |
| 4.13 | 124 | build: shuffle snare + kick join the walking bass and banjo |
| 5.30 | 159 | wry plunk on 'a single shot': rim tap + low pluck |
| 6.27 | 188 | sly whistle motif enters (Bart steps out of the bushes) |
| 14.40 | 432 | 2 'Bart would leave a poem': CHEEKY bouncy oom-pah (A major, 116 bpm), whistle + celesta twinkles |
| 16.67 | 500 | plink on 'Black Bart' (signature card pops) |
| 18.47 | 554 | 3 'Wells Fargo was losing its mind': ANGRY BRASS STAB (Bb minor cluster), tuba + timpani + cymbal |
| 19.83 | 595 | second, bigger angry stab on 'mind' (fall-off) + boom |
| 20.43 | 613 | simmering low pulse under 'Nobody had ever seen his face' (pedal bass, muted brass murmur, slow brush) |
| 22.30 | 669 | 4 'Then, in 1883': TENSION: tremolo strings (low A + E, high b9 cluster), slow heartbeat, timpani roll into the robbery |
| 24.75 | 742 | 5 SILENCE HIT: all music cut dead (tails muted) before 'A shot rang out'; the rifle + ricochet carry the beat |
| 25.79 | 774 | pickup: snare roll + low pluck accelerate into the chase |
| 26.20 | 786 | 6 'Bart ran': FRANTIC CHASE (164 bpm gallop: galloping snare, driving bass, banjo chug, fast whistle riff, brass jabs) |
| 28.13 | 844 | chase stalls on 'and dropped his handkerchief': falling music-box tinkle + sad wah |
| 28.90 | 867 | 7 'On the corner was a tiny laundry mark': curious: pizz bass, celesta + banjo tip-toe, snaps |
| 31.07 | 932 | accent on 'F.O.X.7': celesta ping + low pluck |
| 32.67 | 980 | 8 'So a detective went to every laundry': DRIVING INVESTIGATIVE GROOVE (128 bpm, driving bass, banjo chug, backbeat, hats); the counter ticks are SFX |
| 36.83 | 1105 | 'until one clerk': groove tightens: whistle riff + rising bass |
| 37.87 | 1136 | 'Oh, that's Mister Bolton's': snare roll + rising strings riser into the reveal |
| 39.23 | 1177 | 9 'Charles' REVEAL STING: brass hit + timpani + cymbal + boom; 'Bolton' second hit |
| 40.27 | 1208 | 'A quiet, well-dressed gentleman': DAPPER oom-pah (A major, 112 bpm) + jaunty whistle |
| 43.37 | 1301 | 'The most wanted bandit in California...': suspense build (chromatic pizz bass, snare roll, brass crescendo) to the hit |
| 45.53 | 1366 | 10 'was caught by his own laundry': COMIC TRIUMPHANT HIT: major brass fanfare + cymbal + timpani + glockenspiel run + oom-pah march |
| 46.93 | 1408 | 11 'And that shotgun...': WRY: sly groove returns (slow pizz bass, snaps, low whistle) |
| 47.80 | 1434 | 'Bart swore': groove thins to bass + a creeping banjo |
| 48.80 | 1464 | 'never even loaded': groove stops, one low banjo plunk |
| 49.30 | 1479 | 12 FINAL WRY STING on 'loaded': low pizz + banjo chord + rim/kick 'ba-dum' + cymbal + falling muted-trumpet wah, held to the last sample |

## SFX events + beds
Level = LU vs the voice stem (events: max momentary; beds: integrated). Anchor = how the time is derived.

| # | time s | frame | cue | anchor | what | level LU |
|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | bed_road (bed) | S1 | wind in dry grass + gusts, birds, cicadas, crickets at golden hour, a distant hawk (shots 1-6) | -26 |
| 2 | 0.067 | 2.0 | coach_wheels | B:coachIn | Concord coach rolling: wheel rumble, iron-tyre rattle, wood knocks, axle creaks, 4-horse trot (coachIn -> coachStop) | -19 |
| 3 | 0.167 | 5.0 | harness | B:coachIn+ | harness jingle (trace chains, buckles) | -27 |
| 4 | 0.317 | 9.5 | thoroughbrace | B:coachIn+ | leather thoroughbrace squeak as the body sways | -27 |
| 5 | 0.637 | 19.1 | harness | B:coachIn+ | harness jingle (trace chains, buckles) | -27 |
| 6 | 0.937 | 28.1 | thoroughbrace | B:coachIn+ | leather thoroughbrace squeak as the body sways | -27 |
| 7 | 1.167 | 35.0 | harness | B:coachIn+ | harness jingle (trace chains, buckles) | -27 |
| 8 | 1.637 | 49.1 | harness | B:coachIn+ | harness jingle (trace chains, buckles) | -27 |
| 9 | 1.637 | 49.1 | thoroughbrace | B:coachIn+ | leather thoroughbrace squeak as the body sways | -27 |
| 10 | 2.167 | 65.0 | harness | B:coachIn+ | harness jingle (trace chains, buckles) | -27 |
| 11 | 2.417 | 72.5 | thoroughbrace | B:coachIn+ | leather thoroughbrace squeak as the body sways | -27 |
| 12 | 2.637 | 79.1 | harness | B:coachIn+ | harness jingle (trace chains, buckles) | -27 |
| 13 | 3.037 | 91.1 | thoroughbrace | B:coachIn+ | leather thoroughbrace squeak as the body sways | -27 |
| 14 | 3.167 | 95.0 | harness | B:coachIn+ | harness jingle (trace chains, buckles) | -27 |
| 15 | 3.637 | 109.1 | harness | B:coachIn+ | harness jingle (trace chains, buckles) | -27 |
| 16 | 3.737 | 112.1 | thoroughbrace | B:coachIn+ | leather thoroughbrace squeak as the body sways | -27 |
| 17 | 4.067 | 122.0 | brake_squeal | B:coachStop-0.3 | iron brake shoe squeals on the tyre | -18 |
| 18 | 4.067 | 122.0 | whoosh_cut | S2 | whoosh into the cut at shot 2 | -24 |
| 19 | 4.167 | 125.0 | harness | B:coachIn+ | harness jingle (trace chains, buckles) | -27 |
| 20 | 4.367 | 131.0 | body_rock | B:coachStop | coach body rocks on its straps to a stop (wood + leather groans) | -20 |
| 21 | 4.517 | 135.5 | whinny | B:coachStop+0.15 | lead horse whinnies | -19 |
| 22 | 4.817 | 144.5 | hoof_stamp | B:coachStop+ | hoof stamps the dirt | -24 |
| 23 | 4.987 | 149.6 | hoof_stamp | B:coachStop+ | hoof stamps the dirt | -24 |
| 24 | 5.267 | 158.0 | snort | B:coachStop+0.9 | horse snorts | -23 |
| 25 | 5.467 | 164.0 | hoof_stamp | B:coachStop+ | hoof stamps the dirt | -24 |
| 26 | 5.667 | 170.0 | horses_idle | B:coachStop+1.3 | stopped team: snorts, harness, hoof shifts (until the city) | -26 |
| 27 | 5.967 | 179.0 | bit_clink | B:coachStop+ | bit / trace-chain clink as a horse tosses its head | -25 |
| 28 | 6.200 | 186.0 | whoosh_cut | S3 | whoosh into the cut at shot 3 | -24 |
| 29 | 6.233 | 187.0 | bush_rustle | B:bushRustle | bush shoved aside: leafy rustle, dry leaf crackle, twig snaps | -17 |
| 30 | 6.483 | 194.5 | leaves_fly | B:bushRustle | leaves flicked into the air (small airy swish) | -26 |
| 31 | 6.517 | 195.5 | bit_clink | B:coachStop+ | bit / trace-chain clink as a horse tosses its head | -25 |
| 32 | 6.783 | 203.5 | bart_step | B:bushRustle+ | Bart's boot on the dirt + spur jingle | -22 |
| 33 | 7.167 | 215.0 | hoof_shift | B:coachStop+ | a horse shifts its weight | -25 |
| 34 | 7.183 | 215.5 | bart_step | B:bushRustle+ | Bart's boot on the dirt + spur jingle | -22 |
| 35 | 7.533 | 226.0 | sack_rustle | flour sack | flour-sack mask: coarse cloth rustle | -24 |
| 36 | 7.917 | 237.5 | bit_clink | B:coachStop+ | bit / trace-chain clink as a horse tosses its head | -25 |
| 37 | 8.467 | 254.0 | bit_clink | B:coachStop+ | bit / trace-chain clink as a horse tosses its head | -25 |
| 38 | 8.733 | 262.0 | gun_lift | B:gunCock-0.4 | shotgun lifted: sleeve swish | -23 |
| 39 | 9.117 | 273.5 | hoof_shift | B:coachStop+ | a horse shifts its weight | -25 |
| 40 | 9.133 | 274.0 | double_cock | B:gunCock | both hammers cocked: 'click-CLACK' | -15 |
| 41 | 9.867 | 296.0 | bit_clink | B:coachStop+ | bit / trace-chain clink as a horse tosses its head | -25 |
| 42 | 9.867 | 296.0 | whoosh_cut | S4 | whoosh into the cut at shot 4 | -24 |
| 43 | 10.417 | 312.5 | bit_clink | B:coachStop+ | bit / trace-chain clink as a horse tosses its head | -25 |
| 44 | 10.733 | 322.0 | hat_tip | B:hatTip | derby tipped: soft whoosh | -24 |
| 45 | 10.833 | 325.0 | spur | B:hatTip+0.1 | spur jingle as he bows | -26 |
| 46 | 10.933 | 328.0 | bow_sparkle | B:hatTip+0.2 | a tiny tasteful sparkle on the polite bow | -27 |
| 47 | 11.067 | 332.0 | hoof_shift | B:coachStop+ | a horse shifts its weight | -25 |
| 48 | 11.433 | 343.0 | hands_flap | B:handsUp | driver's sleeves flap as his hands shoot up | -19 |
| 49 | 11.473 | 344.2 | eep | B:handsUp+0.04 | startled rubbery 'eep' squeak (no voice) | -22 |
| 50 | 11.583 | 347.5 | seat_creak | B:handsUp+0.15 | box-seat creak under the driver | -25 |
| 51 | 11.817 | 354.5 | bit_clink | B:coachStop+ | bit / trace-chain clink as a horse tosses its head | -25 |
| 52 | 12.367 | 371.0 | bit_clink | B:coachStop+ | bit / trace-chain clink as a horse tosses its head | -25 |
| 53 | 12.667 | 380.0 | whoosh_cut | S5 | whoosh into the cut at shot 5 | -24 |
| 54 | 13.017 | 390.5 | hoof_shift | B:coachStop+ | a horse shifts its weight | -25 |
| 55 | 13.333 | 400.0 | heave | B:boxToss | strongbox heaved off the roof: grunt-free airy heave whoosh + strap creak | -21 |
| 56 | 13.800 | 414.0 | box_land | B:boxLand | iron-banded box THUD + clank + coins jingle + bounce + dust puff | -11 |
| 57 | 14.167 | 425.0 | bart_step | B:poemPin- | Bart walks to the stump: boot + spur | -23 |
| 58 | 14.500 | 435.0 | harness | B:boxLand+0.7 | horses shift at the thud: harness jingle | -25 |
| 59 | 14.517 | 435.5 | bart_step | B:poemPin- | Bart walks to the stump: boot + spur | -23 |
| 60 | 14.817 | 444.5 | poem_unfold | B:poemPin-0.45 | poem unfolded: paper rustle | -22 |
| 61 | 15.000 | 450.0 | whoosh_cut | S6 | whoosh into the cut at shot 6 | -24 |
| 62 | 15.267 | 458.0 | tack_push | B:poemPin | tack pushed into the stump | -18 |
| 63 | 15.617 | 468.5 | thumb_press | B:poemPin+0.35 | thumb presses the tack home | -24 |
| 64 | 16.167 | 485.0 | quill | B:quill | quill scratch + signature flourish | -20 |
| 65 | 16.667 | 500.0 | card_pop | Black Bart | signature card pops on | -22 |
| 66 | 17.600 | 528.0 | po8_ting | PO8 | little ting on 'the PO8' | -25 |
| 67 | 18.275 | 548.2 | bed_city (bed) | S7 | San Francisco street: crowd, newsboy-like cries (no words), clip-clop carts, cable-car bell, gulls (shots 7-7) | -27 |
| 68 | 18.400 | 552.0 | whoosh_cut | S7 | whoosh into the cut at shot 7 | -24 |
| 69 | 18.517 | 555.5 | office_door | Wells Fargo was | office door bangs open | -19 |
| 70 | 18.617 | 558.5 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 71 | 18.707 | 561.2 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 72 | 18.797 | 563.9 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 73 | 19.097 | 572.9 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 74 | 19.187 | 575.6 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 75 | 19.277 | 578.3 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 76 | 19.400 | 582.0 | fist_slam | B:agentSlam | fist slammed on the wooden counter: thump + wood boom + desk items jump | -12 |
| 77 | 19.450 | 583.5 | paper_flurry | B:agentSlam+0.05 | papers fly up off the desk | -19 |
| 78 | 19.577 | 587.3 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 79 | 19.667 | 590.0 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 80 | 19.757 | 592.7 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 81 | 19.847 | 595.4 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 82 | 19.937 | 598.1 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 83 | 20.027 | 600.8 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 84 | 20.117 | 603.5 | telegraph | Wells Fargo was+ | telegraph sounder clicks in the Wells Fargo office | -26 |
| 85 | 20.233 | 607.0 | wind_gust | B:posterFlap-0.2 | street wind gust | -21 |
| 86 | 20.433 | 613.0 | poster_flap | B:posterFlap | wanted poster flaps on its tack | -19 |
| 87 | 21.933 | 658.0 | bed_road (bed) | S8 | wind in dry grass + gusts, birds, cicadas, crickets at golden hour, a distant hawk (shots 8-9) | -26 |
| 88 | 22.233 | 667.0 | soft_swell | S8 | soft airy swell across the dissolve into shot 8 | -27 |
| 89 | 22.495 | 674.9 | horses_idle | Then in 1883 | stopped team on the dusky road | -26 |
| 90 | 22.795 | 683.9 | coach_creak | Then in 1883 | stopped coach creaks on its straps | -25 |
| 91 | 23.195 | 695.9 | bit_clink | Then in 1883+ | harness clink on the stopped team | -25 |
| 92 | 23.545 | 706.4 | bit_clink | Then in 1883+ | harness clink on the stopped team | -25 |
| 93 | 23.767 | 713.0 | rifle_swish | B:rifleRaise | rifle whipped up: coat swish | -23 |
| 94 | 23.895 | 716.9 | bit_clink | Then in 1883+ | harness clink on the stopped team | -25 |
| 95 | 24.067 | 722.0 | lever_rack | B:rifleRaise | Winchester lever racked: clack-CLACK | -14 |
| 96 | 25.100 | 753.0 | whoosh_cut | S9 | whoosh into the cut at shot 9 | -24 |
| 97 | 25.300 | 759.0 | rifle | B:gunshot | BIG rifle shot: crack + blast + chest thump + canyon echo tail | -5 |
| 98 | 25.380 | 761.4 | hat_whoop | B:gunshot+0.08 | derby spins off: whirling 'whoop' + landing pat | -18 |
| 99 | 25.420 | 762.6 | ricochet | B:gunshot+0.12 | ricochet whines off the boulder | -15 |
| 100 | 25.650 | 769.5 | birds_flush | B:gunshot+0.35 | birds flushed from the brush | -22 |
| 101 | 25.800 | 774.0 | whinny | B:gunshot+0.5 | horse rears and whinnies at the shot | -21 |
| 102 | 26.200 | 786.0 | run_step | B:runStart+0f | running boot on dirt + grass (every 7 f) | -20 |
| 103 | 26.300 | 789.0 | run_whoosh | B:runStart | Bart bolts: body whoosh | -21 |
| 104 | 26.433 | 793.0 | run_step | B:runStart+7f | running boot on dirt + grass (every 7 f) | -19 |
| 105 | 26.483 | 794.5 | breath | B:runStart+7f | heavy breathing-like air puff (no voice) | -27 |
| 106 | 26.667 | 800.0 | run_step | B:runStart+14f | running boot on dirt + grass (every 7 f) | -20 |
| 107 | 26.750 | 802.5 | branch_snap | B:runStart+ | branch snaps underfoot / brushed aside | -20 |
| 108 | 26.900 | 807.0 | run_step | B:runStart+21f | running boot on dirt + grass (every 7 f) | -19 |
| 109 | 26.950 | 808.5 | breath | B:runStart+21f | heavy breathing-like air puff (no voice) | -27 |
| 110 | 27.000 | 810.0 | brush_swish | B:runStart+0.8 | pushing through the brush | -23 |
| 111 | 27.133 | 814.0 | run_step | B:runStart+28f | running boot on dirt + grass (every 7 f) | -20 |
| 112 | 27.250 | 817.5 | branch_snap | B:runStart+ | branch snaps underfoot / brushed aside | -20 |
| 113 | 27.367 | 821.0 | run_step | B:runStart+35f | running boot on dirt + grass (every 7 f) | -19 |
| 114 | 27.417 | 822.5 | breath | B:runStart+35f | heavy breathing-like air puff (no voice) | -27 |
| 115 | 27.600 | 828.0 | run_step | B:runStart+42f | running boot on dirt + grass (every 7 f) | -20 |
| 116 | 27.700 | 831.0 | branch_snap | B:runStart+ | branch snaps underfoot / brushed aside | -20 |
| 117 | 27.700 | 831.0 | hanky_flutter | B:hankDrop | handkerchief flutters down (~20 f) onto the grass | -20 |
| 118 | 27.833 | 835.0 | run_step | B:runStart+49f | running boot on dirt + grass (every 7 f) | -19 |
| 119 | 27.883 | 836.5 | breath | B:runStart+49f | heavy breathing-like air puff (no voice) | -27 |
| 120 | 28.067 | 842.0 | run_step | B:runStart+56f | running boot on dirt + grass (every 7 f) | -20 |
| 121 | 28.683 | 860.5 | glass_slide | B:magnifier-0.35 | magnifier slid across the counter | -20 |
| 122 | 28.708 | 861.2 | bed_laundry (bed) | S10 | steam laundry: boiler rumble + chug, steam hiss + puffs, pipe tinks, sheet flaps, wall clock tick (shots 10-10) | -27 |
| 123 | 28.833 | 865.0 | whoosh_cut | S10 | whoosh into the cut at shot 10 | -24 |
| 124 | 28.950 | 868.5 | hanky_lay | On the corner | handkerchief slapped down on the counter | -20 |
| 125 | 29.033 | 871.0 | mag_ding | B:magnifier | small glassy 'ding' as the lens lands | -20 |
| 126 | 29.383 | 881.5 | focus_ticks | B:magnifier+0.35 | magnifier zoom: tiny brass focus ticks | -23 |
| 127 | 30.033 | 901.0 | steam_valve | tiny laundry mark | boiler valve spits steam | -22 |
| 128 | 30.600 | 918.0 | lens_tap | mark | lens rim taps the counter | -23 |
| 129 | 31.067 | 932.0 | reveal_sting | B:markDing | bright clue sting on F.O.X.7 | -15 |
| 130 | 31.667 | 950.0 | fabric | B:markDing+0.6 | handkerchief smoothed on the counter | -25 |
| 131 | 32.475 | 974.2 | bed_city (bed) | S11 | San Francisco street: crowd, newsboy-like cries (no words), clip-clop carts, cable-car bell, gulls (shots 11-11) | -27 |
| 132 | 32.600 | 978.0 | whoosh_cut | S11 | whoosh into the cut at shot 11 | -24 |
| 133 | 32.667 | 980.0 | counter_tick | laundryCount=1 | laundry counter ticks to 1 | -24 |
| 134 | 32.687 | 980.6 | door_bell | laundryCount=1 | shop-door bell jingles (laundry #1) | -21 |
| 135 | 32.717 | 981.5 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 136 | 32.933 | 988.0 | counter_tick | laundryCount=4 | laundry counter ticks to 4 | -24 |
| 137 | 33.116 | 993.5 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 138 | 33.233 | 997.0 | counter_tick | laundryCount=8 | laundry counter ticks to 8 | -24 |
| 139 | 33.467 | 1004.0 | counter_tick | laundryCount=12 | laundry counter ticks to 12 | -24 |
| 140 | 33.487 | 1004.6 | door_bell | laundryCount=12 | shop-door bell jingles (laundry #12) | -21 |
| 141 | 33.507 | 1005.2 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 142 | 33.700 | 1011.0 | counter_tick | laundryCount=16 | laundry counter ticks to 16 | -24 |
| 143 | 33.891 | 1016.7 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 144 | 33.933 | 1018.0 | counter_tick | laundryCount=20 | laundry counter ticks to 20 | -24 |
| 145 | 34.133 | 1024.0 | counter_tick | laundryCount=24 | laundry counter ticks to 24 | -24 |
| 146 | 34.153 | 1024.6 | door_bell | laundryCount=24 | shop-door bell jingles (laundry #24) | -21 |
| 147 | 34.267 | 1028.0 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 148 | 34.300 | 1029.0 | counter_tick | laundryCount=28 | laundry counter ticks to 28 | -24 |
| 149 | 34.500 | 1035.0 | counter_tick | laundryCount=32 | laundry counter ticks to 32 | -24 |
| 150 | 34.637 | 1039.1 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 151 | 34.667 | 1040.0 | counter_tick | laundryCount=36 | laundry counter ticks to 36 | -24 |
| 152 | 34.687 | 1040.6 | door_bell | laundryCount=36 | shop-door bell jingles (laundry #36) | -21 |
| 153 | 34.867 | 1046.0 | counter_tick | laundryCount=40 | laundry counter ticks to 40 | -24 |
| 154 | 34.999 | 1050.0 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 155 | 35.033 | 1051.0 | counter_tick | laundryCount=44 | laundry counter ticks to 44 | -24 |
| 156 | 35.200 | 1056.0 | counter_tick | laundryCount=48 | laundry counter ticks to 48 | -24 |
| 157 | 35.220 | 1056.6 | door_bell | laundryCount=48 | shop-door bell jingles (laundry #48) | -21 |
| 158 | 35.354 | 1060.6 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 159 | 35.367 | 1061.0 | counter_tick | laundryCount=52 | laundry counter ticks to 52 | -24 |
| 160 | 35.500 | 1065.0 | counter_tick | laundryCount=56 | laundry counter ticks to 56 | -24 |
| 161 | 35.667 | 1070.0 | counter_tick | laundryCount=60 | laundry counter ticks to 60 | -24 |
| 162 | 35.687 | 1070.6 | door_bell | laundryCount=60 | shop-door bell jingles (laundry #60) | -21 |
| 163 | 35.703 | 1071.1 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 164 | 35.833 | 1075.0 | counter_tick | laundryCount=64 | laundry counter ticks to 64 | -24 |
| 165 | 36.000 | 1080.0 | counter_tick | laundryCount=68 | laundry counter ticks to 68 | -24 |
| 166 | 36.044 | 1081.3 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 167 | 36.133 | 1084.0 | counter_tick | laundryCount=72 | laundry counter ticks to 72 | -24 |
| 168 | 36.153 | 1084.6 | door_bell | laundryCount=72 | shop-door bell jingles (laundry #72) | -21 |
| 169 | 36.300 | 1089.0 | counter_tick | laundryCount=76 | laundry counter ticks to 76 | -24 |
| 170 | 36.379 | 1091.4 | board_step | B:detectiveGo+ | detective's shoe on the wooden boardwalk | -23 |
| 171 | 36.433 | 1093.0 | counter_tick | laundryCount=80 | laundry counter ticks to 80 | -24 |
| 172 | 36.567 | 1097.0 | counter_tick | laundryCount=84 | laundry counter ticks to 84 | -24 |
| 173 | 36.587 | 1097.6 | door_bell | laundryCount=84 | shop-door bell jingles (laundry #84) | -21 |
| 174 | 36.642 | 1099.2 | bed_laundry (bed) | S12 | steam laundry: boiler rumble + chug, steam hiss + puffs, pipe tinks, sheet flaps, wall clock tick (shots 12-12) | -27 |
| 175 | 36.733 | 1102.0 | counter_tick | laundryCount=88 | laundry counter ticks to 88 | -24 |
| 176 | 36.767 | 1103.0 | whoosh_cut | S12 | whoosh into the cut at shot 12 | -24 |
| 177 | 36.833 | 1105.0 | counter_tick | laundryCount=91 | laundry counter ticks to 91 | -24 |
| 178 | 36.833 | 1105.0 | ledger_page | B:clerkPage | ledger page flipped | -17 |
| 179 | 36.853 | 1105.6 | door_bell | laundryCount=91 | shop-door bell jingles (laundry #91) | -21 |
| 180 | 37.867 | 1136.0 | mmhm | B:clerkTalk | clerk's 'mm-hm' tone accent (hummed, no words) | -21 |
| 181 | 38.217 | 1146.5 | ledger_tap | B:clerkTalk+0.35 | clerk taps the ledger entry | -22 |
| 182 | 38.867 | 1166.0 | bed_city (bed) | S13 | San Francisco street: crowd, newsboy-like cries (no words), clip-clop carts, cable-car bell, gulls (shots 13-14) | -27 |
| 183 | 39.167 | 1175.0 | soft_swell | S13 | soft airy swell across the dissolve into shot 13 | -27 |
| 184 | 39.233 | 1177.0 | reveal_hit | B:gentStroll | reveal impact on 'Charles Bolton' | -14 |
| 185 | 39.233 | 1177.0 | riser_bolton | B:clerkTalk -> B:gentStroll | noise riser into 'Charles Bolton' (cut at the reveal) | -17 |
| 186 | 39.533 | 1186.0 | gent_step | B:gentStroll+ | gentleman's polished shoe on the boardwalk | -25 |
| 187 | 39.563 | 1186.9 | cane_tap | B:gentStroll+ | cane ferrule taps on the step | -22 |
| 188 | 40.113 | 1203.4 | gent_step | B:gentStroll+ | gentleman's polished shoe on the boardwalk | -25 |
| 189 | 40.143 | 1204.3 | cane_tap | B:gentStroll+ | cane ferrule taps on the step | -22 |
| 190 | 40.693 | 1220.8 | gent_step | B:gentStroll+ | gentleman's polished shoe on the boardwalk | -25 |
| 191 | 40.723 | 1221.7 | cane_tap | B:gentStroll+ | cane ferrule taps on the step | -22 |
| 192 | 40.833 | 1225.0 | gent_hat | B:gentHatTip | hat-tip swish | -23 |
| 193 | 41.013 | 1230.4 | gent_sparkle | B:gentHatTip+0.18 | tiny innocent sparkle | -28 |
| 194 | 41.273 | 1238.2 | gent_step | B:gentStroll+ | gentleman's polished shoe on the boardwalk | -25 |
| 195 | 41.303 | 1239.1 | cane_tap | B:gentStroll+ | cane ferrule taps on the step | -22 |
| 196 | 41.853 | 1255.6 | gent_step | B:gentStroll+ | gentleman's polished shoe on the boardwalk | -25 |
| 197 | 41.883 | 1256.5 | cane_tap | B:gentStroll+ | cane ferrule taps on the step | -22 |
| 198 | 42.433 | 1273.0 | gent_step | B:gentStroll+ | gentleman's polished shoe on the boardwalk | -25 |
| 199 | 42.433 | 1273.0 | pick_ting | mining engineer | a sly little pick-axe 'ting' on 'mining' | -26 |
| 200 | 42.463 | 1273.9 | cane_tap | B:gentStroll+ | cane ferrule taps on the step | -22 |
| 201 | 43.013 | 1290.4 | gent_step | B:gentStroll+ | gentleman's polished shoe on the boardwalk | -25 |
| 202 | 43.043 | 1291.3 | cane_tap | B:gentStroll+ | cane ferrule taps on the step | -22 |
| 203 | 43.067 | 1292.0 | glass_up | B:shoulderTap-0.5 | detective raises his magnifying glass: quick swish | -24 |
| 204 | 43.300 | 1299.0 | whoosh_cut | S14 | whoosh into the cut at shot 14 | -24 |
| 205 | 43.567 | 1307.0 | finger_tap | B:shoulderTap | tap-tap on the shoulder | -18 |
| 206 | 43.967 | 1319.0 | gulp | B:shoulderTap+0.4 | comic cartoon gulp (swallow) | -19 |
| 207 | 44.517 | 1335.5 | freeze_creak | B:shoulderTap+0.95 | the gentleman freezes: shoe-leather creak | -23 |
| 208 | 45.600 | 1368.0 | cuffs | B:cuffs | handcuff ratchet snap x2 + chain | -13 |
| 209 | 45.600 | 1368.0 | riser_caught | B:shoulderTap+0.6 -> B:cuffs | riser into 'caught by his own laundry' | -20 |
| 210 | 46.150 | 1384.5 | led_away | B:cuffs+ | both men walk off on the boardwalk | -25 |
| 211 | 46.420 | 1392.6 | led_away | B:cuffs+ | both men walk off on the boardwalk | -25 |
| 212 | 46.690 | 1400.7 | led_away | B:cuffs+ | both men walk off on the boardwalk | -25 |
| 213 | 46.742 | 1402.2 | bed_road (bed) | S15 | wind in dry grass + gusts, birds, cicadas, crickets at golden hour, a distant hawk (shots 15-15) | -26 |
| 214 | 46.867 | 1406.0 | whoosh_cut | S15 | whoosh into the cut at shot 15 | -24 |
| 215 | 47.033 | 1411.0 | end_gust | And that shotgun | dry wind gust through the grass | -24 |
| 216 | 47.233 | 1417.0 | glint | And that shotgun | glint on the shotgun | -25 |
| 217 | 47.533 | 1426.0 | hawk_cry | And that shotgun | a hawk cries over the empty road | -25 |
| 218 | 47.800 | 1434.0 | break_open | B:gunOpen | shotgun breaks open: latch, hinge squeak, barrels drop clack | -14 |
| 219 | 48.250 | 1447.5 | click_tink | B:gunOpen+0.45 | EMPTY: hollow 'click-tink' | -16 |
| 220 | 48.400 | 1452.0 | dust_puff | B:gunOpen+0.6 | dust puffs out of the barrels | -22 |
| 221 | 48.500 | 1455.0 | moth | B:gunOpen+0.7 | a moth flutters out of the barrel | -19 |

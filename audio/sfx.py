# Every sound effect + ambience bed of MINCEMEAT as a cue table keyed to words.json (W = word start, S = shot start,
# both from timeline.py), rendered into one stereo SFX stem. Level convention: EVENT level = its max momentary loudness
# in LU relative to the voice stem's integrated loudness; BED level = integrated loudness relative to the voice.
import numpy as np
from dsp import (SR, ns, rng, dbg, lp, hp, pan, place, fades, make_ir, convolve_st, momentary_max, integrated, st, widen)
import sfx_gen as G
import foley as Fo
import timeline as T

N = T.N
W, S, WE = T.W, T.S, T.word_end


class Cue:
    def __init__(self, t, name, desc, gen, level, kind="event", p=0.0, lpf=None, send=0.1, anchor=""):
        self.t, self.name, self.desc, self.gen, self.level = t, name, desc, gen, level
        self.kind, self.p, self.lpf, self.send, self.anchor = kind, p, lpf, send, anchor
        self.measured = None


def _m(fn, a=0.0):
    """wrap a mono/stereo generator -> (signal, anchor offset)"""
    return lambda: (fn(), a)


# set -> (bed generator(dur, r), level LU vs voice, description)
def _bed_morgue(d, r):
    return Fo.morgue_hum(d, r)


def _bed_room(lo, hi):
    return lambda d, r: Fo.room_tone(d, r, lo, hi)


def _bed_sea(d, r):
    return Fo.ocean(d, r, 1.0, night=True)


def _bed_office(d, r):
    """office room tone + a slow wall clock (tick-tock, 1 Hz) that carries the comic pauses"""
    x = Fo.room_tone(d, r, 80, 1300)
    n = ns(d)
    ck = np.zeros(n)
    k = 0
    while k * 0.5 < d:
        f = 2300 if k % 2 == 0 else 1900
        c = Fo.modal(0.05, [(f, 1.0, 0.006), (f * 2.3, 0.4, 0.003), (700, 0.4, 0.01)], r)
        G._place_mono(ck, c * (1.0 if k % 2 == 0 else 0.8), k * 0.5 + 0.05)
        k += 1
    return x + pan(ck * 0.5, 0.45)


def _bed_rain(d, r):
    return Fo.rain(d, r)


def _bed_desk(d, r):
    x = Fo.room_tone(d, r, 90, 1400)
    x += st(Fo.morgue_hum(d, r)[0] * 0.15)
    return x


def _bed_beach(d, r):
    x = Fo.waves_shore(d, r, 2.8)
    x += pan(Fo.gulls(d, r, 0.6) * 0.15, 0.45)
    return x


def _bed_spain(d, r):
    n = ns(d)
    x = Fo.room_tone(d, r, 100, 1500)
    t = np.arange(n) / SR
    fan = G.bp(r.standard_normal(n), 300, 2500, 1) * (0.7 + 0.3 * np.sin(2 * np.pi * 4.2 * t)) * 0.3
    x += st(fan)
    x += pan(G.bird_chirps(d, r, 0.4, "sparrow") * 0.04, 0.6)
    return x


def _bed_park(d, r):
    x = G.breeze(d, r, 0.6, 0.15, 900)
    x += pan(G.bird_chirps(d, r, 0.8, "sparrow") * 0.12, 0.5)
    x += pan(G.bird_chirps(d, r, 0.5, "blackbird") * 0.1, -0.5)
    return x


def _bed_greece(d, r):
    x = G.breeze(d, r, 1.0, 0.25, 1200)
    x += pan(G.bird_chirps(d, r, 0.4, "sparrow") * 0.05, -0.4)
    return x


def _bed_sicily(d, r):
    x = Fo.waves_shore(d, r, 2.4)
    x += pan(Fo.gulls(d, r, 0.8) * 0.18, -0.4)
    return x


def _bed_cemetery(d, r):
    x = G.breeze(d, r, 0.5, 0.1, 700)
    x += widen(G.crickets(d, r, 3) * 0.03, r, 9, 1.0)
    x += pan(G.bird_chirps(d, r, 0.4, "blackbird") * 0.06, 0.5)
    return x


BEDS = {
    "morgue": (_bed_morgue, -27, "morgue: mains hum + lamp ballast buzz + cold room tone"),
    "sea": (_bed_sea, -22, "night sea: slow swells, wash, crest hiss"),
    "warroom": (_bed_room(70, 1000), -29, "war room: room tone"),
    "enemyhq": (_bed_room(50, 700), -28, "enemy HQ: low dark room tone"),
    "office": (_bed_office, -23, "office: room tone + slow wall clock tick-tock"),
    "london": (_bed_rain, -21, "London rain: hiss, drops, gutter trickle"),
    "desk": (_bed_desk, -29, "desk: room tone + faint lamp hum"),
    "beach": (_bed_beach, -22, "dawn beach: shore break, fizz, gulls"),
    "spainoffice": (_bed_spain, -27, "Spanish office: ceiling fan whirr, sparrows outside"),
    "lab": (_bed_room(60, 900), -29, "lab: room tone"),
    "park": (_bed_park, -25, "park: breeze, sparrows, blackbird"),
    "greece": (_bed_greece, -26, "Greek village: warm wind, sparrows"),
    "sicily": (_bed_sicily, -22, "Sicily beach: surf, gulls"),
    "cemetery": (_bed_cemetery, -27, "sunset cemetery: breeze, crickets, blackbird"),
}


def bed_cues():
    """one bed per run of consecutive shots on the same set; dissolves crossfade 0.3 s, cuts 0.03 s"""
    C = []
    runs = []
    for n in range(1, len(T.SHOTS) + 1):
        s = T.shot_set(n)
        if runs and runs[-1][0] == s:
            runs[-1][2] = n
        else:
            runs.append([s, n, n])
    for i, (s, a, b) in enumerate(runs):
        xin = 0.3 if T.shot_in(a) == "dissolve" else 0.03
        xout = (0.3 if T.shot_in(b + 1) == "dissolve" else 0.03) if b < len(T.SHOTS) else 0.0
        t0 = max(0.0, S(a) - xin / 2)
        t1 = T.S_end(b) + xout / 2
        if b == len(T.SHOTS):
            t1 = T.DUR
        d = t1 - t0
        gen, lvl, desc = BEDS[s]

        def g(gen=gen, d=d, xin=xin, xout=xout, seed=700 + i, first=(a == 1)):
            x = gen(d, rng(seed))
            return fades(x, 0.003 if first else xin, xout if xout > 0 else 0.0), 0.0
        C.append(Cue(t0, "bed_" + s, f"{desc} (shots {a}-{b})", g, lvl, "bed", send=0.0, anchor=f"S{a}"))
    return C


def cues():
    C = bed_cues()
    R = rng(1943)
    rr = lambda: rng(int(R.integers(1 << 30)))

    def add(t, name, desc, fn, level, p=0.0, a=0.0, anchor="", lpf=None, send=0.1):
        C.append(Cue(t, name, desc, (lambda fn=fn, a=a: (fn(), a)), level, "event", p, lpf, send, anchor))

    def whoosh(n, level=-19):
        r = rr()
        add(S(n), "whoosh", f"subtle dissolve whoosh into shot {n}", lambda r=r: G.whoosh(0.7, r, 0.3, 300, 1700, 0.9, 0.2, 0.12),
            level, p=0.0, a=0.3, anchor=f"S{n}", send=0.15)

    for n in (4, 8, 12, 14, 18, 23, 26, 34):
        whoosh(n)

    # ---- shots 1-3: morgue, badge, sea
    add(S(1, 0.0), "rustle", "uniform jacket buttoned onto MARTIN: fabric rustle", lambda r=rr(): Fo.rustle(0.8, r, 1.0), -16, 0.2, anchor="S1")
    add(W(6, 0.15), "badge_click", "Royal Marines badge pinned on the lapel: cloth push + clasp clicks", lambda r=rr(): Fo.badge_click(r), -11,
        anchor="W6 officer +0.15")
    add(S(3, 0.0), "sonar", "submarine sonar ping (with echo)", lambda r=rr(): Fo.sonar(r), -16, 0.3, anchor="S3", send=0.25)
    add(W(12, 0.05), "splash", "SPLASH: MARTIN hits the black sea", lambda r=rr(): lp(G.splash_big(r), 7000, 1), -7, anchor="W12 sea. +0.05")
    # ---- shot 4: map pointer taps
    for i, (wi, off) in enumerate([(19, 0.0), (23, 0.02), (23, 0.16)]):
        add(W(wi, off), "map_tap", "pointer taps the map table (SICILY)", lambda r=rr(): Fo.wood_tap(r, 650), -14, 0.15, anchor=f"W{wi} +{off}")
    # ---- shot 5: general circles Sicily
    add(S(5, 0.35), "marker", "GENERAL circles Sicily with a squeaky marker", lambda r=rr(): Fo.marker_squeak(1.2, r), -18, -0.2, anchor="S5 +0.35")
    # ---- shots 6-8: office
    add(S(6, 0.25), "idea_ding", "HERO's idea: finger up 'ding'", lambda r=rr(): Fo.ding(r, 2093), -18, 0.25, anchor="S6 +0.25", send=0.2)
    add(W(43, 0.05), "brow_whistle", "BOSS's eyebrow rises: tiny slide whistle up", lambda r=rr(): Fo.slide_whistle(r, 800, 1500, 0.35), -19,
        anchor="W43 stares. +0.05")
    add(S(8, 0.05), "slurp", "BOSS slurps coffee, then freezes", lambda r=rr(): Fo.slurp(r), -17, anchor="S8 +0.05")
    # ---- shot 9: London rain
    add(S(9, 0.1), "umbrella", "umbrella shaken open", lambda r=rr(): Fo.umbrella(r), -17, -0.2, anchor="S9 +0.1")
    add(S(9, 0.35), "thunder", "distant thunder roll", lambda r=rr(): Fo.thunder(r), -13, anchor="S9 +0.35", send=0.0)
    add(WE(61) + 0.12, "knock", "knock knock knock on the MORTUARY door", lambda r=rr(): Fo.knock(r), -12, 0.1, anchor="end W61 drowned. +0.12")
    # ---- shots 10-11: drawer, sandwich
    add(S(10, 0.05), "drawer", "fridge drawer slides out on rollers + end clunk", lambda r=rr(): Fo.drawer_slide(r, 0.8), -10, anchor="S10 +0.05")
    add(S(10, 0.4), "frost", "frost hiss / mist pouring out", lambda r=rr(): Fo.frost_hiss(r, 1.3), -16, 0.2, anchor="S10 +0.4")
    add(S(11, 0.05), "bite", "HERO bites the sandwich: crunch", lambda r=rr(): Fo.bite(r), -10, anchor="S11 +0.05")
    add(WE(79) + 0.05, "chew", "chew chew chew after 'leftovers.'", lambda r=rr(): Fo.chew(r, 0.8, 3.5), -15, anchor="end W79 +0.05")
    # ---- shots 12-17: the desk montage
    add(S(12, 0.1), "typing", "typewriter clacks", lambda r=rr(): Fo.typing(r, 1.3, 11), -14, 0.15, anchor="S12 +0.1")
    add(WE(86) + 0.02, "carriage", "typewriter bell 'ding' + carriage return", lambda r=rr(): Fo.carriage_ding(r), -13, 0.2,
        anchor="end W86 life. +0.02")
    add(T.STAMP, "STAMP", "rubber STAMP thump on the ID card (kick) on 'Martin.'", lambda r=rr(): Fo.stamp(r), -5, anchor="W92 Martin.")
    add(S(14, 0.15), "photo_slide", "photo of PAM slides into the leather wallet", lambda r=rr(): Fo.paper_slide(r, 0.6), -15, anchor="S14 +0.15")
    add(S(15, 0.05), "letters", "love letters rustle", lambda r=rr(): Fo.paper_rustle(r, 0.55), -15, -0.15, anchor="S15 +0.05")
    add(T.RING_SNAP, "ring_snap", "ring box SNAPS shut on 'ring.'", lambda r=rr(): Fo.box_snap(r), -9, anchor="W106 ring.")
    add(T.RING_SNAP + 0.07, "sparkle", "diamond sparkle", lambda r=rr(): Fo.sparkle(r), -17, 0.0, anchor="W106 +0.07", send=0.25)
    add(S(17, 0.05), "letter_shake", "angry bank letter shaking", lambda r=rr(): Fo.paper_rustle(r, 0.7), -16, anchor="S17 +0.05")
    for wi in (112, 115):
        add(W(wi, 0.05), "steam_puff", f"steam puff off the angry letter ('{T.WORDS[wi]['w']}')", lambda r=rr(): Fo.steam_puff(r), -16,
            0.25 if wi == 112 else -0.25, anchor=f"W{wi} +0.05")
    tk = W(117)
    add(tk, "kettle", "angry kettle / steam WHISTLE rising into 'yelling.'", lambda r=rr(), d=WE(118) + 0.35 - tk: Fo.kettle_whistle(r, d),
        -12, anchor="W117 practically -> end W118 +0.35")
    # ---- shots 18-20
    add(W(121, 0.0), "chain", "handcuff chain rattles on 'chains'", lambda r=rr(): Fo.chain_rattle(r, 0.5), -15, 0.1, anchor="W121 chains")
    add(T.CUFF_CLICK, "CUFF_CLICK", "handcuff CLICK locks the briefcase to the belt (kick)", lambda r=rr(): Fo.cuff_click(r), -8, anchor="W127 belt.")
    add(W(128, 0.12), "envelope_rip", "TOP SECRET envelope torn open", lambda r=rr(): Fo.envelope_rip(r), -11, 0.1, anchor="W128 Inside, +0.12")
    add(W(138, 0.0), "arrow_swoosh", "big arrow swooshes to GREECE on the map", lambda r=rr(): G.whoosh(0.4, r, 0.12, 600, 3000, 0.7, 0.1, 0.2),
        -16, 0.3, a=0.12, anchor="W138 Greece.")
    add(T.SPIT, "SPIT", "BOSS spits coffee: pfff spray + droplets", lambda r=rr(): Fo.spit_spray(r), -6, anchor="S20 +0.08 (on 'Wait,')")
    add(T.SPIT + 0.5, "cup_clatter", "cup clatters onto the saucer", lambda r=rr(): Fo.ceramic_rattle(r, 0.35, 24), -15, 0.2, anchor="S20 +0.58")
    # ---- shots 21-22: the darkest night
    add(S(21, 0.0), "surfacing", "submarine SURFACES: displacement whoosh + water pouring off the hull + hull groan",
        lambda r=rr(): Fo.surfacing(r, 2.4), -8, anchor="S21")
    add(S(21, 0.5), "sonar", "sonar ping in the dark", lambda r=rr(): Fo.sonar(r, 980), -18, -0.3, anchor="S21 +0.5", send=0.3)
    add(W(151, 0.15), "body_slip", "MARTIN slides into the sea: drag + soft heavy splash", lambda r=rr(): Fo.body_slip(r), -11,
        anchor="W151 slides +0.15")
    # ---- shots 23-24: dawn beach
    add(S(23, 0.25), "wave_carry", "a wave carries MARTIN up the sand", lambda r=rr(): G.whoosh(1.2, r, 0.5, 250, 1300, 1.2, 0.4, 0.3), -14,
        a=0.0, anchor="S23 +0.25")
    add(S(24, 0.3), "binoculars", "binocular focus squeak", lambda r=rr(): Fo.binocular_squeak(r), -13, -0.2, anchor="S24 +0.3")
    # ---- shots 25-29
    add(S(25, 0.35), "briefcase_slide", "OFFICIAL slides the briefcase across the desk + bump", lambda r=rr(): Fo.briefcase_slide(r, 0.65), -10,
        0.2, anchor="S25 +0.35")
    add(W(183, 0.0), "focus", "microscope focus knob ticks", lambda r=rr(): Fo.focus_ticks(r, 6, 0.06), -13, 0.15, anchor="W183 microscope,")
    add(WE(200) + 0.02, "paper_toss", "crumple, toss, paper ball bounces", lambda r=rr(): Fo.paper_toss(r), -11, 0.3,
        anchor="end W200 perfect. +0.02")
    add(W(204, 0.25), "pin", "pin pushed into the cork wall", lambda r=rr(): Fo.pin_cork(r), -10, -0.1, anchor="W204 overdraft. +0.25")
    # ---- shots 30-31: park
    add(S(30, 0.2), "bench", "park bench creak", lambda r=rr(): Fo.bench_creak(r), -15, -0.2, anchor="S30 +0.2")
    add(S(31, 0.05), "tray", "metal tray of grey mush clatters", lambda r=rr(): Fo.tray_clatter(r), -9, 0.15, anchor="S31 +0.05")
    add(W(220, 0.0), "splat", "mush plops on 'food,'", lambda r=rr(): Fo.splat(r), -14, anchor="W220 food,")
    # ---- shots 32-33
    add(S(32, 0.0), "tanks", "tank column: engine rumble + track clank", lambda r=rr(), d=S(33) - S(32) + 0.4: fades(Fo.tank_rumble(d, r), 0.25, 0.3),
        -9, anchor="S32 -> S33", send=0.05)
    add(S(33, 0.35), "ramp_clank", "landing-boat bow ramp drops: chain run + steel CLANK + surf slap", lambda r=rr(): Fo.ramp_clank(r), -8,
        -0.2, anchor="S33 +0.35")
    add(W(236, 0.1), "sandwich_drop", "GUARD drops his sandwich in the sand", lambda r=rr(): Fo.sand_plop(r), -15, 0.3, anchor="W236 land +0.1")
    # ---- shots 34-35: the grave
    add(S(34, 0.1), "drum", "soft muffled drum at the grave", lambda r=rr(): Fo.soft_drum(r, 0.9), -14, anchor="S34 +0.1", send=0.3)
    add(S(34, 0.3), "salute", "honour guard salute: cloth snap", lambda r=rr(): Fo.cloth_snap(r), -18, -0.2, anchor="S34 +0.3")
    add(W(247, 0.0), "bugle", "single bugle note (A4) at the grave", lambda r=rr(), d=W(249) - W(247) + 0.3: _bugle(r, d), -14, 0.15,
        anchor="W247 military", send=0.35)
    add(S(35, 0.2), "flare", "warm sunset flare shimmer", lambda r=rr(): Fo.shimmer(r, 1.2), -20, anchor="S35 +0.2", send=0.2)
    return C


def _bugle(r, d):
    import instruments as I
    return I.bugle(I.m2f(69), d, 0.7, r)


def render(v_ref):
    C = cues()
    out = np.zeros((2, N))
    send = np.zeros(N)
    for c in C:
        x, anchor = c.gen()
        x = np.asarray(x, float)
        x = pan(x, c.p) if x.ndim == 1 else x
        cur = momentary_max(x) if c.kind == "event" else integrated(x)
        if np.isfinite(cur):
            x = x * dbg(v_ref + c.level - cur)
        if c.lpf:
            x = lp(x, c.lpf, 1)
        c.measured = (momentary_max(x) if c.kind == "event" else integrated(x)) - v_ref
        t0 = c.t - anchor
        place(out, x, t0)
        if c.send > 0:
            G._place_mono(send, c.send * x.mean(0), t0)
    room = make_ir(0.8, 77, pre=0.008, hf=1.6)
    out += 0.5 * convolve_st(send, room)
    return hp(out, 25, 2), C

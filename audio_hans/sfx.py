# Every sound effect + ambience bed of CLEVER HANS as a cue table keyed to hans_words.json / hans_taps.json
# (W = word start, WF = word picture frame, S = shot start, TAP = hoof-tap frame), rendered into one stereo SFX stem.
# Level convention: EVENT level = max momentary loudness in LU vs the voice stem; BED level = integrated vs the voice.
import numpy as np
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, pan, place, fades, make_ir, convolve_st, momentary_max, integrated,
                 widen, modal, phase, colored)
import sfx_gen as G
import foley as Fo
import timeline as T

N = T.N
W, S, WE, WF, P = T.W, T.S, T.word_end, T.WF, T.P
TAU = 2 * np.pi


def mx(*xs):
    n = max(len(x) for x in xs)
    return sum(np.pad(x, (0, n - len(x))) for x in xs)


_m = lambda x: x.mean(0) if np.ndim(x) == 2 else x


class Cue:
    def __init__(self, t, name, desc, gen, level, kind="event", p=0.0, lpf=None, send=0.1, anchor=""):
        self.t, self.name, self.desc, self.gen, self.level = t, name, desc, gen, level
        self.kind, self.p, self.lpf, self.send, self.anchor = kind, p, lpf, send, anchor
        self.measured = None


# ---------------------------------------------------------------- Hans-specific generators (built on the kit)
def clop(r, hard=1.0):
    """iron-shod hoof on cobbles: hollow hoof-wall knock + shoe clink + cobble grit + low thump, each one different"""
    n = ns(0.22)
    t = np.arange(n) / SR
    f0 = r.uniform(520, 700)
    body = modal(0.22, [(f0, 1.0, 0.035), (f0 * 2.3, 0.6, 0.022), (f0 * 3.9, 0.35, 0.012)], r)[:n]
    shoe = modal(0.22, [(r.uniform(2600, 3400), 0.35, 0.03), (r.uniform(4800, 5800), 0.2, 0.018)], r)[:n]
    grit = bp(r.standard_normal(n), 1500, 7000, 2) * np.exp(-t / r.uniform(0.006, 0.012)) * 0.9
    thump = np.sin(TAU * r.uniform(95, 130) * t) * np.exp(-t / 0.03) * 0.9
    y = body + shoe * hard + grit + thump
    if r.uniform() < 0.5:                                   # little second contact (toe then heel)
        k = ns(r.uniform(0.008, 0.016))
        y[k:] += 0.35 * body[: n - k]
    return fades(y * np.clip(t / 0.0005, 0, 1), 0.0003, 0.03)


def gasp(r, people=10, dur=0.5):
    """crowd gasp: many short inhaled 'hah's"""
    out = np.zeros((2, ns(dur + 0.3)))
    for _ in range(people):
        d = r.uniform(0.18, 0.35)
        n = ns(d)
        t = np.arange(n) / SR
        e = np.clip(t / 0.03, 0, 1) * np.exp(-np.clip(t - 0.05, 0, None) / 0.08)
        lo = r.uniform(500, 900)
        x = bp(r.standard_normal(n), lo, lo * 3.2, 2) * e
        x += G.vox(np.full(n, r.uniform(180, 320)), G.vowel_track(n, [(0, "a"), (d, "o")]), e * 0.25, r, breath=0.5)
        place(out, pan(x * r.uniform(0.5, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0, 0.12))
    return out


def cheer(r, dur=1.6, people=8, kid=False):
    out = G.applause(dur, r, 40) * 0.8
    for _ in range(people):
        x = G.hurrah(r, r.uniform(120, 260), r.uniform(0.95, 1.2), kid)
        place(out, pan(x * r.uniform(0.4, 0.8), r.uniform(-0.8, 0.8)), r.uniform(0, dur * 0.5))
    return out


def chalk(r, dur=0.4):
    n = ns(dur)
    t = np.arange(n) / SR
    f = r.uniform(2600, 3400) * (1 + 0.15 * np.sin(TAU * r.uniform(2, 4) * t))
    tone = np.sin(phase(f)) * (0.5 + 0.5 * np.abs(np.sin(TAU * r.uniform(18, 30) * t)))
    grit = bp(r.standard_normal(n), 2000, 9000, 2) * 0.6
    e = np.clip(t / 0.02, 0, 1) * np.clip((dur - t) / 0.04, 0, 1)
    return (tone * 0.5 + grit) * e


def whip(r):
    sw = G.whoosh(0.25, r, 0.18, 600, 3500, 0.5, 0.05, 0.3)
    sw = _m(sw)
    n = ns(0.4)
    y = np.zeros(n)
    y[: len(sw)] += sw[:n] * 0.6
    k = ns(0.2)
    tc = np.arange(n - k) / SR
    y[k:] += (bp(r.standard_normal(n - k), 1200, 10000, 2) * np.exp(-tc / 0.004) * 3.0 + np.sin(TAU * 900 * tc) * np.exp(-tc / 0.002))
    return y


def boop(r):
    """stethoscope 'boop' + muffled lub-dub"""
    t = tt(0.9)
    y = np.sin(phase(420 * (0.75 + 0.25 * np.exp(-t / 0.05)))) * np.exp(-t / 0.09) * np.clip(t / 0.004, 0, 1)
    for t0, a in ((0.3, 1.0), (0.45, 0.7)):
        k = ns(t0)
        tc = t[: len(t) - k]
        y[k:] += a * np.sin(TAU * 55 * tc) * np.exp(-tc / 0.05) * 1.4
    return y


def snort(r, dur=0.45):
    n = ns(dur)
    t = np.arange(n) / SR
    e = np.clip(t / 0.02, 0, 1) * np.exp(-t / (dur * 0.45))
    flutter = 0.55 + 0.45 * np.sign(np.sin(TAU * r.uniform(28, 40) * t))
    return lp(bp(r.standard_normal(n), 120, 2400, 1) * flutter * e, 1800, 2) + lp(r.standard_normal(n), 300) * e * 0.5


def neigh(r):
    d = 1.1
    n = ns(d)
    t = np.arange(n) / SR
    f0 = 700 * G._track(n, [(0, 0.9), (0.12, 1.6), (0.45, 1.3), (1.1, 0.55)], t)
    f0 *= 1 + 0.06 * np.sin(TAU * (14 - 6 * t / d) * t)          # whinny trill
    amp = np.clip(t / 0.04, 0, 1) * np.clip((d - t) / 0.3, 0, 1) * (0.7 + 0.3 * np.sin(TAU * 11 * t) ** 2)
    y = G.vox(f0, G.vowel_track(n, [(0, "i"), (0.3, "e"), (0.8, "a"), (d, "A")]), amp, r, 1.3, tilt=0.9, breath=0.3)
    return mx(_m(y), snort(r, 0.35) * 0.4)


def thump(r, f=110):
    t = tt(0.25)
    return np.sin(TAU * f * t * (1 + 0.3 * np.exp(-t / 0.01))) * np.exp(-t / 0.05) + bp(r.standard_normal(len(t)), 200, 1600, 1) * np.exp(-t / 0.01) * 0.5


def card_draw(r):
    x = Fo.paper_slide(r, 0.35)
    flick = bp(r.standard_normal(ns(0.04)), 2000, 8000, 2) * np.exp(-tt(0.04) / 0.006) * 1.5
    return mx(_m(x), np.concatenate([np.zeros(ns(0.33)), flick]))


def lamp_puff(r):
    t = tt(0.6)
    return bp(r.standard_normal(len(t)), 300, 3000, 2) * np.clip(t / 0.01, 0, 1) * np.exp(-t / 0.12) + \
        lp(r.standard_normal(len(t)), 150) * np.exp(-t / 0.08) * 2


def gas_hiss(d, r):
    n = ns(d)
    t = np.arange(n) / SR
    return bp(r.standard_normal(n), 2500, 7000, 2) * (0.85 + 0.15 * np.sin(TAU * 0.7 * t) + 0.05 * r.standard_normal(n) ** 2 * 0)


def clock_ticktock(dur, r, rate=1.0):
    out = np.zeros(ns(dur + 0.2))
    k, t = 0, 0.0
    while t < dur:
        G._place_mono(out, Fo.wood_tap(r, 2600 if k % 2 == 0 else 2100, 0.5) * 0.6, t)
        t += 0.5 / rate
        k += 1
    return hp(out, 900, 2)


def giggle(r, n_ha=5, f0=480):
    out = np.zeros(ns(0.16 * n_ha + 0.3))
    for j in range(n_ha):
        d = r.uniform(0.08, 0.11)
        n = ns(d)
        tc = np.arange(n) / SR
        amp = np.sin(np.pi * tc / d) ** 1.5
        fr = np.full(n, f0 * (1.08 - 0.05 * j) * r.uniform(0.97, 1.03))
        G._place_mono(out, _m(G.vox(fr, G.vowel_track(n, [(0, "i"), (d, "e")]), amp, r, 1.35, breath=0.35)), j * 0.15)
    return out


def exhale(r, dur=0.7):
    t = tt(dur)
    return bp(r.standard_normal(len(t)), 300, 2500, 1) * np.clip(t / 0.08, 0, 1) * np.exp(-t / (dur * 0.4))


def wheels(dur, r):
    """wooden wagon wheels on cobbles: low rumble, iron-tyre clatter at the cobble rate, axle creaks"""
    x = lp(_m(G.rattle(dur, r, 26, heavy=True)), 2500, 2) * 0.6
    x = x[: ns(dur)] if len(x) >= ns(dur) else np.pad(x, (0, ns(dur) - len(x)))
    x += lp(colored(ns(dur), r, -1.0), 200) * 0.6
    t = 0.3
    while t < dur - 0.5:
        G._place_mono(x, _m(G.creak(0.35, r, 90, 140)) * 0.25, t)
        t += r.uniform(0.9, 1.4)
    return x


def pigeons(dur, r, density=0.35):
    """courtyard pigeons: burbled 'coo-roo' calls + the odd wing flutter"""
    out = np.zeros(ns(dur))
    t = r.uniform(0, 1.0)
    while t < dur - 1.0:
        f = r.uniform(300, 380)
        for j, (dd, ff) in enumerate(((0.22, 1.0), (0.35, 0.92), (0.2, 0.86))):
            n = ns(dd)
            tc = np.arange(n) / SR
            y = np.sin(phase(np.full(n, f * ff) * (1 + 0.03 * np.sin(TAU * 26 * tc)))) * np.sin(np.pi * tc / dd) * (0.6 + 0.4 * np.sin(TAU * 26 * tc))
            G._place_mono(out, lp(y, 900, 2), t + j * 0.27)
        t += r.exponential(1 / density) + 1.0
    return out


# ---------------------------------------------------------------- ambience beds
def _street(d, r):
    """distant street: far babble, cart clatter, faraway hooves"""
    x = lp(G.babble(d, r, 140, 1.0) * 0.04, 2500, 2)
    far = np.zeros(ns(d))
    t = r.uniform(0.5, 2)
    while t < d - 0.2:
        G._place_mono(far, clop(r, 0.4) * 0.05, t)
        t += r.uniform(0.25, 0.32)
        if r.uniform() < 0.05:
            t += 2.5
    return x + pan(lp(far, 2500, 2), -0.6)


def _bed_day(d, r):
    return G.breeze(d, r, 0.45, 0.12, 1000) + _street(d, r) + pan(pigeons(d, r) * 0.08, 0.5) + \
        pan(G.babble(d, r, 160, 1.05) * 0.05, -0.3) + pan(G.bird_chirps(d, r, 0.4, "sparrow") * 0.06, 0.6)


def _bed_golden(d, r):
    return G.breeze(d, r, 0.55, 0.15, 1100) + _street(d, r) * 0.7 + pan(pigeons(d, r, 0.25) * 0.07, 0.5) + \
        widen(G.crickets(d, r, 2) * 0.012, r, 9, 1.0)


def _bed_night(d, r):
    return G.breeze(d, r, 0.35, 0.1, 600) + widen(G.crickets(d, r, 4) * 0.05, r, 9, 1.0) + pan(gas_hiss(d, r) * 0.03, 0.35) + \
        pan(lp(G.babble(d, r, 130, 1.0), 1800) * 0.02, -0.3)


def _bed_morning(d, r):
    return G.breeze(d, r, 0.5, 0.15, 1100) + _street(d, r) + pan(pigeons(d, r, 0.4) * 0.08, 0.4) + \
        pan(G.bird_chirps(d, r, 1.0, "sparrow") * 0.1, 0.5) + pan(G.bird_chirps(d, r, 0.5, "blackbird") * 0.07, -0.5)


def _bed_kid(d, r):
    return Fo.room_tone(d, r, 80, 1200) + hp(clock_ticktock(d, r, 1.0)[: ns(d)], 1500) * 0.15


BEDS = {
    "day": (_bed_day, -24, "courtyard by day: breeze, pigeons, sparrows, crowd murmur, distant street + far hooves"),
    "golden": (_bed_golden, -25, "courtyard golden hour: breeze, pigeons, distant street, first crickets"),
    "night": (_bed_night, -23, "courtyard evening: crickets, gas-lamp hiss, low breeze, hushed crowd"),
    "morning": (_bed_morning, -24, "courtyard morning: birdsong, pigeons, street"),
    "kidroom": (_bed_kid, -28, "kid room: room tone + soft clock"),
}


def bed_cues():
    C, runs = [], []
    for n in range(1, T.NSHOTS + 1):
        s = T.shot_set(n)
        if runs and runs[-1][0] == s:
            runs[-1][2] = n
        else:
            runs.append([s, n, n])
    for i, (s, a, b) in enumerate(runs):
        xf = 0.3 if T.shot_in(a) == "dissolve" else 0.12
        t0 = max(0.0, S(a) - xf / 2)
        t1 = T.DUR if b == T.NSHOTS else T.S_end(b) + xf / 2
        gen, lvl, desc = BEDS[s]

        def g(gen=gen, d=t1 - t0, seed=700 + i, first=(a == 1), last=(b == T.NSHOTS), xf=xf):
            return fades(gen(d, rng(seed)), 0.003 if first else xf, 0.0 if last else xf), 0.0
        C.append(Cue(t0, "bed_" + s, f"{desc} (shots {a}-{b})", g, lvl, "bed", send=0.0, anchor=f"S{a}"))
    return C


def cues():
    C = bed_cues()
    R = rng(1904)
    rr = lambda: rng(int(R.integers(1 << 30)))

    def add(t, name, desc, fn, level, p=0.0, a=0.0, anchor="", send=0.1):
        C.append(Cue(t, name, desc, (lambda fn=fn, a=a: (fn(), a)), level, "event", p, None, send, anchor))

    # ---- HOOF CLOPS: one on EVERY tap frame (picture-locked key sync)
    tf = T.TAP_FRAMES
    for j, f in enumerate(tf):
        gap = min([abs(f - g) for g in tf if g != f] or [99])
        night = S(20) <= f / T.FPS < S(32)
        lvl = -9 if gap >= 4 else (-12 if gap >= 2 else -14)
        if f / T.FPS >= S(38):
            lvl = -8
        p = (0.15 if j % 2 else -0.1) + (0.05 * ((j * 7) % 5 - 2))
        add(f / T.FPS, "CLOP", f"hoof clop on tap frame {f}{' (night)' if night else ''}", lambda r=rr(), h=1.0 - 0.3 * (gap < 2): clop(r, h),
            lvl, p, a=0.0, anchor=f"TAP {f}", send=0.22 if night else 0.12)

    # ---- swishes on cuts / dissolves
    for n in range(2, T.NSHOTS + 1):
        dis = T.shot_in(n) == "dissolve"
        if dis or n in (7, 11, 13, 15, 17, 21, 23, 26, 27, 29, 34, 36, 38):
            add(S(n), "swish", f"{'dissolve' if dis else 'cut'} swish into shot {n}", lambda r=rr(), d=(0.55 if dis else 0.3): G.whoosh(d, r, 0.6 * d, 400, 2600, 0.8, 0.12, 0.2),
                -21 if dis else -25, 0.3 if n % 2 else -0.3, a=0.33 if dis else 0.18, anchor=f"S{n}", send=0.15)

    # ---- 1-11 the show
    add(S(2, 0.12), "dust", "dust puff off the cobbles under the stamping hoof", lambda r=rr(): bp(r.standard_normal(ns(0.4)), 300, 3000, 1) * np.exp(-tt(0.4) / 0.1), -20, anchor="S2+0.12")
    add(S(3, 0.05), "applause", "crowd applauds, small cheers", lambda r=rr(): cheer(r, 2.2, 4), -16, anchor="S3")
    add(S(3, 0.9), "snort", "Hans snorts smugly", lambda r=rr(): snort(r), -15, -0.2, anchor="S3+0.9")
    add(S(4, 0.1), "murmur", "packed crowd murmur swells under the wide", lambda r=rr(): fades(G.babble(2.0, r, 150, 1.05) * 0.4, 0.4, 0.6), -22, 0.2, anchor="S4")
    add(S(5, 0.1), "card", "owner holds up the '3 + 2 = ?' card (paper rustle)", lambda r=rr(): Fo.paper_rustle(r, 0.4), -18, 0.3, anchor="S5")
    t5 = [t for t in T.TAP_T if S(6) <= t < S(8)][-1]
    add(t5 + 0.15, "GASP", "crowd GASPS after the fifth tap", lambda r=rr(): gasp(r, 12), -13, anchor="last tap of five +0.15")
    add(S(8, 0.05), "chalk", "chalk squeak: fractions on the board", lambda r=rr(): chalk(r, 0.35), -17, 0.3, anchor="S8")
    add(S(9, 0.02), "paper", "calendar page flipped", lambda r=rr(): Fo.paper_rustle(r, 0.25), -17, -0.3, anchor="S9")
    add(S(10, 0.03), "board", "letter board clack", lambda r=rr(): Fo.wood_tap(r, 700, 0.8), -18, 0.2, anchor="S10")
    add(S(11, 0.02), "CHEER", "the crowds go wild: cheers + applause", lambda r=rr(): cheer(r, 1.8, 12), -12, anchor="S11")
    add(S(11, 0.35), "hats", "hats fly (cloth flaps)", lambda r=rr(): _m(Fo.cloth_snap(r)), -19, 0.4, anchor="S11+0.35")
    add(S(11, 0.6), "neigh", "Hans whinnies with the crowd", lambda r=rr(): neigh(r), -17, -0.3, anchor="S11+0.6")
    # ---- 12-17 the experts
    def steps(r):
        x = np.zeros(ns(2.0))
        for k in range(9):
            G._place_mono(x, _m(G.stroll_step(r, 0.4)) * r.uniform(0.6, 1.0), k * 0.21 + r.uniform(0, 0.03))
        return fades(x, 0.01, 0.3)
    add(S(12, 0.15), "steps", "thirteen experts file in (boots on cobbles)", lambda r=rr(): steps(r), -20, -0.2, anchor="S12")
    add(S(13, 0.08), "BOOP", "stethoscope boop + lub-dub", lambda r=rr(): boop(r), -14, anchor="S13")
    add(S(14, 0.1), "binoculars", "binocular squeak", lambda r=rr(): Fo.binocular_squeak(r), -18, 0.3, anchor="S14")
    add(W(P("trainer")), "WHIP", "circus trainer's whip CRACK (Hans doesn't flinch)", lambda r=rr(): whip(r), -9, 0.2, a=0.2, anchor="W 'trainer.'")
    add(W(P("poke")), "poke", "poke", lambda r=rr(): thump(r, 160), -18, -0.2, anchor="W 'poke'")
    add(W(P("prod")), "prod", "prod", lambda r=rr(): thump(r, 140), -18, 0.2, anchor="W 'prod'")
    add(W(P("watch")), "ruler", "measuring tape / ruler ticks", lambda r=rr(): Fo.focus_ticks(r), -20, 0.3, anchor="W 'watch'")
    add(W(P("weeks")), "snort", "Hans snorts, annoyed", lambda r=rr(): snort(r, 0.55), -14, -0.2, anchor="W 'weeks'")
    add(S(17, 0.1), "paper", "report 'NO TRICK FOUND' rustles", lambda r=rr(): Fo.paper_rustle(r, 0.5), -16, 0.2, anchor="S17")
    # ---- 18-19 the scientist
    add(W(P("buying")), "notebook", "scientist's notebook page", lambda r=rr(): Fo.paper_rustle(r, 0.3), -19, 0.3, anchor="W 'buying'")
    # ---- 20-27 the evening TEST
    add(S(20, 0.05), "lamp", "gas lamp lit: ignition puff", lambda r=rr(): lamp_puff(r), -17, 0.35, anchor="S20")
    add(S(20, 0.05), "gas", "gas-lamp hiss swells in", lambda r=rr(): fades(gas_hiss(2.0, r), 0.3, 0.8), -24, 0.35, anchor="S20")
    add(S(20, 0.8), "HAT", "top hat of number cards thumps onto the table", lambda r=rr(): thump(r, 95), -13, anchor="S20+0.8")
    tt0 = [t for t in T.TAP_T if t >= S(23)][0]
    add(S(20, 0.2), "ticktock", "courtyard clock tick-tock until the tapping starts", lambda r=rr(), d=tt0 - S(20, 0.2) - 0.2: clock_ticktock(d, r, 1.0), -22, -0.4, anchor="S20 -> first test tap")
    add(W(P("number")), "CARD", "card drawn from the hat", lambda r=rr(): card_draw(r), -14, 0.2, anchor="W 'number'")
    add(S(22, 0.2), "chest", "card pressed to his chest (cloth pat)", lambda r=rr(): thump(r, 180) * 0.5 + Fo.rustle(0.25, r, 0.6)[: ns(0.25)], -19, anchor="S22+0.2")
    add(S(24, 0.05), "murmur", "lamplit crowd leans in (hushed murmur)", lambda r=rr(): fades(lp(G.babble(2.5, r, 140, 1.0), 2000) * 0.4, 0.3, 0.8), -23, -0.3, anchor="S24")
    for k, t in enumerate([t for t in T.TAP_T if S(26) <= t < S(27)]):
        if k % 3 == 0:
            add(t + 0.005, "sparks", "sparks off the horseshoe", lambda r=rr(): Fo.grains(0.2, r, 120, 3000, 9000), -22, 0.3, anchor="TAP (shot 26)")
    add(S(27, 0.2), "baffled", "crowd baffled murmur", lambda r=rr(): fades(G.babble(1.0, r, 150, 1.0) * 0.4, 0.2, 0.3), -22, 0.3, anchor="S27")
    # ---- 28-31 the reveal
    add(S(29, 0.3), "chalk", "chalk arrows drawn at the eyebrows", lambda r=rr(): chalk(r, 0.5), -18, 0.3, anchor="S29+0.3")
    add(W(P("relaxed")), "exhale", "the owner exhales", lambda r=rr(): exhale(r), -17, -0.2, anchor="W 'relaxed'")
    # ---- 32 kid cutaway
    add(S(32, 0.5), "giggle", "blindfolded kid giggles", lambda r=rr(): giggle(r, 5), -15, 0.2, anchor="S32+0.5")
    add(W(P("cold"), 0.3), "giggle", "kid giggles again", lambda r=rr(): giggle(r, 4, 520), -16, -0.2, anchor="W 'cold'+0.3")
    add(W(P("playing")), "bump", "kid bumps into a chair", lambda r=rr(): Fo.wood_tap(r, 300, 0.8), -18, 0.3, anchor="W 'playing'")
    # ---- 33-36 results, plaque, blinkers
    add(S(33, 0.2), "chalk", "chalking the results 'KNEW 89%'", lambda r=rr(): chalk(r, 0.6), -17, 0.2, anchor="S33+0.2")
    add(W(P("percent")), "chalk", "chalk underline", lambda r=rr(): chalk(r, 0.3), -18, 0.2, anchor="W 'percent'")
    add(S(34, 0.2), "chalk", "'6%' circled hard", lambda r=rr(): chalk(r, 0.7), -16, -0.2, anchor="S34+0.2")
    add(S(36, 0.35), "snort", "Hans snorts in his blinkers", lambda r=rr(): snort(r), -15, -0.2, anchor="S36+0.35")
    add(S(36, 0.9), "screen", "the asker slides behind a screen", lambda r=rr(): Fo.briefcase_slide(r, 0.5), -19, 0.3, anchor="S36+0.9")
    # ---- 37-38 the tour
    add(S(37, 0.25), "neigh", "Hans whinnies as he's loaded onto the wagon", lambda r=rr(): neigh(r), -16, -0.3, anchor="S37+0.25")
    add(S(37, 0.7), "wheels", "WORLD TOUR wagon wheels roll on the cobbles", lambda r=rr(), d=S(38) - S(37, 0.7) + 0.3: fades(wheels(d, r), 0.3, 0.3), -19, 0.2, anchor="S37+0.7")
    add(S(38, 0.05), "CHEER", "a new crowd cheers + applauds to the end", lambda r=rr(), d=T.DUR - S(38): cheer(r, d + 0.2, 10), -15, anchor="S38 -> end")
    return C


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
        c.measured = (momentary_max(x) if c.kind == "event" else integrated(x)) - v_ref
        t0 = c.t - anchor
        place(out, x, t0)
        if c.send > 0:
            G._place_mono(send, c.send * x.mean(0), t0)
    room = make_ir(0.8, 77, pre=0.008, hf=1.6)
    out += 0.5 * convolve_st(send, room)[:, :N]
    return hp(out, 25, 2), C

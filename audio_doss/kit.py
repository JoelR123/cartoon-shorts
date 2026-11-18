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

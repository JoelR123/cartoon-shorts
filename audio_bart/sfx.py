# Every sound effect + ambience bed of BLACK BART (46.6 s cut) as a cue table keyed to bart_words.json and the
# story.ts shots (W = word start, WF = word picture frame, S = shot start), rendered into one stereo SFX stem.
# Beds follow each shot's story.ts set + light (road golden/day, city golden, laundry interior).
# Level convention: EVENT level = max momentary loudness in LU vs the voice stem; BED level = integrated vs the voice.
import numpy as np
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, pan, place, fades, make_ir, convolve_st, momentary_max, integrated,
                 modal, phase)
import sfx_gen as G
import foley as Fo
import timeline as T
from kit import Cue, mx, clop, snort, thump, neigh, wheels, clock_ticktock


def U(x):
    return np.asarray(x[0] if isinstance(x, tuple) else x, float)


def _m(x):
    x = U(x)
    return x.mean(0) if x.ndim == 2 else x


N = T.N
FPS = T.FPS
W, S, WF, P = T.W, T.S, T.WF, T.P
TAU = 2 * np.pi


def st2(x):
    x = U(x)
    return pan(x, 0.0) if x.ndim == 1 else x


def SM(*xs):
    xs = [st2(x) for x in xs]
    n = max(x.shape[1] for x in xs)
    return sum(np.pad(x, ((0, 0), (0, n - x.shape[1]))) for x in xs)


def rms(x):
    return float(np.sqrt(np.mean(np.asarray(x) ** 2) + 1e-18))


def mono_at(buf, x, t):
    G._place_mono(buf, x, t)


# ---------------------------------------------------------------- generators: wind / grass / dust
def rumble(dur, r, level=1.0):
    n = ns(dur)
    x = lp(r.standard_normal(n), 90, 2)
    mod = 0.6 + 0.4 * lp(r.standard_normal(n), 0.4, 1) / 0.02
    return x * np.clip(mod, 0.2, 1.6) * level


def dry_grass(d, r, level=1.0):
    """wind through dry grass: slow swells of band-limited hiss (3-7 kHz) with a fine stalk-rustle grain, stereo-drifting"""
    n = ns(d)
    out = np.zeros((2, n))
    k = max(2, int(d / 2.6))
    for _ in range(k):
        L = r.uniform(2.0, 4.2)
        m = ns(L)
        t = np.arange(m) / SR
        e = np.sin(np.pi * t / L) ** 2
        hiss = bp(r.standard_normal(m), r.uniform(2800, 4200), r.uniform(6500, 9000), 1) * e
        grain = bp(r.standard_normal(m), 1200, 5000, 1) * e * (0.5 + 0.5 * np.sign(lp(r.standard_normal(m), 40, 1))) * 0.6
        place(out, pan((hiss + grain) * r.uniform(0.7, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0, max(0.01, d - L)))
    return out * level


def gusts(d, r, per_min=7, bright=1.0):
    n = ns(d)
    out = np.zeros((2, n))
    k = max(2, int(per_min * d / 60))
    for _ in range(k):
        L = r.uniform(2.2, 4.5)
        m = ns(L)
        t = np.arange(m) / SR
        e = np.sin(np.pi * t / L) ** 2
        c = r.uniform(300, 700) * bright
        g = bp(r.standard_normal(m), c, c * 3.2, 2) * e
        g += 0.35 * bp(r.standard_normal(m), c * 2.5, c * 5, 1) * e ** 2
        place(out, pan(g * r.uniform(0.7, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0, max(0.01, d - L)))
    return out


def dust_hiss(d, r):
    n = ns(d)
    return bp(r.standard_normal(n), 2500, 7000, 1) * (0.5 + 0.5 * lp(r.standard_normal(n), 0.5, 1) / 0.02).clip(0.2, 1.4)


def gravel_crunch(r, hard=1.0):
    n = ns(0.16)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for _ in range(int(r.integers(7, 14))):
        p = int(r.uniform(0, 0.09) * SR)
        m = ns(r.uniform(0.002, 0.006))
        e = np.exp(-np.arange(m) / (m / 3))
        y[p:p + m] += r.standard_normal(m) * e * r.uniform(0.2, 1.0)
    y = bp(y, 1200, 7500, 1)
    y += 0.5 * bp(r.standard_normal(n), 500, 2500, 1) * np.exp(-t / 0.05)
    return y * hard


# ---------------------------------------------------------------- horses, harness, coach
def hoof_dirt(r, hard=1.0):
    """iron-shod hoof on packed dirt: dull thud + shoe clink + grit; every one different"""
    n = ns(0.2)
    t = np.arange(n) / SR
    th = np.sin(TAU * r.uniform(80, 120) * t * (1 + 0.3 * np.exp(-t / 0.01))) * np.exp(-t / 0.04)
    body = bp(r.standard_normal(n), 250, 1300, 1) * np.exp(-t / r.uniform(0.012, 0.02)) * 0.9
    grit = bp(r.standard_normal(n), 1500, 6500, 1) * np.exp(-t / 0.01) * 0.3 * hard
    clk = modal(0.2, [(r.uniform(2800, 3600), 0.25 * hard, 0.015)], r)[:n]
    return fades((th + body + grit + clk) * np.clip(t / 0.0006, 0, 1), 0.0003, 0.03)


def harness_jingle(r, dur=0.3, level=1.0):
    out = np.zeros(ns(dur + 0.2))
    for _ in range(int(r.integers(3, 8))):
        mono_at(out, G.clink(r, r.uniform(3200, 6800), 0.1) * r.uniform(0.25, 0.8) * level, r.uniform(0, dur))
    return out


def trot(dur, r, stride=0.37):
    """a four-horse team at a trot: each horse its own cadence, diagonal hoof pairs, harness jingle on every stride"""
    out = np.zeros((2, ns(dur + 0.3)))
    for h in range(4):
        t = r.uniform(0, stride)
        p = (-0.45, -0.15, 0.15, 0.45)[h]
        g = r.uniform(0.7, 1.0)
        sh = stride * (1 + 0.03 * h)
        while t < dur:
            place(out, pan(hoof_dirt(r, r.uniform(0.6, 1.0)), p + r.uniform(-0.05, 0.05)), t, g)
            place(out, pan(hoof_dirt(r, 0.5), p), t + 0.04 + r.uniform(0, 0.01), g * 0.6)
            if r.uniform() < 0.7:
                place(out, pan(harness_jingle(r, 0.18, 0.5), p * 0.6), t + r.uniform(0, 0.05), 0.6)
            t += sh * r.uniform(0.96, 1.05)
    return out


def coach_rolling(dur, r):
    """a Concord coach rolling on a dirt road: wheel rumble, iron-tyre rattle, leather thoroughbrace creaks, wood knocks + the team trotting"""
    n = ns(dur)
    x = lp(r.standard_normal(n), 170, 2) * (0.7 + 0.3 * lp(r.standard_normal(n), 3, 1) / 0.03).clip(0.3, 1.4)
    rat = _m(G.rattle(dur, r, 22, heavy=True))
    rat = np.pad(rat, (0, max(0, n - len(rat))))[:n]
    x = x * 1.4 + lp(rat, 2200, 2) * 0.5
    t = 0.2
    while t < dur - 0.3:
        mono_at(x, _m(G.creak(0.4, r, r.uniform(80, 120), r.uniform(130, 190))) * 5.0, t)
        t += r.uniform(0.45, 0.9)
    t = 0.1
    while t < dur - 0.2:
        mono_at(x, Fo.wood_tap(r, r.uniform(500, 800), 0.8) * 0.5, t)
        t += r.uniform(0.34, 0.5)
    y = SM(x * 0.9, trot(dur, r) * 0.9)
    return fades(y[:, :n], 0.12, 0.25)


def horses_idle(dur, r):
    """a stopped team: snorts, hoof shifts, harness jingles, a tail swish"""
    out = np.zeros((2, ns(dur + 0.3)))
    t = r.uniform(0.0, 0.25)
    while t < dur - 0.2:
        c = r.uniform()
        p = r.uniform(-0.7, 0.7)
        if c < 0.35:
            place(out, pan(snort(r, r.uniform(0.35, 0.55)) * 0.9, p), t)
        elif c < 0.7:
            place(out, pan(harness_jingle(r, 0.35, 0.8), p), t)
        else:
            place(out, pan(hoof_dirt(r, 0.6) * 0.8, p), t)
        t += r.uniform(0.25, 0.6)
    return out


def hoof_walk(dur, r, gap=0.62):
    out = np.zeros((2, ns(dur + 0.3)))
    for h in range(2):
        t = r.uniform(0, gap)
        while t < dur:
            place(out, pan(hoof_dirt(r, 0.5), (-0.3, 0.3)[h]), t, 0.8)
            t += gap * r.uniform(0.95, 1.06)
    return out


# ---------------------------------------------------------------- guns
def shotgun_cock(r):
    """hammer cocked back: three ratchet ticks then the bright clack; anchor = the final clack"""
    pre = 0.28
    n = ns(pre + 0.3)
    y = np.zeros(n)
    for k in range(3):
        mono_at(y, modal(0.05, [(r.uniform(2400, 3200), 0.4, 0.01)], r), 0.05 + k * 0.06)
    d = ns(pre)
    t = np.arange(ns(0.3)) / SR
    clack = modal(0.3, [(r.uniform(1500, 1900), 1.0, 0.03), (r.uniform(3100, 3500), 0.7, 0.02), (r.uniform(5200, 6200), 0.3, 0.012)], r)[:len(t)]
    clack += bp(r.standard_normal(len(t)), 1500, 9000, 1) * np.exp(-t / 0.004) * 0.9
    clack += np.sin(TAU * 140 * t) * np.exp(-t / 0.03) * 0.4
    y[d:d + len(t)] += clack[: n - d]
    return y, pre


def shotgun_break(r):
    """latch lever click, hinge squeak, barrels drop open with a hollow knock; anchor = the latch click"""
    n = ns(0.8)
    y = np.zeros(n)
    t = np.arange(n) / SR
    lat = modal(0.1, [(r.uniform(2200, 2800), 1.0, 0.02), (r.uniform(4200, 5000), 0.5, 0.012)], r)
    y[:len(lat)] += lat * 0.9
    sq = ns(0.3)
    tq = np.arange(sq) / SR
    f = 1500 + 900 * tq / 0.3 + 40 * np.sin(TAU * 38 * tq)
    sqk = np.sin(phase(f)) * (0.6 + 0.4 * np.sign(np.sin(TAU * 52 * tq))) * np.clip(tq / 0.02, 0, 1) * np.clip((0.3 - tq) / 0.06, 0, 1)
    y[ns(0.05):ns(0.05) + sq] += sqk * 0.18
    kn = ns(0.25)
    tk = np.arange(kn) / SR
    knock = np.sin(TAU * 170 * tk * (1 + 0.3 * np.exp(-tk / 0.01))) * np.exp(-tk / 0.05) + bp(r.standard_normal(kn), 500, 3500, 1) * np.exp(-tk / 0.008) * 0.8
    y[ns(0.34):ns(0.34) + kn] += knock * 0.9
    return y, 0.0


def empty_click(r):
    """hammer falls on an empty chamber: dry flat 'click', then a thinner second one"""
    n = ns(0.5)
    y = np.zeros(n)
    for dt, g in ((0.0, 1.0), (0.2, 0.7)):
        k = ns(0.03)
        tk = np.arange(k) / SR
        c = bp(r.standard_normal(k), 1800, 8000, 1) * np.exp(-tk / 0.002) + modal(0.03, [(r.uniform(2000, 2600), 0.5, 0.006)], r)[:k] * 0.8
        y[ns(dt):ns(dt) + k] += c * g
    return y


def rifle_big(r):
    """one big rifle shot in the foothills: supersonic crack + blast + chest thump, then canyon slap echoes"""
    n = ns(2.4)
    t = np.arange(n) / SR
    crack = bp(r.standard_normal(n), 1800, 9500, 1) * np.exp(-t / 0.003) * 1.9
    blast = lp(r.standard_normal(n), 1000, 2) * np.exp(-t / 0.045) * 1.6
    body = np.sin(TAU * np.cumsum(60 + 90 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.14) * 1.5
    y = crack + blast + body
    for d, g, c in ((0.16, 0.5, 2200), (0.38, 0.34, 1600), (0.74, 0.2, 1100), (1.25, 0.1, 800)):
        k = ns(d)
        e = lp(r.standard_normal(n - k), c, 2) * np.exp(-np.arange(n - k) / SR / 0.1)
        y[k:] += e * g * 1.4
    return lp(y, 14000, 1)


def ricochet(r):
    """bullet whines off the boulder: noise tick then a falling zing"""
    n = ns(1.0)
    t = np.arange(n) / SR
    f = 3600 * np.exp(-t / 0.22) + 700
    zing = np.sin(phase(f)) * np.exp(-t / 0.22) * (0.5 + 0.5 * np.sin(TAU * 31 * t)) ** 0.5 * 0.5
    tick_ = bp(r.standard_normal(n), 2500, 9000, 1) * np.exp(-t / 0.006) * 0.9
    ring = modal(1.0, [(r.uniform(1800, 2300), 0.3, 0.25)], r)[:n]
    return zing + tick_ + ring * 0.3


def box_thud(r):
    """heavy iron-banded strongbox dropped onto the road: low thud, iron clank, dust puff"""
    n = ns(0.9)
    t = np.arange(n) / SR
    y = np.zeros(n)
    th = thump(r, 50)
    y[:len(th)] += th * 1.4
    y += np.sin(TAU * 78 * t * (1 + 0.25 * np.exp(-t / 0.02))) * np.exp(-t / 0.08) * 0.6
    clank = modal(0.6, [(r.uniform(520, 640), 0.5, 0.09), (r.uniform(1450, 1700), 0.35, 0.06), (r.uniform(2900, 3400), 0.2, 0.03)], r)[:n]
    clank = np.pad(clank, (0, n - len(clank)))
    clank = np.pad(clank, (0, n - len(clank)))
    y += clank * 0.9 * np.clip((t - 0.012) / 0.001, 0, 1)
    y += lp(dust_hiss(0.9, r)[:n], 4000) * np.exp(-t / 0.2) * 0.3 * (t > 0.03)
    return y


# ---------------------------------------------------------------- paper / quill / cloth / ledger
def quill_scratch(dur, r):
    """a quill pen scratching a signature: short rasping strokes with tiny pauses"""
    n = ns(dur)
    y = np.zeros(n)
    t = 0.0
    while t < dur - 0.1:
        L = r.uniform(0.05, 0.16)
        m = ns(L)
        tm = np.arange(m) / SR
        e = np.sin(np.pi * tm / L) ** 0.8
        nz = bp(r.standard_normal(m), r.uniform(2200, 3200), r.uniform(7000, 9500), 2)
        grain = 0.5 + 0.5 * np.sign(np.sin(TAU * r.uniform(110, 260) * tm))
        s = nz * e * grain * r.uniform(0.6, 1.0)
        i = ns(t)
        y[i:i + m] += s[: n - i]
        t += L + r.uniform(0.015, 0.07)
    return y


def card_pop(r):
    n = ns(0.3)
    t = np.arange(n) / SR
    return (np.sin(phase(900 + 700 * np.exp(-t / 0.03))) * np.exp(-t / 0.05) * 0.8 + modal(0.3, [(2600, 0.5, 0.1)], r)[:n] * 0.3 +
            bp(r.standard_normal(n), 1500, 6000, 1) * np.exp(-t / 0.006) * 0.4)


def poem_pin(r):
    """folded paper unfolded + pinned to the stump with a tack"""
    x = _m(Fo.paper_rustle(r, 0.7))
    n = len(x)
    k = ns(0.5)
    tk = Fo.wood_tap(r, 2200, 0.6) * 0.9
    y = np.pad(x, (0, ns(0.2)))
    y[k:k + len(tk)] += tk
    return y


def page_turn(r):
    """a heavy ledger page lifted and flipped: swish, flap, settle"""
    sw = bp(r.standard_normal(ns(0.3)), 500, 5500, 1) * np.sin(np.pi * np.arange(ns(0.3)) / ns(0.3)) ** 2 * 0.7
    y = np.zeros(ns(0.7))
    y[:len(sw)] += sw
    fl = bp(r.standard_normal(ns(0.1)), 300, 2200, 1) * np.exp(-np.arange(ns(0.1)) / SR / 0.025) * 1.0
    y[ns(0.26):ns(0.26) + len(fl)] += fl
    return y


def cloth_flutter(r, dur=0.8):
    """a handkerchief fluttering down: soft cloth snap, whispery flaps slowing, a faint landing pat"""
    n = ns(dur)
    t = np.arange(n) / SR
    am = (0.55 + 0.45 * np.sin(TAU * (11 - 7 * t / dur) * t)) * np.exp(-t / (dur * 0.55))
    y = bp(r.standard_normal(n), 300, 3200, 1) * am * 0.5
    sn = _m(Fo.cloth_snap(r))
    y[:len(sn)] += sn * 0.5
    k = ns(dur - 0.12)
    pat = lp(r.standard_normal(ns(0.1)), 500, 2) * np.exp(-np.arange(ns(0.1)) / SR / 0.025) * 0.6
    y[k:k + len(pat)] += pat[: n - k]
    return y


def magnifier_ding(r):
    d = _m(Fo.ding(r, 2093.0))
    k = ns(0.02)
    tk = G.clink(r, 4600, 0.1)
    y = np.pad(d, (0, 0))
    y[:len(tk)] += tk * 0.5
    return y


def cane_taps(dur, r, gap=0.6):
    out = np.zeros(ns(dur + 0.3))
    t = 0.1
    while t < dur:
        mono_at(out, Fo.wood_tap(r, r.uniform(1300, 1700), 0.7) * 0.9, t)
        mono_at(out, _m(G.stroll_step(r, 0.3)) * 0.5, t + gap * 0.5)
        t += gap * r.uniform(0.96, 1.04)
    return out


def run_steps(dur, r):
    """a man running flat out on dry dirt and grass: quick leather boots, scuffs, harder at the start, cadence speeding"""
    out = np.zeros((2, ns(dur + 0.4)))
    t, k = 0.0, 0
    while t < dur:
        x = mx(_m(G.boot(r, r.uniform(0.5, 0.9))) * 0.9, gravel_crunch(r, 0.6), lp(_m(Fo.rustle(0.2, r, 0.8)), 3000) * 0.2)
        place(out, pan(x * r.uniform(0.7, 1.0), 0.15 * (-1) ** k + 0.25 * (t / dur)), t)
        t += 0.23 - 0.04 * t / dur + r.uniform(-0.01, 0.01)
        k += 1
    return out


def steps_city(dur, r, gap=0.5):
    out = np.zeros(ns(dur + 0.4))
    t = r.uniform(0, 0.2)
    while t < dur:
        mono_at(out, _m(G.stroll_step(r, 0.3)) * 0.9, t)
        t += gap * r.uniform(0.96, 1.05)
    return out


# ---------------------------------------------------------------- v2 detail foley (every visible action gets its own layered sound)
def leather_squeak(r):
    """thoroughbrace leather strap flexing: short stick-slip squeak"""
    x = _m(G.creak(r.uniform(0.16, 0.3), r, r.uniform(240, 300), r.uniform(330, 430)))
    return hp(x, 350, 2) * 3.0


def brake_squeal(r, dur=0.95):
    """iron brake shoe on an iron tyre: screechy falling tone with chatter + grit"""
    n = ns(dur)
    t = np.arange(n) / SR
    f = (2550 - 650 * (t / dur) ** 1.3) * (1 + 0.012 * np.sin(TAU * 23 * t) + 0.004 * lp(r.standard_normal(n), 60) / 0.05)
    ph = phase(f)
    chat = 0.6 + 0.4 * np.sign(np.sin(TAU * 31 * t))
    tone = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * chat
    grit = bp(r.standard_normal(n), 2000, 9000, 1) * 0.5
    e = np.clip(t / 0.05, 0, 1) * np.clip((dur - t) / 0.2, 0, 1)
    return (tone * 0.35 + grit) * e + _m(G.creak(dur, r, 70, 100)) * 0.8


def body_rock(r):
    """the coach body rocking forward on its straps then back: two big wood + leather groans"""
    y = np.zeros(ns(1.2))
    mono_at(y, _m(G.creak(0.45, r, 60, 95)) * 4.0, 0.0)
    mono_at(y, _m(G.creak(0.4, r, 95, 70)) * 3.0, 0.5)
    mono_at(y, leather_squeak(r) * 0.6, 0.25)
    return y


def twig_snap(r, big=1.0):
    n = ns(0.12)
    t = np.arange(n) / SR
    y = bp(r.standard_normal(n), 1500, 9000, 1) * np.exp(-t / 0.004) * 1.4
    y += modal(0.12, [(r.uniform(900, 1500), 0.6, 0.012), (r.uniform(2500, 3500), 0.4, 0.008)], r)[:n]
    if big > 0.7:
        k = ns(r.uniform(0.015, 0.03))
        y[k:] += 0.6 * y[: n - k]
    return y * big


def bush_rustle(r, dur=0.9):
    """a bush shoved aside: leafy rustle swell + dry leaf crackle + two twig snaps"""
    y = _m(Fo.rustle(dur, r, 1.2, 900, 9000)) * 1.0
    y = np.pad(y, (0, ns(0.3)))
    lv = _m(Fo.leaves(dur, r))
    y[:len(lv)] += lv[: len(y)] * 0.8
    cr = Fo.grains(dur, r, 260, 2500, 10000, (0.0008, 0.003))
    y[:len(cr)] += _m(cr)[: len(y)] * 0.7
    mono_at(y, twig_snap(r, 1.0) * 0.8, r.uniform(0.08, 0.2))
    mono_at(y, twig_snap(r, 0.6) * 0.6, r.uniform(0.35, 0.6))
    return y


def spur_jingle(r):
    y = np.zeros(ns(0.4))
    for k in range(int(r.integers(2, 4))):
        mono_at(y, G.clink(r, r.uniform(4200, 6400), 0.16) * r.uniform(0.5, 1.0), k * r.uniform(0.03, 0.06))
    return y


def dirt_step(r, hard=0.8):
    return mx(_m(G.boot(r, hard)) * 0.8, gravel_crunch(r, 0.7))


def cloth_swish(r, dur=0.35, lo=500, hi=6000):
    sw = _m(G.whoosh(dur, r, dur * 0.55, lo, hi * 0.6, 0.6, 0.06, 0.4))
    rs = _m(Fo.rustle(dur, r, 0.8, lo, hi))
    return mx(sw * 0.7, rs)


def hammer_click(r, f=2600):
    n = ns(0.12)
    t = np.arange(n) / SR
    c = modal(0.12, [(f * r.uniform(0.95, 1.05), 1.0, 0.012), (f * 1.9, 0.6, 0.008), (f * 3.1, 0.3, 0.005)], r)[:n]
    return c + bp(r.standard_normal(n), 2500, 11000, 1) * np.exp(-t / 0.0015) * 1.2


def double_cock(r):
    """side-by-side coach gun: both hammers thumbed back, 'click-CLACK'; anchor = the second hammer"""
    y = np.zeros(ns(0.4))
    mono_at(y, hammer_click(r, 2300) * 0.75, 0.0)
    mono_at(y, hammer_click(r, 2000), 0.13)
    mono_at(y, _m(G.rattle(0.06, r, 80)) * 0.15, 0.135)
    return y, 0.13


def squeak(r, f0=850, f1=1900, dur=0.16):
    """rubbery cartoon 'eep' squeak (startle), no voice"""
    t = tt(dur)
    f = f0 * (f1 / f0) ** ((t / dur) ** 0.6)
    ph = phase(f)
    y = (np.sin(ph) + 0.25 * np.sign(np.sin(ph)) * 0.4) * np.sin(np.pi * t / dur) ** 0.6
    return fades(lp(y, 6000), 0.005, 0.03)


def coin_jingle(r, dur=0.6, k=16):
    y = np.zeros(ns(dur + 0.3))
    for j in range(k):
        tj = dur * (j / k) ** 1.6 + r.uniform(0, 0.03)
        mono_at(y, G.clink(r, r.uniform(2600, 7200), 0.14) * r.uniform(0.3, 1.0) * (1 - 0.5 * j / k), tj)
    return y


def dust_puff(r, dur=0.6):
    n = ns(dur)
    t = np.arange(n) / SR
    e = np.clip(t / 0.01, 0, 1) * np.exp(-t / (dur * 0.3))
    return bp(r.standard_normal(n), 250, 4500, 1) * e + hp(r.standard_normal(n), 4000) * e ** 2 * 0.3


def box_land(r):
    """strongbox lands: THUD + iron clank + coins jingle inside + one small bounce + a dust puff"""
    y = np.pad(box_thud(r), (0, ns(0.6)))
    mono_at(y, coin_jingle(r, 0.55, 18) * 0.45, 0.02)
    mono_at(y, box_thud(r) * 0.35, 0.2)
    mono_at(y, coin_jingle(r, 0.3, 7) * 0.25, 0.21)
    mono_at(y, dust_puff(r, 0.7) * 0.45, 0.03)
    return y


def heave(r):
    """grunt-free heave: a fat airy whoosh as the box leaves the roof + a strap creak"""
    sw = _m(G.whoosh(0.55, r, 0.32, 180, 1500, 0.9, 0.1, 0.25))
    y = np.pad(sw, (0, ns(0.2)))
    mono_at(y, leather_squeak(r) * 0.3, 0.02)
    mono_at(y, G.clink(r, 1800, 0.1) * 0.3, 0.05)
    return y


def tack_push(r):
    """thumb tack pushed into the wooden stump: tiny metal tick + soft press thunk"""
    y = np.zeros(ns(0.25))
    mono_at(y, G.clink(r, r.uniform(5200, 6400), 0.05) * 0.5, 0.0)
    mono_at(y, Fo.wood_tap(r, r.uniform(700, 900), 0.9) * 0.9, 0.012)
    return y


def quill_flourish(dur, r):
    y = np.pad(quill_scratch(dur, r), (0, ns(0.3)))
    fl = bp(r.standard_normal(ns(0.12)), 3000, 10000, 1) * np.sin(np.pi * np.arange(ns(0.12)) / ns(0.12)) * 1.2
    mono_at(y, fl, dur - 0.05)
    mono_at(y, Fo.wood_tap(r, 2500, 0.6) * 0.35, dur + 0.08)
    return y


def fist_slam(r):
    """fist slammed on a wooden counter: thick thump + wood boom + desk items jump (inkwell, pen, bell)"""
    y = np.zeros(ns(0.9))
    mono_at(y, thump(r, 85) * 1.6, 0.0)
    mono_at(y, Fo.wood_tap(r, r.uniform(240, 320), 1.0) * 1.2, 0.0)
    mono_at(y, G.clink(r, 2900, 0.14) * 0.4, 0.04)
    mono_at(y, Fo.wood_tap(r, 1800, 0.8) * 0.4, 0.07)
    mono_at(y, _m(Fo.ding(r, 3300)) * 0.12, 0.05)
    return y


def paper_flurry(r, dur=1.1):
    y = np.zeros(ns(dur + 0.5))
    for k in range(6):
        mono_at(y, _m(Fo.paper_rustle(r, r.uniform(0.25, 0.5))) * r.uniform(0.5, 1.0), r.uniform(0, dur * 0.7))
    for k in range(4):
        mono_at(y, _m(G.flag_flutter(0.25, r)) * 0.5, r.uniform(0.05, dur * 0.8))
    return y


def wind_gust(r, dur=1.3):
    n = ns(dur)
    t = np.arange(n) / SR
    e = np.sin(np.pi * t / dur) ** 1.5
    return (bp(r.standard_normal(n), 300, 1600, 2) + 0.4 * bp(r.standard_normal(n), 1500, 6000, 1)) * e


def paper_flap(r, dur=0.8):
    x = _m(G.flag_flutter(dur, r))
    return mx(x, _m(Fo.paper_rustle(r, dur * 0.7)) * 0.6)


def lever_rack(r):
    """Winchester lever racked: lever down (slide + clack), bolt rides back, lever up (heavier CLACK); anchor = first clack"""
    y = np.zeros(ns(0.55))
    sl = bp(r.standard_normal(ns(0.07)), 1500, 7000, 1) * np.sin(np.pi * np.arange(ns(0.07)) / ns(0.07)) * 0.5
    mono_at(y, sl, 0.0)
    mono_at(y, hammer_click(r, 1700) * 0.9, 0.06)
    mono_at(y, sl * 0.8, 0.15)
    mono_at(y, hammer_click(r, 1400) * 1.1, 0.22)
    mono_at(y, _m(G.rattle(0.08, r, 70)) * 0.2, 0.23)
    return y, 0.06


def hat_whoop(r, dur=0.75):
    """derby spun off by the bullet: whirling 'whoop-whoop' whoosh + tiny whistle, then a soft landing pat"""
    n = ns(dur)
    t = np.arange(n) / SR
    am = 0.35 + 0.65 * np.sin(TAU * (9 - 4 * t / dur) * t) ** 2
    e = np.clip(t / 0.03, 0, 1) * np.clip((dur - t) / 0.2, 0, 1)
    air = bp(r.standard_normal(n), 500, 4000, 1) * am * e
    wh = np.sin(phase(900 + 500 * np.sin(TAU * (9 - 4 * t / dur) * t))) * e * 0.07
    y = np.pad(air + wh, (0, ns(0.3)))
    mono_at(y, lp(r.standard_normal(ns(0.08)), 700) * np.exp(-np.arange(ns(0.08)) / SR / 0.02) * 0.8, dur + 0.05)
    return y


def wing_flush(r, dur=0.9, k=4):
    """a few birds flushed from the brush: fast wing-flap bursts flying off"""
    out = np.zeros((2, ns(dur + 0.4)))
    for j in range(k):
        n = ns(r.uniform(0.5, dur))
        t = np.arange(n) / SR
        am = (0.5 + 0.5 * np.sign(np.sin(TAU * r.uniform(14, 20) * t))) * np.exp(-t / (n / SR * 0.6))
        x = bp(r.standard_normal(n), 400, 3500, 1) * am
        place(out, pan(x, r.uniform(-0.8, 0.8)), r.uniform(0, 0.2), r.uniform(0.5, 1.0))
    return out


def breath_whoosh(r):
    """heavy breathing-like puff (no voice): a short filtered air rush"""
    n = ns(0.26)
    t = np.arange(n) / SR
    e = np.sin(np.pi * t / 0.26) ** 2
    return bp(r.standard_normal(n), 500, 2600, 1) * e


def glass_slide(r, dur=0.5):
    """magnifier slid across the counter: glassy hiss + faint squeak"""
    x = hp(_m(Fo.paper_slide(r, dur)), 2500)
    t = tt(dur)
    sq = np.sin(phase(np.full(len(t), r.uniform(2600, 3200)) * (1 + 0.02 * np.sin(TAU * 9 * t)))) * np.sin(np.pi * t / dur) ** 3 * 0.08
    return x + sq


def reveal_sting(r):
    """bright clue sting: little bell chord + sparkle"""
    y = np.zeros(ns(1.6))
    for k, f in enumerate((2093.0, 2637.0, 3136.0, 4186.0)):
        mono_at(y, _m(Fo.ding(r, f)) * (0.6 - 0.08 * k), 0.035 * k)
    sp = _m(Fo.sparkle(r, 0.7, 8))
    mono_at(y, sp * 0.5, 0.05)
    return y


def board_step(r, hard=0.8):
    """shoe on a wooden boardwalk: heel knock + hollow plank boom + scuff"""
    return mx(_m(G.boot(r, hard)) * 0.6, Fo.wood_tap(r, r.uniform(170, 260), hard) * 0.9,
              Fo.wood_tap(r, r.uniform(700, 1000), 0.5) * 0.25)


def door_bell(r, dur=0.6):
    """shop door bell on a spring: three quick clapper strikes + jangle"""
    y = np.zeros(ns(dur + 1.0))
    f = r.uniform(2500, 3300)
    for k in range(int(r.integers(2, 5))):
        mono_at(y, modal(0.8, [(f, 1.0, 0.25), (f * 2.7, 0.4, 0.09), (f * 1.5, 0.2, 0.15)], r) * (0.9 - 0.2 * k), k * r.uniform(0.05, 0.09))
    return y


def counter_tick(r, f=3000.0):
    n = ns(0.05)
    t = np.arange(n) / SR
    return modal(0.05, [(f, 1.0, 0.004), (f * 1.6, 0.5, 0.003)], r)[:n] + bp(r.standard_normal(n), 3000, 11000, 1) * np.exp(-t / 0.0012)


def mmhm(r):
    """closed-mouth 'mm-hm' as a soft hummed tone accent (no words): two nasal hums, up then down"""
    y = np.zeros(ns(0.6))
    for t0, d, f0, f1 in ((0.0, 0.17, 175, 205), (0.24, 0.24, 215, 165)):
        n = ns(d)
        t = np.arange(n) / SR
        f = f0 + (f1 - f0) * t / d
        ph = phase(f)
        x = sum(np.sin(h * ph) / h ** 1.2 for h in range(1, 9))
        x = lp(x, 1000, 2) * np.sin(np.pi * t / d) ** 0.7
        mono_at(y, x, t0)
    return y


def riser(r, dur):
    """noise riser: band sweeping up, swelling, cut at the end (into the reveal)"""
    n = ns(dur)
    t = np.arange(n) / SR
    u = t / dur
    fc = 300 * (20 ** u)
    x = shape_sweep(r.standard_normal(n), fc)
    tone = np.sin(phase(220 * 2 ** (2 * u))) * 0.08
    return (x + tone) * u ** 2.2 * np.clip((dur - t) / 0.01, 0, 1)


def shape_sweep(x, fc, blk=2048):
    """block-wise band-pass that follows centre frequency fc[t]"""
    y = np.zeros_like(x)
    for a in range(0, len(x), blk):
        c = float(fc[min(len(fc) - 1, a + blk // 2)])
        y[a:a + blk] = bp(x[max(0, a - 512): a + blk], c * 0.6, min(c * 1.7, SR * 0.45), 1)[-len(x[a:a + blk]):]
    return y


def cane_tap(r):
    """cane ferrule on the boardwalk: bright wood tick + brass ferrule ting"""
    return mx(Fo.wood_tap(r, r.uniform(1200, 1700), 0.9), G.clink(r, r.uniform(3800, 4600), 0.06) * 0.25)


def finger_tap(r):
    """two firm finger taps on a wool coat shoulder"""
    y = np.zeros(ns(0.3))
    for k in range(2):
        n = ns(0.04)
        t = np.arange(n) / SR
        mono_at(y, (lp(r.standard_normal(n), 1800, 2) + np.sin(TAU * 160 * t)) * np.exp(-t / 0.008), k * 0.13)
    return y


def gulp(r):
    """cartoon swallow: wet click, a downward 'glk' bloop and a little bubble"""
    y = np.zeros(ns(0.5))
    mono_at(y, bp(r.standard_normal(ns(0.02)), 1500, 6000, 1) * np.exp(-tt(0.02) / 0.003) * 0.6, 0.0)
    t = tt(0.16)
    blo = np.sin(phase(650 * (0.3 + 0.7 * np.exp(-t / 0.05)))) * np.sin(np.pi * t / 0.16) ** 0.6
    mono_at(y, blo, 0.03)
    t2 = tt(0.07)
    mono_at(y, np.sin(phase(300 + 900 * t2 / 0.07)) * np.sin(np.pi * t2 / 0.07) * 0.4, 0.22)
    return y


def cuffs_snap(r):
    y = np.pad(_m(Fo.cuff_click(r)), (0, ns(0.4)))
    mono_at(y, _m(Fo.cuff_click(r)) * 0.8, 0.16)
    mono_at(y, _m(Fo.chain_rattle(r, 0.4)) * 0.3, 0.1)
    return y


def click_tink(r):
    """dry hollow 'click' on nothing + a tiny 'tink' with a hollow barrel ring"""
    y = np.pad(empty_click(r), (0, ns(0.4)))
    mono_at(y, G.clink(r, r.uniform(5000, 6000), 0.12) * 0.5, 0.09)
    t = tt(0.4)
    mono_at(y, np.sin(TAU * r.uniform(850, 1000) * t) * np.exp(-t / 0.08) * 0.12, 0.0)
    return y


def moth_flutter(r, dur=1.2):
    """one moth flutters out of the empty barrel: soft papery wing beats drifting up and away"""
    n = ns(dur)
    t = np.arange(n) / SR
    am = (0.5 + 0.5 * np.sin(TAU * 24 * t)) ** 3 * np.clip(t / 0.05, 0, 1) * np.clip((dur - t) / 0.4, 0, 1)
    x = bp(r.standard_normal(n), 600, 4500, 1) * am
    pp = np.linspace(-0.2, 0.7, n)
    return np.stack([x * np.cos((pp + 1) * np.pi / 4), x * np.sin((pp + 1) * np.pi / 4)])


def hawk(r):
    """distant red-tailed hawk 'kee-eeer': harsh falling scream"""
    d = 1.3
    t = tt(d)
    f = 2900 * (0.62 + 0.38 * np.exp(-t / 0.35)) * (1 + 0.02 * np.sin(TAU * 30 * t))
    ph = phase(f)
    y = (np.sin(ph) + 0.5 * np.sin(2 * ph)) * (0.7 + 0.3 * r.standard_normal(len(t)) * 0.3)
    e = np.clip(t / 0.08, 0, 1) * np.exp(-t / 0.6)
    return lp(y * e, 5000, 2)


def cicadas(d, r, level=1.0):
    """cicada buzz: pulsed 4.5-7 kHz noise with a fast rasp, slow swells, two or three insects"""
    n = ns(d)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for k in range(3):
        rasp = 0.5 + 0.5 * np.sign(np.sin(TAU * r.uniform(70, 110) * t))
        sw = 0.3 + 0.7 * np.clip(np.sin(TAU * r.uniform(0.08, 0.16) * t + r.uniform(0, TAU)), 0, 1)
        x = bp(r.standard_normal(n), r.uniform(4300, 5000), r.uniform(6500, 7500), 2) * rasp * sw
        out += pan(x, r.uniform(-0.8, 0.8))
    return out * level


def newsboy(d, r):
    """a distant newsboy-like cry pattern: rhythmic shouted babble bursts, no real words"""
    n = ns(d)
    out = np.zeros(n)
    t = r.uniform(0.3, 1.5)
    while t < d - 1.0:
        b_ = _m(G.babble(0.8, r, r.uniform(230, 290), 1.15, rate=5.5, active=1.0))
        mono_at(out, bp(b_, 300, 3000, 2), t)
        t += r.uniform(2.0, 3.5)
    return out


# ---------------------------------------------------------------- beds
def crowd_murmur(d, r):
    n = ns(d)
    x = np.zeros(n)
    for base, sc in ((140, 1.0), (205, 1.1), (118, 0.95)):
        b_ = _m(G.babble(d, r, base, sc))
        x += np.pad(b_, (0, max(0, n - len(b_))))[:n]
    return bp(x, 180, 2600, 2)


def cable_bell(r):
    """cable-car gripman's bell: a bright double 'ding-ding'"""
    a = _m(Fo.ding(r, 1568.0))
    b2 = _m(Fo.ding(r, 1568.0 * 1.003))
    y = np.zeros(ns(1.6))
    y[:len(a)] += a[: len(y)]
    k = ns(0.22)
    y[k:k + len(b2)] += b2[: len(y) - k] * 0.85
    return y


def clip_clop_pass(d, r):
    """a horse and cart passing on cobbles: clip-clop pairs, wheel rattle, pan sweep"""
    n = ns(d)
    out = np.zeros((2, n))
    t = 0.0
    wh = _m(wheels(d, r)) * 0.5
    while t < d - 0.1:
        pp = -0.8 + 1.6 * t / d
        place(out, pan(clop(r, 1.0) * 0.8, pp), t)
        place(out, pan(clop(r, 0.7) * 0.6, pp), t + 0.07)
        t += 0.34 * r.uniform(0.97, 1.04)
    out += pan(np.pad(wh, (0, max(0, n - len(wh))))[:n], 0.0)
    e = np.sin(np.pi * np.arange(n) / n) ** 1.2
    return out * e[None, :]


def _road(d, r, light):
    n = ns(d)
    parts = [G.breeze(d, r, 1.0, 0.2, 1100), 1.0 * gusts(d, r, 6, 1.1), 1.6 * dry_grass(d, r, 1.0), 0.15 * dust_hiss(d, r),
             0.35 * cicadas(d, r)]
    if light in ("golden", "dusk", "night"):
        parts.append(0.35 * U(G.crickets(d, r, 3)))
        parts.append(0.4 * U(G.bird_chirps(d, r, 0.35)))
    else:
        parts.append(0.7 * U(G.bird_chirps(d, r, 0.6)))
    hk = np.zeros(n)
    t = r.uniform(1.0, 3.0)
    while t < d - 1.4:
        mono_at(hk, hawk(r) * 0.25, t)
        t += r.uniform(6.0, 9.0)
    parts.append(pan(hk, r.uniform(-0.6, 0.6)))
    return SM(*parts)


def _city(d, r, light=""):
    n = ns(d)
    parts = [crowd_murmur(d, r) * 1.0, 0.35 * U(G.breeze(d, r, 0.4, 0.2, 900)), 0.35 * U(Fo.gulls(d, r, 0.2)),
             pan(newsboy(d, r) * 0.5, r.uniform(-0.7, 0.7))]
    bell = np.zeros(n)
    cart = np.zeros((2, n))
    for i in range(max(1, int(d / 3.5))):
        mono_at(bell, cable_bell(r) * 0.9, r.uniform(0.2, max(0.3, d - 1.7)))
    t = r.uniform(0.0, 0.5)
    while t < d - 1.5:
        L = min(d - t, r.uniform(2.2, 3.4))
        place(cart, clip_clop_pass(L, r) * r.uniform(0.5, 0.9), t)
        t += L * r.uniform(0.7, 1.1)
    parts += [pan(bell * 0.5, 0.5), cart * 0.8]
    return SM(*parts)


def _laundry(d, r, light=""):
    """steam laundry: boiler rumble + chug + gurgle, steam hiss + puffs, pipe tinks, sheets flapping, wall clock tick"""
    n = ns(d)
    t = np.arange(n) / SR
    boiler = lp(r.standard_normal(n), 80, 2) * (0.7 + 0.3 * np.sin(TAU * 3.3 * t)) * 1.4
    boiler += lp(r.standard_normal(n), 240, 2) * (0.5 + 0.5 * np.sin(TAU * 3.3 * t + 1)) ** 2 * 0.6
    boiler += lp(_m(G.bubbles(d, r, 9, 80, 500)), 600) * 0.6
    steam = bp(r.standard_normal(n), 3000, 9000, 1) * (0.7 + 0.3 * lp(r.standard_normal(n), 0.6, 1) / 0.02).clip(0.3, 1.3) * 0.7
    puffs = np.zeros(n)
    tp = r.uniform(0.1, 0.6)
    while tp < d - 0.7:
        mono_at(puffs, _m(Fo.steam_puff(r, r.uniform(0.4, 0.8))) * 1.2, tp)
        tp += r.uniform(1.0, 2.0)
    pipes = np.zeros(n)
    for tp in np.arange(r.uniform(0.5, 1.5), d - 0.3, r.uniform(1.8, 2.8)):
        mono_at(pipes, G.clink(r, r.uniform(900, 1500), 0.12) * 0.5, tp)
    fab = np.zeros(n)
    for tp in np.arange(r.uniform(0.8, 2.0), d - 0.6, r.uniform(2.4, 3.6)):
        mono_at(fab, _m(Fo.cloth_snap(r)) * 0.4 + 0 * tp, tp)
    clock = _m(clock_ticktock(d, r, 1.0))[:n]
    clock = np.pad(clock, (0, n - len(clock)))
    rt = _m(Fo.room_tone(d, r, 90, 900)) * 0.5
    return SM(boiler, steam * 0.9, puffs, pipes, pan(fab, -0.4), pan(clock * 0.9, 0.35), rt)


BEDS = {"road": (_road, -26, "wind in dry grass + gusts, birds, cicadas, crickets at golden hour, a distant hawk"),
        "city": (_city, -27, "San Francisco street: crowd, newsboy-like cries (no words), clip-clop carts, cable-car bell, gulls"),
        "laundry": (_laundry, -27, "steam laundry: boiler rumble + chug, steam hiss + puffs, pipe tinks, sheet flaps, wall clock tick")}


def bed_cues():
    """one bed per run of same-set shots, crossfaded across the cut (never dead air)"""
    C, runs = [], []
    for n in range(1, T.NSHOTS + 1):
        s = T.shot_set(n)
        s = s if s in BEDS else "road"
        if runs and runs[-1][0] == s:
            runs[-1][2] = n
        else:
            runs.append([s, n, n])
    for i, (s, a, b) in enumerate(runs):
        xf = 0.6 if T.shot_in(a) == "dissolve" else 0.25
        t0 = max(0.0, S(a) - xf / 2)
        t1 = T.DUR if b == T.NSHOTS else T.S_end(b) + xf / 2
        gen, lvl, desc = BEDS[s]
        light = T.LIGHTS[a - 1]

        def g(gen=gen, d=t1 - t0, seed=900 + i, first=(a == 1), last=(b == T.NSHOTS), xf=xf, light=light):
            return fades(SM(gen(d, rng(seed), light))[:, :ns(d)], 0.003 if first else xf, 0.0 if last else xf), 0.0
        C.append(Cue(t0, "bed_" + s, f"{desc} (shots {a}-{b})", g, lvl, "bed", send=0.0, anchor=f"S{a}"))
    return C


def peak_at(x):
    m = np.abs(_m(x))
    e = np.convolve(m, np.ones(ns(0.02)) / ns(0.02), mode="same")
    return float(np.argmax(e) / SR)


def laundry_ticks():
    """props.ts laundryCount(f), evaluated per picture frame: tick on every 4th count + the final 91"""
    a, b = T.word_frame(P("So a detective")), T.word_frame(P("Until one clerk"))
    out, last = [], 0
    for f in range(a, b + 15):
        u = min(1.0, max(0.0, (f - a) / (b - a)))
        v = max(1, T.jsround(1 + 90 * u ** 1.3))
        if (v // 4 > last // 4) or (v == 91 and last != 91) or f == a:
            out.append((f, v))
        last = v
    return out


def cues():
    C = bed_cues()
    R = rng(2203)
    rr = lambda: rng(int(R.integers(1 << 30)))
    B = T.B

    def add(t, name, desc, fn, level, p=0.0, anchor="", send=0.1, whoosh=False):
        def g(fn=fn):
            x = fn()
            pre = 0.0
            if isinstance(x, tuple):
                x, pre = x
            if whoosh:
                pre = peak_at(x)
            return x, pre
        C.append(Cue(t, name, desc, g, level, "event", p, None, send, anchor))

    # ================= ROAD, the hook: the coach rolls in (coachIn -> coachStop)
    t0, t1 = B("coachIn"), B("coachStop")
    add(t0, "coach_wheels", "Concord coach rolling: wheel rumble, iron-tyre rattle, wood knocks, axle creaks, 4-horse trot (coachIn -> coachStop)",
        lambda: coach_rolling(t1 - t0 + 0.35, rr()), -19, 0.0, "B:coachIn", send=0.2)
    t, k = t0 + 0.25, 0
    while t < t1 - 0.2:
        add(t, "thoroughbrace", "leather thoroughbrace squeak as the body sways", lambda: leather_squeak(rr()), -27, (-0.3, 0.3)[k % 2], "B:coachIn+")
        t += 0.62 + 0.08 * (k % 3)
        k += 1
    t, k = t0 + 0.1, 0
    while t < t1:
        add(t, "harness", "harness jingle (trace chains, buckles)", lambda: harness_jingle(rr(), 0.25, 1.0), -27, (-0.5, 0.1, 0.5)[k % 3], "B:coachIn+")
        t += 0.47 + 0.06 * (k % 2)
        k += 1
    # coachStop: brake squeal + body rock creak + whinny + snort + hoof stamps
    add(t1 - 0.3, "brake_squeal", "iron brake shoe squeals on the tyre", lambda: brake_squeal(rr()), -18, 0.1, "B:coachStop-0.3")
    add(t1, "body_rock", "coach body rocks on its straps to a stop (wood + leather groans)", lambda: body_rock(rr()), -20, 0.0, "B:coachStop")
    add(t1 + 0.15, "whinny", "lead horse whinnies", lambda: neigh(rr()), -19, -0.35, "B:coachStop+0.15", send=0.3)
    add(t1 + 0.9, "snort", "horse snorts", lambda: snort(rr(), 0.5), -23, 0.4, "B:coachStop+0.9")
    for j, dt in enumerate((0.45, 0.62, 1.1)):
        add(t1 + dt, "hoof_stamp", "hoof stamps the dirt", lambda: hoof_dirt(rr(), 1.0), -24, (-0.4, 0.3, -0.1)[j], "B:coachStop+")
    tb = B("bushRustle")
    add(t1 + 1.3, "horses_idle", "stopped team: snorts, harness, hoof shifts (until the city)", lambda: horses_idle(max(1.0, W(P("Wells Fargo was")) - t1 - 1.5), rr()), -26, 0.0, "B:coachStop+1.3", send=0.15)
    # bushes + Bart steps out
    add(tb - 0.1, "bush_rustle", "bush shoved aside: leafy rustle, dry leaf crackle, twig snaps", lambda: bush_rustle(rr()), -17, -0.3, "B:bushRustle")
    add(tb + 0.15, "leaves_fly", "leaves flicked into the air (small airy swish)", lambda: G.whoosh(0.4, rr(), 0.15, 1200, 6000), -26, -0.2, "B:bushRustle", whoosh=True)
    for j, dt in enumerate((0.45, 0.85)):
        add(tb + dt, "bart_step", "Bart's boot on the dirt + spur jingle", lambda: mx(dirt_step(rr()), spur_jingle(rr()) * 0.5), -22, -0.2 + 0.1 * j, "B:bushRustle+")
    add(WF(P("flour sack")), "sack_rustle", "flour-sack mask: coarse cloth rustle", lambda: _m(Fo.rustle(0.5, rr(), 1.0, 300, 4500)), -24, 0.0, "flour sack")
    # shotgun: lift (cloth swish) then the double hammer cock
    tg = B("gunCock")
    add(tg - 0.4, "gun_lift", "shotgun lifted: sleeve swish", lambda: cloth_swish(rr(), 0.35), -23, -0.1, "B:gunCock-0.4", whoosh=True)
    add(tg, "double_cock", "both hammers cocked: 'click-CLACK'", lambda: double_cock(rr()), -15, 0.0, "B:gunCock", send=0.2)
    # politeness
    th = B("hatTip")
    add(th, "hat_tip", "derby tipped: soft whoosh", lambda: G.whoosh(0.35, rr(), 0.18, 600, 3500), -24, 0.1, "B:hatTip", whoosh=True)
    add(th + 0.2, "bow_sparkle", "a tiny tasteful sparkle on the polite bow", lambda: _m(Fo.sparkle(rr(), 0.5, 5)), -27, 0.2, "B:hatTip+0.2")
    add(th + 0.1, "spur", "spur jingle as he bows", lambda: spur_jingle(rr()), -26, -0.1, "B:hatTip+0.1")
    # hands up
    tu = B("handsUp")
    add(tu, "hands_flap", "driver's sleeves flap as his hands shoot up", lambda: _m(Fo.cloth_snap(rr())), -19, 0.3, "B:handsUp")
    add(tu + 0.04, "eep", "startled rubbery 'eep' squeak (no voice)", lambda: squeak(rr()), -22, 0.3, "B:handsUp+0.04")
    add(tu + 0.15, "seat_creak", "box-seat creak under the driver", lambda: _m(G.creak(0.35, rr(), 90, 140)) * 3, -25, 0.3, "B:handsUp+0.15")
    # strongbox
    add(B("boxToss"), "heave", "strongbox heaved off the roof: grunt-free airy heave whoosh + strap creak", lambda: heave(rr()), -21, 0.3, "B:boxToss", whoosh=True)
    add(B("boxLand"), "box_land", "iron-banded box THUD + clank + coins jingle + bounce + dust puff", lambda: box_land(rr()), -11, 0.0, "B:boxLand", send=0.3)
    add(B("boxLand", 0.7), "harness", "horses shift at the thud: harness jingle", lambda: harness_jingle(rr(), 0.35, 1.0), -25, -0.4, "B:boxLand+0.7")
    # poem + quill
    tp = B("poemPin")
    for j, dt in enumerate((1.1, 0.75)):
        add(tp - dt, "bart_step", "Bart walks to the stump: boot + spur", lambda: mx(dirt_step(rr(), 0.7), spur_jingle(rr()) * 0.4), -23, 0.1 * j, "B:poemPin-")
    add(tp + 0.35, "thumb_press", "thumb presses the tack home", lambda: Fo.wood_tap(rr(), 650, 0.7), -24, 0.1, "B:poemPin+0.35")
    add(tp - 0.45, "poem_unfold", "poem unfolded: paper rustle", lambda: _m(Fo.paper_rustle(rr(), 0.5)), -22, 0.1, "B:poemPin-0.45")
    add(tp, "tack_push", "tack pushed into the stump", lambda: tack_push(rr()), -18, 0.1, "B:poemPin")
    tq = B("quill")
    add(tq, "quill", "quill scratch + signature flourish", lambda: quill_flourish(max(0.5, W(P("Black Bart")) + 0.5 - tq), rr()), -20, 0.0, "B:quill")
    add(WF(P("Black Bart")), "card_pop", "signature card pops on", lambda: card_pop(rr()), -22, 0.0, "Black Bart")
    add(WF(P("PO8")), "po8_ting", "little ting on 'the PO8'", lambda: _m(Fo.ding(rr(), 3136.0)) * 0.6, -25, 0.2, "PO8")
    # ================= CITY: Wells Fargo agent
    ta = B("agentSlam")
    add(ta, "fist_slam", "fist slammed on the wooden counter: thump + wood boom + desk items jump", lambda: fist_slam(rr()), -12, 0.0, "B:agentSlam", send=0.3)
    add(ta + 0.05, "paper_flurry", "papers fly up off the desk", lambda: paper_flurry(rr()), -19, 0.2, "B:agentSlam+0.05")
    tf = B("posterFlap")
    add(tf - 0.2, "wind_gust", "street wind gust", lambda: wind_gust(rr()), -21, -0.3, "B:posterFlap-0.2")
    add(tf, "poster_flap", "wanted poster flaps on its tack", lambda: paper_flap(rr()), -19, 0.2, "B:posterFlap")
    # ================= ROAD 1883: rifle + the shot
    t83 = W(P("Then in 1883"))
    add(t83 + 0.2, "horses_idle", "stopped team on the dusky road", lambda: horses_idle(max(1.0, B("gunshot") - t83 - 0.4), rr()), -26, 0.0, "Then in 1883", send=0.15)
    add(t83 + 0.5, "coach_creak", "stopped coach creaks on its straps", lambda: body_rock(rr()), -25, 0.2, "Then in 1883")
    tr = B("rifleRaise")
    add(tr - 0.3, "rifle_swish", "rifle whipped up: coat swish", lambda: cloth_swish(rr(), 0.3), -23, 0.3, "B:rifleRaise", whoosh=True)
    add(tr, "lever_rack", "Winchester lever racked: clack-CLACK", lambda: lever_rack(rr()), -14, 0.3, "B:rifleRaise", send=0.2)
    ts_ = B("gunshot")
    add(ts_, "rifle", "BIG rifle shot: crack + blast + chest thump + canyon echo tail", lambda: rifle_big(rr()), -5, 0.0, "B:gunshot", send=0.45)
    add(ts_ + 0.12, "ricochet", "ricochet whines off the boulder", lambda: ricochet(rr()), -15, 0.4, "B:gunshot+0.12", send=0.35)
    add(ts_ + 0.08, "hat_whoop", "derby spins off: whirling 'whoop' + landing pat", lambda: hat_whoop(rr()), -18, -0.3, "B:gunshot+0.08")
    add(ts_ + 0.35, "birds_flush", "birds flushed from the brush", lambda: wing_flush(rr()), -22, 0.0, "B:gunshot+0.35")
    add(ts_ + 0.5, "whinny", "horse rears and whinnies at the shot", lambda: neigh(rr()), -21, 0.5, "B:gunshot+0.5", send=0.3)
    # escape: steps every 7 frames from runStart
    trs, th_ = B("runStart"), B("hankDrop")
    f, k = T.BEATS["runStart"], 0
    while f / FPS < th_ + 0.6:
        add(f / FPS, "run_step", "running boot on dirt + grass (every 7 f)", lambda: mx(dirt_step(rr(), 0.9), lp(_m(Fo.rustle(0.15, rr(), 0.8)), 4000) * 0.3), -20 + (k % 2), 0.15 * (-1) ** k, f"B:runStart+{7 * k}f")
        if k % 2 == 1:
            add(f / FPS + 0.05, "breath", "heavy breathing-like air puff (no voice)", lambda: breath_whoosh(rr()), -27, 0.0, f"B:runStart+{7 * k}f")
        f += 7
        k += 1
    add(trs + 0.1, "run_whoosh", "Bart bolts: body whoosh", lambda: G.whoosh(0.5, rr(), 0.2, 300, 2500), -21, 0.2, "B:runStart", whoosh=True)
    for j, dt in enumerate((0.55, 1.05, 1.5)):
        add(trs + dt, "branch_snap", "branch snaps underfoot / brushed aside", lambda: twig_snap(rr(), 1.0), -20, (0.4, -0.3, 0.2)[j], "B:runStart+")
    add(trs + 0.8, "brush_swish", "pushing through the brush", lambda: bush_rustle(rr(), 0.5), -23, 0.3, "B:runStart+0.8")
    add(th_, "hanky_flutter", "handkerchief flutters down (~20 f) onto the grass", lambda: cloth_flutter(rr(), 0.75), -20, -0.1, "B:hankDrop")
    # ================= LAUNDRY: clue
    tm = B("magnifier")
    add(tm - 0.35, "glass_slide", "magnifier slid across the counter", lambda: glass_slide(rr()), -20, 0.1, "B:magnifier-0.35")
    add(tm, "mag_ding", "small glassy 'ding' as the lens lands", lambda: magnifier_ding(rr()), -20, 0.2, "B:magnifier", send=0.2)
    add(B("markDing"), "reveal_sting", "bright clue sting on F.O.X.7", lambda: reveal_sting(rr()), -15, 0.0, "B:markDing", send=0.3)
    add(B("markDing", 0.6), "fabric", "handkerchief smoothed on the counter", lambda: _m(Fo.rustle(0.4, rr(), 0.8, 500, 6000)), -25, -0.2, "B:markDing+0.6")
    # ================= detective montage: boardwalk steps, door bells on the counter ticks, ticks
    td, tc = B("detectiveGo"), B("clerkPage")
    t, k = td + 0.05, 0
    while t < tc - 0.25:
        add(t, "board_step", "detective's shoe on the wooden boardwalk", lambda: board_step(rr(), 0.8), -23, 0.2 * (-1) ** k, "B:detectiveGo+")
        t += 0.4 - 0.08 * min(1.0, (t - td) / (tc - td))
        k += 1
    for j, (fr_, v) in enumerate(laundry_ticks()):
        add(fr_ / FPS, "counter_tick", f"laundry counter ticks to {v}", lambda v=v: counter_tick(rr(), 2600 + 15 * v), -24, 0.35, f"laundryCount={v}")
        if j % 3 == 0 or v == 91:
            add(fr_ / FPS + 0.02, "door_bell", f"shop-door bell jingles (laundry #{v})", lambda: door_bell(rr()), -21, (-0.5, 0.0, 0.5)[j % 3], f"laundryCount={v}", send=0.25)
    # ================= LAUNDRY: the clerk
    add(tc, "ledger_page", "ledger page flipped", lambda: page_turn(rr()), -17, 0.0, "B:clerkPage")
    tk = B("clerkTalk")
    add(tk, "mmhm", "clerk's 'mm-hm' tone accent (hummed, no words)", lambda: mmhm(rr()), -21, -0.1, "B:clerkTalk")
    add(tk + 0.35, "ledger_tap", "clerk taps the ledger entry", lambda: Fo.wood_tap(rr(), 1100, 0.9), -22, 0.1, "B:clerkTalk+0.35")
    tg_ = B("gentStroll")
    add(tg_, "riser_bolton", "noise riser into 'Charles Bolton' (cut at the reveal)", lambda: (riser(rr(), tg_ - tk), tg_ - tk), -17, 0.0, "B:clerkTalk -> B:gentStroll")
    add(tg_, "reveal_hit", "reveal impact on 'Charles Bolton'", lambda: mx(thump(rr(), 60) * 1.2, _m(Fo.sparkle(rr(), 0.6, 6)) * 0.3), -14, 0.0, "B:gentStroll", send=0.3)
    # ================= CITY: the gentleman (cane tap on each step)
    tst, k = tg_ + 0.3, 0
    while tst < B("shoulderTap") - 0.3:
        add(tst, "gent_step", "gentleman's polished shoe on the boardwalk", lambda: board_step(rr(), 0.55), -25, -0.15, "B:gentStroll+")
        add(tst + 0.03, "cane_tap", "cane ferrule taps on the step", lambda: cane_tap(rr()), -22, 0.25, "B:gentStroll+")
        tst += 0.58
        k += 1
    add(B("gentHatTip"), "gent_hat", "hat-tip swish", lambda: G.whoosh(0.3, rr(), 0.15, 700, 4000), -23, 0.1, "B:gentHatTip", whoosh=True)
    add(B("gentHatTip", 0.18), "gent_sparkle", "tiny innocent sparkle", lambda: _m(Fo.sparkle(rr(), 0.4, 4)), -28, 0.2, "B:gentHatTip+0.18")
    add(WF(P("mining engineer")), "pick_ting", "a sly little pick-axe 'ting' on 'mining'", lambda: G.clink(rr(), 3400, 0.25), -26, 0.3, "mining engineer")
    tt_ = B("shoulderTap")
    add(tt_, "finger_tap", "tap-tap on the shoulder", lambda: finger_tap(rr()), -18, 0.2, "B:shoulderTap")
    add(tt_ + 0.4, "gulp", "comic cartoon gulp (swallow)", lambda: gulp(rr()), -19, -0.1, "B:shoulderTap+0.4")
    tcf = B("cuffs")
    add(tcf, "riser_caught", "riser into 'caught by his own laundry'", lambda: (riser(rr(), tcf - tt_ - 0.6), tcf - tt_ - 0.6), -20, 0.0, "B:shoulderTap+0.6 -> B:cuffs")
    add(tcf, "cuffs", "handcuff ratchet snap x2 + chain", lambda: cuffs_snap(rr()), -13, 0.0, "B:cuffs", send=0.2)
    # ================= ROAD: the shotgun twist
    tsg = WF(P("And that shotgun"))
    add(tsg + 0.3, "glint", "glint on the shotgun", lambda: _m(Fo.sparkle(rr(), 0.6, 6)), -25, 0.2, "And that shotgun")
    to = B("gunOpen")
    add(to, "break_open", "shotgun breaks open: latch, hinge squeak, barrels drop clack", lambda: shotgun_break(rr()), -14, 0.0, "B:gunOpen", send=0.2)
    add(to + 0.45, "click_tink", "EMPTY: hollow 'click-tink'", lambda: click_tink(rr()), -16, 0.0, "B:gunOpen+0.45", send=0.2)
    add(to + 0.6, "dust_puff", "dust puffs out of the barrels", lambda: dust_puff(rr(), 0.5), -22, 0.0, "B:gunOpen+0.6")
    add(to + 0.7, "moth", "a moth flutters out of the barrel", lambda: moth_flutter(rr()), -19, 0.0, "B:gunOpen+0.7")
    # ================= extra period / detail foley in the quieter stretches
    # stopped team between coachStop and the strongbox: separate harness clinks + bit chews + hoof shifts
    t, k = t1 + 1.6, 0
    while t < B("boxToss") - 0.2:
        if k % 3 == 2:
            add(t, "hoof_shift", "a horse shifts its weight", lambda: hoof_dirt(rr(), 0.7), -25, (-0.5, 0.4)[k % 2], "B:coachStop+")
        else:
            add(t, "bit_clink", "bit / trace-chain clink as a horse tosses its head", lambda: G.clink(rr(), float(rng(k).uniform(3000, 5500)), 0.12), -25, (-0.6, -0.2, 0.5)[k % 3], "B:coachStop+")
        t += 0.55 + 0.1 * (k % 3)
        k += 1
    # Wells Fargo office: telegraph sounder chattering behind the furious agent
    tw = WF(P("Wells Fargo was"))
    tl = W(P("Nobody had ever")) - 0.1
    rT = rng(4401)
    t = tw + 0.15
    while t < tl:
        add(t, "telegraph", "telegraph sounder clicks in the Wells Fargo office", lambda: hammer_click(rr(), 1900) * 0.6, -26, 0.55, "Wells Fargo was+")
        t += float(rT.choice([0.09, 0.09, 0.22, 0.3]))
    add(tw + 0.05, "office_door", "office door bangs open", lambda: mx(Fo.wood_tap(rr(), 210, 1.0) * 1.2, _m(door_bell(rr())) * 0.3), -19, -0.4, "Wells Fargo was")
    # 1883 road: the driver's seat + harness before the rifle
    for j, dt in enumerate((0.9, 1.25, 1.6)):
        add(t83 + dt, "bit_clink", "harness clink on the stopped team", lambda: G.clink(rr(), 4200, 0.12), -25, (-0.4, 0.3, -0.1)[j], "Then in 1883+")
    # laundry clue: handkerchief laid down, lens focus ticks, steam valve
    ton = WF(P("On the corner"))
    add(ton + 0.05, "hanky_lay", "handkerchief slapped down on the counter", lambda: _m(Fo.cloth_snap(rr())), -20, -0.1, "On the corner")
    add(tm + 0.35, "focus_ticks", "magnifier zoom: tiny brass focus ticks", lambda: _m(Fo.focus_ticks(rr(), 6, 0.06)), -23, 0.2, "B:magnifier+0.35")
    add(WF(P("tiny laundry mark")), "steam_valve", "boiler valve spits steam", lambda: _m(Fo.steam_puff(rr(), 0.4)), -22, -0.5, "tiny laundry mark")
    add(WF(P("mark")), "lens_tap", "lens rim taps the counter", lambda: G.clink(rr(), 3800, 0.1), -23, 0.2, "mark")
    # arrest: detective's glass raised, then both men led away
    add(B("shoulderTap", -0.5), "glass_up", "detective raises his magnifying glass: quick swish", lambda: G.whoosh(0.3, rr(), 0.16, 800, 4500), -24, 0.3, "B:shoulderTap-0.5", whoosh=True)
    add(B("shoulderTap", 0.95), "freeze_creak", "the gentleman freezes: shoe-leather creak", lambda: leather_squeak(rr()), -23, -0.1, "B:shoulderTap+0.95")
    t, k = tcf + 0.55, 0
    while t < tsg - 0.15:
        add(t, "led_away", "both men walk off on the boardwalk", lambda: board_step(rr(), 0.6), -25, 0.2 * (-1) ** k, "B:cuffs+")
        t += 0.27
        k += 1
    add(tsg + 0.6, "hawk_cry", "a hawk cries over the empty road", lambda: hawk(rr()), -25, -0.5, "And that shotgun", send=0.4)
    add(tsg + 0.1, "end_gust", "dry wind gust through the grass", lambda: wind_gust(rr(), 1.0), -24, 0.3, "And that shotgun")
    # ================= transitions: whoosh on cuts / whips, soft swell on dissolves
    for n in range(2, T.NSHOTS + 1):
        tr_ = T.shot_in(n)
        if tr_ == "dissolve":
            add(S(n), "soft_swell", f"soft airy swell across the dissolve into shot {n}", lambda: G.whoosh(0.9, rr(), 0.5, 250, 1600), -27, 0.0, f"S{n}", whoosh=True)
        elif tr_ in ("whip", "wipe", "swish", "whippan"):
            add(S(n), "whip_whoosh", f"whip-pan whoosh into shot {n}", lambda: G.whoosh(0.5, rr(), 0.28, 300, 5000), -18, 0.0, f"S{n}", whoosh=True)
        else:
            add(S(n), "whoosh_cut", f"whoosh into the cut at shot {n}", lambda: G.whoosh(0.4, rr(), 0.3, 350, 3500), -24, 0.0, f"S{n}", whoosh=True)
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
    room = make_ir(0.9, 77, pre=0.01, hf=1.4)
    out += 0.5 * convolve_st(send, room)[:, :N]
    return hp(out, 25, 2), C

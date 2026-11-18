# Procedural foley + ambience for MINCEMEAT (own numpy/scipy synthesis, deterministic per seed). Builds on sfx_gen.py
# (creak engine, clinks, rattles, whoosh, bubbles, splash, water, birds, breeze, crickets).
import numpy as np
from dsp import (SR, TAU, ns, tt, rng, lp, hp, bp, reson, resbank, peq, colored, smooth_noise, fades, shape, phase, modal,
                 pan, st, widen, place)
import sfx_gen as G


def _pm(buf, x, t):
    G._place_mono(buf, x, t)


def grains(dur, r, rate, lo, hi, gdur=(0.002, 0.012), env=None, q=None):
    """cloud of tiny filtered noise grains (paper crinkle, fabric, rain, crackle)"""
    n = ns(dur)
    y = np.zeros(n)
    tm = 0.0
    nz = bp(r.standard_normal(n + ns(0.05)), lo, hi, 2)
    while tm < dur:
        k = ns(tm)
        a = 1.0 if env is None else env[min(k, n - 1)]
        rr = rate if np.isscalar(rate) else rate[min(k, n - 1)]
        if a > 0.01:
            L = max(8, ns(r.uniform(*gdur)))
            seg = nz[k:k + L] * np.exp(-np.arange(L) / L * 3) * a * r.uniform(0.2, 1.0)
            y[k:k + len(seg)] += seg[: n - k]
        tm += r.exponential(1.0 / max(rr, 0.5))
    return y


def env_pts(dur, pts):
    n = ns(dur)
    return np.interp(np.linspace(0, 1, n), [p[0] for p in pts], [p[1] for p in pts])


# ================================================================ beds
def room_tone(dur, r, lo=80, hi=1200, level=1.0):
    n = ns(dur)
    return np.stack([lp(hp(colored(n, r, 1.0), lo, 1), hi, 2) for _ in range(2)]) * level


def morgue_hum(dur, r):
    """fluorescent / mains hum (50 Hz UK, buzz harmonics) + hanging lamp ballast buzz + cold room tone"""
    n = ns(dur)
    t = np.arange(n) / SR
    hum = sum((0.6 / k) * np.sin(TAU * 50 * k * t + r.uniform(0, TAU)) for k in (1, 2, 3, 4, 6))
    buzz_src = np.sign(np.sin(TAU * 100 * t)) * 0.2
    buzz = bp(buzz_src, 900, 6000, 2) * (0.75 + 0.25 * smooth_noise(n, r, 2.0))
    flick = 1 + 0.25 * np.clip(smooth_noise(n, r, 6.0) - 0.7, 0, 1)
    y = 0.5 * hum + 0.18 * buzz * flick
    return st(y) + room_tone(dur, r, 60, 900, 0.35)


def ocean(dur, r, level=1.0, night=True):
    """open sea: slow swells, wash, hiss on the crests"""
    n = ns(dur)
    out = np.zeros((2, n))
    for ch in range(2):
        sw = 0.55 + 0.45 * smooth_noise(n, r, 0.12)
        sw = np.clip(sw, 0.05, 1.0)
        body = lp(colored(n, r, 1.4), 700 if night else 1100, 2) * sw
        hiss = bp(colored(n, r, 0.3), 1500, 7000, 1) * sw ** 3 * 0.25
        out[ch] = body + hiss
    return out * level


def waves_shore(dur, r, period=3.2):
    """shore break: each wave rises, crashes (broadband) and fizzes back over sand"""
    n = ns(dur)
    t = np.arange(n) / SR
    out = ocean(dur, r, 0.5, night=False)
    tm = r.uniform(0.0, 0.8)
    while tm < dur:
        L = ns(2.6)
        tl = np.arange(L) / SR
        e = np.where(tl < 0.5, (tl / 0.5) ** 2, np.exp(-(tl - 0.5) / 0.7))
        crash = shape(colored(L, r, 0.7), lambda T_, F_: np.exp(-0.5 * (np.log2(np.maximum(F_[:, None], 20) /
                      (600 + 1500 * np.exp(-np.maximum(T_[None, :] - 0.5, 0) / 0.6))) / 1.3) ** 2), 1024, 256) * e
        fizz = G.bubbles(2.6, r, 400 * np.clip((tl - 0.6) / 0.3, 0, 1) * np.exp(-np.maximum(tl - 0.9, 0) / 0.6) + 1, 2500, 7000,
                         (0.002, 0.006), rise=(5, 15)) * 0.5
        place(out, widen(crash * 1.4 + fizz, r, 9, 0.8), tm)
        tm += period * r.uniform(0.85, 1.15)
    return out


def rain(dur, r, level=1.0):
    """rain on a street: hiss + dense drop ticks + gutter trickle"""
    n = ns(dur)
    out = np.zeros((2, n))
    for ch in range(2):
        hiss = bp(colored(n, r, 0.5), 500, 9000, 1) * 0.5
        drops = grains(dur, r, 900, 2000, 9000, (0.001, 0.004)) * 1.2
        big = G.bubbles(dur, r, 25, 1500, 4500, (0.002, 0.006), rise=(5, 20)) * 0.5
        out[ch] = hiss + drops + big
    trick = G.bubbles(dur, r, 60, 500, 1800, (0.004, 0.012)) * 0.3
    return (out + pan(trick, -0.5)) * level


def thunder(r, dur=3.2):
    """distant thunder: rolling low rumble with a soft crackling onset"""
    n = ns(dur)
    t = np.arange(n) / SR
    e = np.clip(t / 0.25, 0, 1) ** 1.5 * np.exp(-t / 1.1) * (0.7 + 0.3 * smooth_noise(n, r, 3.0))
    rum = lp(colored(n, r, 1.8), 220, 2) * e * 2.0
    crk = grains(dur, r, 120 * np.exp(-t / 0.4) + 1, 300, 2500, (0.004, 0.02)) * np.exp(-t / 0.5) * 0.5
    return widen(rum + lp(crk, 1800), r, 15, 1.0)


def gulls(dur, r, density=0.5):
    """seagull calls: pitch-gliding nasal 'kee-ow' with harmonics"""
    n = ns(dur)
    y = np.zeros(n)
    tm = r.uniform(0.1, 0.6)
    while tm < dur - 0.4:
        reps = r.integers(1, 4)
        f0 = r.uniform(1100, 1600)
        for j in range(reps):
            L = r.uniform(0.18, 0.32)
            tl = tt(L)
            u = tl / L
            f = f0 * (1 + 0.35 * np.sin(np.pi * np.minimum(u * 1.6, 1)) - 0.25 * u)
            ph = phase(f)
            c = (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.12 * np.sin(4 * ph)) * np.sin(np.pi * u) ** 0.8
            c = peq(c, 2600, 6, 1.5)
            _pm(y, c * r.uniform(0.4, 1.0), tm)
            tm += L + r.uniform(0.04, 0.1)
        tm += r.exponential(1 / density) + 0.4
    return y


def tank_rumble(dur, r):
    """tank column: diesel engine firing rumble + track links clanking + idler squeal"""
    n = ns(dur)
    t = np.arange(n) / SR
    fire = 28 + 3 * smooth_noise(n, r, 0.5)
    ph = phase(fire)
    eng = sum(np.sin(k * ph + r.uniform(0, TAU)) / k ** 0.8 for k in range(1, 12))
    eng = lp(eng, 400, 2) * (1 + 0.3 * np.sin(phase(fire / 2)))
    eng += lp(colored(n, r, 1.5), 300, 2) * 0.5
    links = np.zeros(n)
    tm = 0.0
    while tm < dur:
        c = modal(0.08, [(r.uniform(700, 1100), 1.0, 0.012), (r.uniform(1800, 2800), 0.6, 0.008), (r.uniform(3500, 5000), 0.3, 0.004)], r)
        c += lp(r.standard_normal(ns(0.08)), 600) * np.exp(-tt(0.08) / 0.01) * 0.8
        _pm(links, c * r.uniform(0.4, 1.0), tm)
        tm += 1 / 9.0 * r.uniform(0.85, 1.15)
    squeal = G.creak(dur, r, 600, 700, G.SMALLMETAL, [(0, 0.2), (0.5, 0.5), (1, 0.3)], rough=0.05, noise=0.0) * 0.12
    return widen(eng * 1.2 + links * 0.45 + squeal, r, 12, 0.8)


# ================================================================ events
def rustle(dur, r, intensity=1.0, lo=700, hi=7000):
    """fabric rustle: grainy friction bursts following a few gestures"""
    n = ns(dur)
    k = r.integers(2, 4)
    e = np.zeros(n)
    t = np.arange(n) / SR
    for j in range(k):
        c = r.uniform(0.1, 0.9) * dur
        w = r.uniform(0.06, 0.18)
        e += np.exp(-0.5 * ((t - c) / w) ** 2) * r.uniform(0.5, 1.0)
    base = bp(colored(n, r, 0.8), lo, hi, 1) * e * 0.5
    gr = grains(dur, r, 400 * e + 5, lo * 1.5, hi, (0.002, 0.01), env=e) * 0.8
    return fades((base + gr) * intensity, 0.005, 0.03)


def badge_click(r):
    """badge pin pushed through cloth and clasped: cloth push + two metal clicks"""
    y = np.zeros(ns(0.35))
    _pm(y, rustle(0.18, r, 0.4), 0.0)
    _pm(y, G.clink(r, 3200, 0.08) * 0.9, 0.16)
    _pm(y, G.clink(r, 4100, 0.06) * 0.6, 0.21)
    return y


def sonar(r, f=1150.0, dur=1.8):
    t = tt(dur)
    y = np.sin(TAU * f * t) * np.exp(-t / 0.35) * (1 - np.exp(-t / 0.004))
    y += 0.3 * np.sin(TAU * f * 2.01 * t) * np.exp(-t / 0.15)
    echo = np.roll(y, ns(0.55)) * 0.3
    echo[: ns(0.55)] = 0
    return fades(y + echo, 0.001, 0.2)


def wood_tap(r, f=None, hard=1.0):
    f = f or r.uniform(500, 800)
    d = 0.12
    t = tt(d)
    y = modal(d, [(f, 1.0, 0.02), (f * 2.3, 0.5, 0.012), (f * 4.1, 0.25, 0.006)], r)
    y += bp(r.standard_normal(len(t)), 1500, 6000, 1) * np.exp(-t / 0.002) * 0.6 * hard
    return y


def marker_squeak(dur, r):
    """felt marker circling on a map: rubbery squeaks gliding"""
    n = ns(dur)
    t = np.arange(n) / SR
    f = 900 + 500 * np.sin(TAU * 1.6 * t + r.uniform(0, TAU)) ** 2
    m = (np.sin(TAU * 1.6 * t) ** 2 > 0.15).astype(float)
    m = lp(m, 40, 1)
    ph = phase(f)
    y = (np.sign(np.sin(ph)) * 0.3 + np.sin(ph)) * m
    y = bp(y, 700, 5000, 1) + bp(r.standard_normal(n), 2000, 8000, 1) * m * 0.3
    return fades(y * 0.6, 0.01, 0.05)


def ding(r, f=2093.0):
    return modal(1.2, [(f, 1.0, 0.5), (f * 2.76, 0.35, 0.12), (f * 5.4, 0.12, 0.04)], r)


def slide_whistle(r, f0=700, f1=1400, dur=0.32):
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur) * (1 + 0.01 * np.sin(TAU * 6 * t))
    y = np.sin(phase(f)) + 0.08 * np.sin(2 * phase(f))
    y += bp(r.standard_normal(len(t)), 900, 3000, 1) * 0.04
    return fades(y * np.sin(np.pi * t / dur) ** 0.5, 0.01, 0.04)


def slurp(r, dur=0.5):
    n = ns(dur)
    t = np.arange(n) / SR
    fc = 900 + 900 * t / dur
    y = shape(r.standard_normal(n), lambda T_, F_: np.exp(-0.5 * (np.log2(np.maximum(F_[:, None], 20) / np.interp(T_, t, fc)[None, :]) / 0.35) ** 2), 512, 128)
    am = 0.6 + 0.4 * np.sin(TAU * 17 * t) ** 2
    y += G.bubbles(dur, r, 40, 500, 1500, (0.004, 0.012)) * 0.6
    return fades(y * am * np.sin(np.pi * t / dur) ** 0.6, 0.01, 0.05)


def ceramic_rattle(r, dur=0.4, rate=18):
    y = np.zeros(ns(dur))
    tm = 0.0
    while tm < dur - 0.05:
        c = modal(0.08, [(r.uniform(2400, 3000), 1.0, 0.02), (r.uniform(5200, 6200), 0.5, 0.01)], r)
        _pm(y, c * r.uniform(0.3, 1.0), tm)
        tm += 1 / rate * r.uniform(0.7, 1.3)
    return y


def knock(r, n=3, gap=0.17):
    y = np.zeros(ns(n * gap + 0.4))
    for k in range(n):
        d = 0.3
        t = tt(d)
        door = modal(d, [(r.uniform(140, 170), 1.0, 0.06), (r.uniform(330, 380), 0.7, 0.04), (r.uniform(620, 700), 0.4, 0.025), (1250, 0.2, 0.012)], r)
        door += bp(r.standard_normal(len(t)), 800, 4000, 1) * np.exp(-t / 0.003) * 0.6
        _pm(y, door * (1.0 if k < n - 1 else 1.15), k * gap * r.uniform(0.92, 1.08))
    return y


def umbrella(r):
    d = 0.4
    t = tt(d)
    y = lp(r.standard_normal(len(t)), 900, 2) * np.exp(-t / 0.06) * (1 - np.exp(-t / 0.01))
    _pm(y, rustle(0.3, r, 0.3, 1500, 7000), 0.0)
    return y


def drawer_slide(r, dur=0.9):
    """steel morgue drawer on ball-bearing rollers: rumble + bearing rattle + end clunk"""
    n = ns(dur + 0.4)
    t = np.arange(n) / SR
    e = np.clip(t / 0.08, 0, 1) * np.clip((dur - t) / 0.1, 0, 1)
    roll = G.stick_slip(dur + 0.4, 160, r, 0.3, e)
    y = resbank(roll, [(f * r.uniform(0.95, 1.05), q, g) for f, q, g in G.CHAIN]) * 0.6
    y += bp(colored(n, r, 0.8), 150, 2500, 1) * e * 0.4
    clunk = modal(0.4, [(180, 1.0, 0.06), (420, 0.7, 0.05), (950, 0.5, 0.03), (2100, 0.3, 0.02)], r)
    clunk += lp(r.standard_normal(ns(0.4)), 500) * np.exp(-tt(0.4) / 0.015)
    _pm(y, clunk * 1.2, dur)
    return fades(y, 0.01, 0.1)


def frost_hiss(r, dur=1.2):
    n = ns(dur)
    t = np.arange(n) / SR
    e = np.clip(t / 0.15, 0, 1) * np.exp(-t / 0.5)
    y = hp(colored(n, r, 0.2), 3500, 2) * e * 0.5
    y += G.bubbles(dur, r, 80 * e + 1, 5000, 9000, (0.001, 0.003), rise=(0, 1)) * 0.3
    return fades(y, 0.01, 0.1)


def ice_tinkle(r, dur=0.6):
    y = np.zeros(ns(dur))
    for k in range(6):
        _pm(y, G.clink(r, r.uniform(3500, 6500), 0.12) * r.uniform(0.2, 0.7), r.uniform(0, dur - 0.15))
    return y


def bite(r):
    """sandwich bite: teeth crunch through bread crust + lettuce snap"""
    d = 0.35
    t = tt(d)
    e = np.exp(-t / 0.06) * (1 - np.exp(-t / 0.004))
    y = grains(d, r, 1500 * e + 5, 800, 7000, (0.001, 0.006), env=e) * 1.3
    y += lp(r.standard_normal(len(t)), 500) * np.exp(-t / 0.03) * 0.4
    return y


def chew(r, dur=1.2, rate=3.0):
    n = ns(dur)
    y = np.zeros(n)
    tm = 0.0
    while tm < dur - 0.2:
        L = 0.18
        tl = tt(L)
        sq = lp(r.standard_normal(len(tl)), 1400, 2) * np.sin(np.pi * tl / L) ** 2
        sq += grains(L, r, 200, 1500, 5000, (0.001, 0.004)) * 0.4
        _pm(y, sq * r.uniform(0.6, 1.0), tm)
        tm += 1 / rate * r.uniform(0.85, 1.1)
    return y


def type_clack(r, hard=1.0):
    d = 0.15
    t = tt(d)
    y = modal(d, [(r.uniform(1800, 2600), 0.8, 0.015), (r.uniform(3500, 4800), 0.5, 0.008), (r.uniform(600, 800), 0.6, 0.02)], r)
    y += bp(r.standard_normal(len(t)), 1500, 9000, 1) * np.exp(-t / 0.0025) * 1.2 * hard
    y += lp(r.standard_normal(len(t)), 300) * np.exp(-t / 0.012) * 0.5
    return y


def typing(r, dur=1.0, rate=11.0):
    y = np.zeros(ns(dur + 0.2))
    tm = 0.0
    while tm < dur:
        _pm(y, type_clack(r, r.uniform(0.6, 1.0)) * r.uniform(0.5, 1.0), tm)
        tm += r.exponential(1 / rate) + 0.035
    return y


def carriage_ding(r):
    y = np.zeros(ns(1.2))
    _pm(y, modal(1.0, [(2637, 1.0, 0.35), (2637 * 2.76, 0.3, 0.08)], r) * 0.8, 0.0)
    ratchet = np.zeros(ns(0.45))
    for k in range(10):
        _pm(ratchet, G.clink(r, r.uniform(2200, 2800), 0.05) * 0.35, k * 0.04)
    _pm(y, ratchet, 0.12)
    _pm(y, wood_tap(r, 420) * 0.8, 0.55)
    return y


def stamp(r):
    """rubber stamp slammed on a card: big low thump + rubber smack + desk boom + paper flap"""
    d = 0.8
    t = tt(d)
    thump = np.sin(phase(70 * (1 + 0.9 * np.exp(-t / 0.012)))) * np.exp(-t / 0.09) * 1.6
    smack = bp(r.standard_normal(len(t)), 400, 5000, 1) * np.exp(-t / 0.008) * 1.2
    desk = modal(d, [(180, 0.8, 0.06), (390, 0.6, 0.04), (820, 0.35, 0.025)], r)
    flap = rustle(0.2, r, 0.25, 1000, 7000)
    y = thump + smack + desk
    _pm(y, flap, 0.03)
    return y


def paper_slide(r, dur=0.6):
    n = ns(dur)
    t = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.8
    y = bp(colored(n, r, 0.4), 1500, 8000, 1) * e * (0.8 + 0.2 * smooth_noise(n, r, 15))
    y += grains(dur, r, 120 * e + 1, 2000, 8000, (0.001, 0.004), env=e) * 0.5
    return fades(y * 0.6, 0.01, 0.05)


def paper_rustle(r, dur=0.6):
    n = ns(dur)
    e = env_pts(dur, [(0, 0), (0.15, 1), (0.6, 0.7), (1, 0)])
    y = grains(dur, r, 700 * e + 2, 900, 8000, (0.002, 0.012), env=e) * 1.0
    y += bp(colored(n, r, 0.6), 1200, 6000, 1) * e * 0.2
    return fades(y, 0.005, 0.05)


def box_snap(r):
    """hinged ring box snapping shut: wood/velvet clap + hinge click"""
    d = 0.4
    t = tt(d)
    clap = modal(d, [(r.uniform(900, 1100), 1.0, 0.018), (2300, 0.6, 0.01), (480, 0.6, 0.03)], r)
    clap += bp(r.standard_normal(len(t)), 600, 6000, 1) * np.exp(-t / 0.004) * 1.4
    y = clap
    _pm(y, G.clink(r, 4400, 0.06) * 0.3, 0.004)
    return y


def sparkle(r, dur=0.9, n_tings=9):
    y = np.zeros(ns(dur + 0.6))
    for k in range(n_tings):
        f = r.uniform(3500, 8500)
        c = modal(0.5, [(f, 1.0, r.uniform(0.08, 0.2)), (f * 2.4, 0.2, 0.05)], r)
        _pm(y, c * r.uniform(0.2, 0.8) * (1 - k / n_tings * 0.5), k * dur / n_tings + r.uniform(0, 0.04))
    return widen(y, r, 7, 1.0)


def steam_puff(r, dur=0.35):
    n = ns(dur)
    t = np.arange(n) / SR
    e = (1 - np.exp(-t / 0.01)) * np.exp(-t / 0.1)
    return bp(colored(n, r, 0.3), 1500, 9000, 1) * e


def kettle_whistle(r, dur=1.0, f0=1900.0, f1=2600.0):
    """angry kettle/steam whistle: breathy rising tone with warble"""
    n = ns(dur)
    t = np.arange(n) / SR
    f = (f0 + (f1 - f0) * np.clip(t / (dur * 0.5), 0, 1) ** 0.7) * (1 + 0.012 * np.sin(TAU * 11 * t))
    ph = phase(f)
    e = np.clip(t / 0.15, 0, 1) * np.clip((dur - t) / 0.12, 0, 1)
    tone = np.sin(ph) + 0.15 * np.sin(2 * ph)
    breath = hp(colored(n, r, 0.2), 2500) * 0.25
    return fades((tone * 0.8 + breath) * e, 0.01, 0.05)


def cuff_click(r):
    """handcuff ratchet: three quick pawl clicks + chain jingle"""
    y = np.zeros(ns(0.5))
    for k, tm in enumerate([0.0, 0.035, 0.065]):
        c = modal(0.06, [(r.uniform(2800, 3400), 1.0, 0.008), (r.uniform(5500, 6500), 0.6, 0.005), (1400, 0.5, 0.01)], r)
        c += hp(r.standard_normal(ns(0.06)), 3000) * np.exp(-tt(0.06) / 0.0008) * 0.8
        _pm(y, c * (0.7 + 0.15 * k), tm)
    _pm(y, G.rattle(0.3, r, 50, np.exp(-np.linspace(0, 1, ns(0.3)) * 3)) * 0.35, 0.07)
    return y


def chain_rattle(r, dur=0.6):
    return G.rattle(dur, r, 60, env_pts(dur, [(0, 0.2), (0.2, 1), (1, 0)]), heavy=True)


def envelope_rip(r, dur=0.45):
    n = ns(dur)
    t = np.arange(n) / SR
    e = np.clip(t / 0.03, 0, 1) * np.clip((dur - t) / 0.06, 0, 1)
    rate = 300 + 1600 * t / dur
    y = grains(dur, r, rate * e + 1, 1200, 9000, (0.0008, 0.004), env=e) * 1.2
    y += bp(colored(n, r, 0.5), 2000, 7000, 1) * e * 0.25
    return fades(y, 0.002, 0.03)


def spit_spray(r, dur=0.7):
    """coffee spit-take: lip 'pfff' burst + spray droplets + splatter"""
    n = ns(dur)
    t = np.arange(n) / SR
    e = (1 - np.exp(-t / 0.006)) * np.exp(-t / 0.12)
    pff = shape(colored(n, r, 0.3), lambda T_, F_: np.exp(-0.5 * (np.log2(np.maximum(F_[:, None], 20) / 2800) / 1.2) ** 2), 512, 128) * e * 1.4
    lip = lp(r.standard_normal(n), 400) * np.exp(-t / 0.02) * 0.6
    drops = G.bubbles(dur, r, 600 * np.exp(-t / 0.15) + 3, 1500, 6000, (0.002, 0.008), rise=(5, 20)) * 0.6
    splat = grains(dur, r, 300 * np.clip((t - 0.15) / 0.05, 0, 1) * np.exp(-np.maximum(t - 0.2, 0) / 0.15) + 1, 800, 5000, (0.002, 0.01)) * 0.6
    return fades(pff + lip + drops + splat, 0.001, 0.05)


def surfacing(r, dur=2.6):
    """submarine surfacing: deep displacement whoosh + blowing ballast + cascades of water pouring off the deck + hull groan"""
    n = ns(dur)
    t = np.arange(n) / SR
    rise = np.clip(t / 0.5, 0, 1) ** 2
    whoom = lp(colored(n, r, 1.8), 200, 2) * rise * np.exp(-np.maximum(t - 0.6, 0) / 0.8) * 1.6
    pour_env = np.clip((t - 0.35) / 0.25, 0, 1) * np.exp(-np.maximum(t - 0.8, 0) / 0.9)
    pour = shape(colored(n, r, 0.5), lambda T_, F_: np.exp(-0.5 * (np.log2(np.maximum(F_[:, None], 20) / 900) / 1.6) ** 2), 1024, 256) * pour_env * 1.2
    bub = G.bubbles(dur, r, 700 * pour_env + 5, 300, 2500, (0.004, 0.02), env=pour_env) * 0.8
    groan = G.creak(1.4, r, 30, 55, G.TIMBER, [(0, 0), (0.3, 1), (1, 0)], rough=0.2, noise=0.02, scale=0.6) * 0.6
    y = whoom + pour + bub
    _pm(y, groan, 0.2)
    return widen(y, r, 13, 0.9)


def body_slip(r):
    """body slid off the deck into the water: cloth drag + soft heavy splash"""
    y = np.zeros(ns(2.0))
    _pm(y, rustle(0.5, r, 0.6, 400, 4000), 0.0)
    sp = G.splash_big(r)
    _pm(y, lp(sp, 5000, 1)[: ns(1.5)] * 0.55, 0.45)
    return y


def binocular_squeak(r):
    c = G.creak(0.22, r, 900, 1300, G.SMALLMETAL, [(0, 0), (0.3, 1), (0.7, 1), (1, 0)], rough=0.05, noise=0.01, scale=0.8)
    y = np.zeros(ns(0.4))
    _pm(y, c, 0.0)
    _pm(y, G.clink(r, 2600, 0.06) * 0.3, 0.24)
    return y


def briefcase_slide(r, dur=0.6):
    """leather briefcase pushed across a wooden desk + stop bump"""
    n = ns(dur + 0.3)
    t = np.arange(n) / SR
    e = np.clip(t / 0.05, 0, 1) * np.clip((dur - t) / 0.12, 0, 1)
    fr = lp(bp(colored(n, r, 1.0), 120, 3000, 1), 2500) * e * (0.8 + 0.2 * smooth_noise(n, r, 20))
    st_ = G.stick_slip(dur + 0.3, 70, r, 0.4, e * 0.6)
    fr += resbank(st_, [(f, q, g) for f, q, g in G.WOOD]) * 0.3
    bump = modal(0.3, [(160, 1.0, 0.05), (420, 0.6, 0.03)], r) + lp(r.standard_normal(ns(0.3)), 400) * np.exp(-tt(0.3) / 0.01)
    _pm(fr, bump * 0.9, dur - 0.05)
    _pm(fr, G.clink(r, 2400, 0.08) * 0.25, dur - 0.03)
    return fades(fr, 0.01, 0.05)


def focus_ticks(r, n=6, gap=0.06):
    y = np.zeros(ns(n * gap + 0.1))
    for k in range(n):
        c = modal(0.04, [(r.uniform(3800, 4400), 1.0, 0.004), (r.uniform(7000, 8000), 0.5, 0.002)], r)
        c += hp(r.standard_normal(ns(0.04)), 4000) * np.exp(-tt(0.04) / 0.0006) * 0.6
        _pm(y, c * r.uniform(0.6, 1.0), k * gap * r.uniform(0.9, 1.1))
    return y


def paper_toss(r):
    """crumple, toss whoosh, paper ball lands and bounces"""
    y = np.zeros(ns(1.2))
    _pm(y, paper_rustle(r, 0.35) * 1.2, 0.0)
    _pm(y, G.whoosh(0.3, r, 0.12, 700, 2600, 0.7, 0.08, 0.2) * 0.6, 0.3)
    for k, (tm, a) in enumerate([(0.62, 1.0), (0.78, 0.45), (0.88, 0.2)]):
        _pm(y, (wood_tap(r, 900, 0.4) * 0.5 + grains(0.12, r, 600, 1500, 6000) * np.exp(-np.arange(ns(0.12)) / SR / 0.02)) * a, tm)
    return y


def pin_cork(r):
    """push-pin pressed into cork: thin tick + cork squeak + thumb press"""
    y = np.zeros(ns(0.4))
    _pm(y, G.clink(r, 3600, 0.05) * 0.5, 0.0)
    sq = G.creak(0.1, r, 300, 500, G.WOOD, rough=0.1, noise=0.05, scale=1.6)
    _pm(y, sq * 0.8, 0.01)
    _pm(y, lp(r.standard_normal(ns(0.08)), 600) * np.exp(-tt(0.08) / 0.01) * 0.6, 0.02)
    return y


def tray_clatter(r):
    """metal canteen tray set down: tray body ring + cutlery clinks"""
    d = 0.9
    t = tt(d)
    tray = modal(d, [(r.uniform(420, 480), 1.0, 0.12), (r.uniform(980, 1100), 0.7, 0.08), (r.uniform(1700, 1900), 0.5, 0.05),
                     (r.uniform(2700, 3000), 0.3, 0.03)], r)
    tray += bp(r.standard_normal(len(t)), 500, 5000, 1) * np.exp(-t / 0.004) * 1.0
    y = tray
    _pm(y, G.rattle(0.35, r, 35, np.exp(-np.linspace(0, 1, ns(0.35)) * 3)) * 0.5, 0.02)
    return y


def splat(r):
    """grey mush plopping: wet low squelch"""
    d = 0.4
    t = tt(d)
    f = 180 * (1 + 0.8 * np.exp(-t / 0.03))
    y = np.sin(phase(f)) * np.exp(-t / 0.05) * 0.8
    y += lp(r.standard_normal(len(t)), 1200) * np.exp(-t / 0.04) * 0.6
    y += G.bubbles(d, r, 60, 300, 1200, (0.006, 0.02), np.exp(-t / 0.1)) * 0.6
    return y


def ramp_clank(r):
    """landing-craft bow ramp drops: chain run + huge steel clang + slap on the surf"""
    d = 2.2
    t = tt(d)
    y = np.zeros(len(t))
    _pm(y, G.rattle(0.45, r, 80, np.linspace(0.3, 1, ns(0.45)), heavy=True) * 0.6, 0.0)
    clang = modal(1.6, [(r.uniform(95, 110), 1.0, 0.5), (r.uniform(230, 260), 0.8, 0.35), (r.uniform(410, 450), 0.6, 0.25),
                        (r.uniform(690, 760), 0.4, 0.15), (r.uniform(1150, 1300), 0.3, 0.08), (r.uniform(2100, 2400), 0.15, 0.04)], r)
    clang += lp(r.standard_normal(ns(1.6)), 1500) * np.exp(-tt(1.6) / 0.02) * 1.2
    _pm(y, clang * 1.2, 0.45)
    sp = G.splash_big(r)[: ns(1.2)]
    _pm(y, lp(sp, 6000, 1) * 0.5, 0.48)
    return y


def sand_plop(r):
    d = 0.3
    t = tt(d)
    return lp(r.standard_normal(len(t)), 700) * np.exp(-t / 0.03) + grains(d, r, 500 * np.exp(-t / 0.05) + 1, 1500, 6000, (0.001, 0.004)) * 0.4


def soft_drum(r, vel=0.7):
    """muffled tenor/field drum (black cloth over the head)"""
    d = 0.7
    t = tt(d)
    y = modal(d, [(r.uniform(108, 116), 1.0, 0.16), (175, 0.5, 0.09), (240, 0.3, 0.06)], r, glide=0.04, glide_tau=0.03)
    y += lp(r.standard_normal(len(t)), 600) * np.exp(-t / 0.02) * 0.5
    return y * vel


def cloth_snap(r):
    """salute / sharp arm movement: quick cloth flick"""
    d = 0.15
    t = tt(d)
    y = bp(r.standard_normal(len(t)), 600, 5000, 1) * np.exp(-t / 0.02) * (1 - np.exp(-t / 0.004))
    return y


def bench_creak(r):
    return G.creak(0.45, r, 70, 120, G.WOOD, [(0, 0), (0.3, 1), (1, 0)], rough=0.18, noise=0.04, scale=1.1)


def leaves(dur, r):
    e = env_pts(dur, [(0, 0), (0.3, 1), (1, 0)])
    return grains(dur, r, 300 * e + 1, 1500, 8000, (0.002, 0.01), env=e) + bp(colored(ns(dur), r, 0.8), 800, 5000, 1) * e * 0.2


def shimmer(r, dur=1.5):
    """warm sunset flare: soft glassy shimmer (detuned high sines + air)"""
    n = ns(dur)
    t = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    y = sum(np.sin(TAU * f * t + r.uniform(0, TAU)) for f in (2349, 2793, 3520, 4699)) * 0.25
    y += hp(colored(n, r, 0.5), 5000) * 0.1
    return widen(y * e * (1 + 0.3 * np.sin(TAU * 7 * t)), r, 9, 1.0)

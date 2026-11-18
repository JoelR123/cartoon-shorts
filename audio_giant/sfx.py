# Every sound effect + ambience bed of THE KANDAHAR GIANT (45 s cut) as a cue table keyed to giant_words.json and the
# story.ts shots (W = word start, WF = word picture frame, S = shot start), rendered into one stereo SFX stem.
# Beds follow each shot's story.ts set + light (valley / base / studio  x  day / golden / night / interior).
# Level convention: EVENT level = max momentary loudness in LU vs the voice stem; BED level = integrated vs the voice.
import numpy as np
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, pan, place, fades, make_ir, convolve_st, momentary_max, integrated,
                 modal)
import sfx_gen as G
import foley as Fo
import timeline as T
from kit import Cue, mx, giggle, thump


def U(x):
    return np.asarray(x[0] if isinstance(x, tuple) else x, float)


def _m(x):
    x = U(x)
    return x.mean(0) if x.ndim == 2 else x


N = T.N
FPS = T.FPS
W, S, WF, P = T.W, T.S, T.WF, T.P
TAU = 2 * np.pi


def SM(*xs):
    xs = [st2(x) for x in xs]
    n = max(x.shape[1] for x in xs)
    return sum(np.pad(x, ((0, 0), (0, n - x.shape[1]))) for x in xs)


def st2(x):
    x = U(x)
    return pan(x, 0.0) if x.ndim == 1 else x


def rms(x):
    return float(np.sqrt(np.mean(np.asarray(x) ** 2) + 1e-18))


def smooth_env(n, pts):
    """piecewise-linear gain curve through (t seconds, gain) points"""
    t = np.arange(n) / SR
    return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])


# ---------------------------------------------------------------- generators: wind, gusts, gravel
def rumble(dur, r, level=1.0):
    n = ns(dur)
    x = lp(r.standard_normal(n), 90, 2)
    mod = 0.6 + 0.4 * lp(r.standard_normal(n), 0.4, 1) / 0.02
    return x * np.clip(mod, 0.2, 1.6) * level


def gusts(d, r, per_min=7, bright=1.0):
    """distant desert gusts: slow swells of band-limited noise + a thin whistle on top, stereo-drifting"""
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
        p = r.uniform(-0.8, 0.8)
        place(out, pan(g * r.uniform(0.7, 1.0), p), r.uniform(0, max(0.01, d - L)))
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


def gravel_steps(r, dur, men=3, gap=0.5, scuff=0.8):
    """a patrol marching on gravel: each man has his own cadence, pan and boot; every step a different boot + crunch"""
    out = np.zeros((2, ns(dur + 0.6)))
    for m in range(men):
        t = r.uniform(0, gap)
        p = r.uniform(-0.65, 0.65)
        gm = gap * (1 + 0.04 * m)
        gain = r.uniform(0.6, 1.0)
        while t < dur:
            h = r.uniform(0.6, 1.0)
            x = mx(_m(G.stroll_step(r, scuff)) * 0.8 * h, gravel_crunch(r, 0.9 * h))
            place(out, pan(x, p + r.uniform(-0.05, 0.05)), t, gain)
            t += gm * r.uniform(0.94, 1.06)
    return out


def scramble(r, dur):
    out = np.zeros((2, ns(dur + 0.4)))
    t = 0.0
    while t < dur:
        x = mx(_m(G.boot(r, r.uniform(0.4, 0.9))), gravel_crunch(r, 0.8))
        place(out, pan(x * r.uniform(0.4, 1.0), r.uniform(-0.7, 0.7)), t)
        t += r.uniform(0.07, 0.16)
    return SM(out, _m(Fo.rustle(dur, r, 0.8)) * 0.3)


def laughs(r, men=1, dur=0.9):
    out = np.zeros((2, ns(dur + 1.0)))
    for _ in range(men):
        x = giggle(r, int(r.integers(4, 7)), r.uniform(170, 280))
        place(out, pan(_m(x) * r.uniform(0.5, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0, dur * 0.6))
    return out


# ---------------------------------------------------------------- stingers / giant / body
def spear_sting(r):
    """discovery sting: rising air swell into a metallic ping + low dread thud; anchor (returned) = the ping"""
    pre = 0.35
    n = ns(pre + 1.6)
    t = np.arange(n) / SR
    y = np.zeros(n)
    sw = bp(r.standard_normal(ns(pre)), 500, 5000, 1) * (np.arange(ns(pre)) / ns(pre)) ** 2.0
    y[:ns(pre)] += sw * 0.7
    f = 1560.0
    ping = modal(1.6, [(f, 1.0, 0.5), (f * 2.76, 0.5, 0.3), (f * 5.4, 0.25, 0.12), (f * 1.5, 0.3, 0.4)], r)
    place1 = np.pad(ping, (ns(pre), 0))[:n]
    y += place1 * 0.8
    sub = np.sin(TAU * 52 * np.arange(n) / SR) * np.exp(-np.clip(np.arange(n) / SR - pre, 0, None) / 0.5) * (t >= pre)
    y += sub * 0.9
    return y, pre


def print_sting(r):
    """footprint sting: two soft heavy dust-thuds (big foot) over a low swell; anchor = first thud"""
    pre = 0.25
    n = ns(2.2)
    y = np.zeros(n)
    sw = lp(r.standard_normal(ns(pre)), 400, 2) * (np.arange(ns(pre)) / ns(pre)) ** 1.5
    y[:ns(pre)] += sw * 0.8
    for k, (dt, g) in enumerate(((0.0, 1.0), (0.45, 0.8))):
        s = ns(pre + dt)
        th = mx(thump(r, 46) * 1.0, 0.5 * lp(_m(Fo.rustle(0.3, r, 0.8)), 900), 0.5 * dust_hiss(0.3, r) * np.exp(-tt(0.3) / 0.12))
        y[s:s + len(th)] += th[: n - s] * g
    return y, pre


def heavy_step(r, size=1.0):
    return mx(thump(r, 36 + 6 * r.uniform()) * 1.0 * size, 0.3 * lp(_m(Fo.rustle(0.35, r, 0.8)), 1200),
              gravel_crunch(r, 0.25 * size))


def growl(r, dur=2.2):
    """the giant's deep growl: sub-bass AM rumble through a throaty band, swelling in then fading"""
    n = ns(dur)
    t = np.arange(n) / SR
    am = 0.55 + 0.45 * np.sin(TAU * (19 + 7 * t / dur) * t + 2 * np.sin(TAU * 3.1 * t))
    g = bp(r.standard_normal(n), 70, 520, 2) * am + 0.55 * bp(r.standard_normal(n), 350, 1500, 1) * am * (0.5 + 0.5 * np.sin(TAU * 5.3 * t))
    g += 0.7 * np.sin(TAU * np.cumsum(46 - 10 * t / dur) / SR) * am
    e = np.clip(t / 0.35, 0, 1) * np.clip((dur - t) / 0.9, 0, 1) ** 1.2
    return (g + 0.8 * rumble(dur, r, 1.0)) * e


def m4_round(r, far=1.0):
    """one 5.56 mm round: supersonic crack + muzzle blast + body thump + mountain echo; every round randomised"""
    n = ns(0.5)
    t = np.arange(n) / SR
    cr_lo, cr_hi = r.uniform(2200, 3200), r.uniform(7000, 11000)
    crack = bp(r.standard_normal(n), cr_lo, cr_hi, 1) * np.exp(-t / r.uniform(0.0012, 0.0022)) * 1.3
    blast = lp(r.standard_normal(n), r.uniform(550, 1000), 2) * np.exp(-t / r.uniform(0.018, 0.034)) * 1.0
    f = r.uniform(70, 115)
    body = np.sin(TAU * f * t * (1 + 0.35 * np.exp(-t / 0.01))) * np.exp(-t / r.uniform(0.018, 0.03)) * 0.9
    mech = bp(r.standard_normal(n), 1500, 5000, 1) * np.exp(-np.clip(t - 0.045, 0, None) / 0.004) * (t > 0.045) * 0.12 * r.uniform(0.3, 1)
    echo = bp(r.standard_normal(n), 400, 2500, 1) * np.exp(-t / r.uniform(0.1, 0.18)) * 0.10 * (t > 0.01)
    y = crack * r.uniform(0.7, 1.1) + blast + body + mech + echo
    return lp(y, 12000 * far + 3000 * (1 - far), 1)


def m4_fire(r, span):
    """layered M4 fire: four shooters at different distances / pans, each in its own bursts of 2-6 rounds at ~800 rpm,
    plus a delayed mountain slap and a few spent-brass clinks. No two rounds are the same."""
    n = ns(span + 1.0)
    out = np.zeros((2, n))
    for k in range(4):
        far = [1.0, 0.75, 0.9, 0.6][k]
        p = [-0.55, 0.45, 0.05, 0.8][k]
        t = 0.03 * k + r.uniform(0, 0.05)
        while t < span - 0.02:
            for _ in range(int(r.integers(2, 7))):
                if t >= span - 0.02:
                    break
                place(out, pan(m4_round(r, far), p + r.uniform(-0.08, 0.08)), t, r.uniform(0.55, 1.0) * (0.6 + 0.4 * far))
                t += r.uniform(0.066, 0.078)
            t += r.uniform(0.08, 0.22)
    slap = lp(out, 2500, 2)
    d = ns(0.21)
    out[:, d:] += 0.28 * slap[:, : n - d]
    for _ in range(6):
        place(out, pan(_m(G.clink(r, r.uniform(3200, 5200), 0.1)) * 0.25, r.uniform(-0.8, 0.8)), r.uniform(0.15, span + 0.3))
    return out


def body_fall(r):
    """the giant hits the ground: sub boom + thud + long rumble + falling rocks and dust"""
    d = 4.2
    n = ns(d)
    t = np.arange(n) / SR
    sub = np.sin(TAU * np.cumsum(24 + 22 * np.exp(-t / 0.15)) / SR) * np.exp(-t / 0.9) * 1.6
    mid = lp(r.standard_normal(n), 200, 2) * np.exp(-t / 0.35) * 1.4
    slam = bp(r.standard_normal(n), 120, 1800, 1) * np.exp(-t / 0.03) * 1.0
    rum = rumble(d, r, 1.0) * np.clip(t / 0.05, 0, 1) * np.exp(-t / 1.4) * 1.4
    deb = np.zeros(n)
    for _ in range(40):
        p = int(r.uniform(0.15, 2.6) * SR)
        m = ns(r.uniform(0.01, 0.05))
        deb[p:p + m] += bp(r.standard_normal(m), 300, 3000, 1) * np.exp(-np.arange(m) / (m / 4)) * r.uniform(0.1, 0.6) * np.exp(-(p / SR) / 1.2)
    dust = dust_hiss(d, r) * np.exp(-t / 1.0) * 0.3
    return mx(sub, mid, slam, rum, deb, dust)


def chinook(r, dur=3.6):
    """Chinook tandem-rotor chop: blade-slap thumps at a rate that ramps 5 -> 11.5 Hz as it spools up, then 14 Hz as it
    lifts away; front/rear rotor alternate; level swells, then falls off with distance (low-pass closing, pan drifts)."""
    n = ns(dur)
    t = np.arange(n) / SR
    sm = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
    rate = 5.0 + 6.5 * sm(t / 1.3) + 3.0 * sm((t - 1.5) / 1.8)
    ph = np.cumsum(rate) / SR
    idx = np.flatnonzero(np.diff(np.floor(ph)) > 0)
    env = np.interp(t, [0, 1.35, 1.75, dur], [0.05, 1.0, 0.9, 0.04]) ** 1.2
    y = np.zeros(n)
    L = ns(0.14)
    k = np.arange(L) / SR
    for j, i in enumerate(idx):
        f = 88 if j % 2 == 0 else 112
        f *= r.uniform(0.96, 1.04)
        body = np.sin(TAU * f * k * (1 + 0.2 * np.exp(-k / 0.02))) * np.exp(-k / 0.035) * 1.0
        thud = lp(r.standard_normal(L), 260, 2) * np.exp(-k / 0.025) * 1.2
        slap = bp(r.standard_normal(L), 700, 3200, 1) * np.exp(-k / 0.007) * 0.7 * (0.5 + 0.5 * (j % 2))
        pulse = (body + thud + slap) * r.uniform(0.85, 1.0)
        m = min(L, n - i)
        y[i:i + m] += pulse[:m] * env[i]
    turb = bp(r.standard_normal(n), 1400, 3600, 1) * 0.07 * env * (0.4 + 0.6 * sm(t / 1.4))
    y = y + turb
    far = np.clip((t - 1.6) / 1.8, 0, 1)
    y = y * (1 - far) + lp(y, 700, 2) * far
    p = np.clip(-0.35 + 1.15 * t / dur, -1, 1)
    return np.vstack([y * np.sqrt(0.5 * (1 - p)), y * np.sqrt(0.5 * (1 + p))])


def mic_bump(r):
    n = ns(0.35)
    t = np.arange(n) / SR
    y = np.sin(TAU * 75 * t * (1 + 0.4 * np.exp(-t / 0.02))) * np.exp(-t / 0.06) + bp(r.standard_normal(n), 150, 1200, 1) * np.exp(-t / 0.02) * 0.6
    y += 0.3 * modal(0.35, [(r.uniform(180, 240), 1.0, 0.08)], r)[:n]
    return y


def chair_creak(r):
    return _m(G.creak(0.9, r, rate0=70, rate1=130, scale=0.9))


def stamp_hit(r):
    return _m(Fo.stamp(r))


# ---------------------------------------------------------------- beds (per story.ts set + light)
def onair_hum(d, r, base=120.0):
    t = np.arange(ns(d)) / SR
    w = 1 + 0.04 * np.sin(TAU * 0.27 * t)
    return (np.sin(TAU * base * t) + 0.45 * np.sin(TAU * 2 * base * t + 0.7) + 0.18 * np.sin(TAU * 3 * base * t + 1.9)) * w


def gen_hum(d, r):
    """diesel generator: low harmonic stack on a slightly wobbling 33 Hz + engine chug"""
    n = ns(d)
    t = np.arange(n) / SR
    f = 33 * (1 + 0.004 * np.sin(TAU * 0.4 * t) + 0.003 * lp(r.standard_normal(n), 3, 1) / 0.02)
    ph = np.cumsum(f) / SR * TAU
    y = sum(a * np.sin(k * ph + k) for k, a in ((1, 1.0), (2, 0.8), (3, 0.5), (4, 0.4), (6, 0.2)))
    chug = (0.6 + 0.4 * np.sin(TAU * 8.2 * t)) * lp(r.standard_normal(n), 220, 2) * 0.8
    return lp(y + chug, 600, 2)


def radio_far(d, r):
    """a distant radio: speech-shaped noise in 'syllables' and phrases, band-limited, with a static crackle and a rare beep"""
    n = ns(d)
    t = np.arange(n) / SR
    syl = np.clip(lp(r.standard_normal(n), 5, 1) / 0.02 + 0.3, 0, 1)
    ph = np.zeros(n)
    pos = 0.0
    while pos < d:
        L = r.uniform(1.2, 3.0)
        ph[ns(pos):ns(min(d, pos + L))] = 1.0
        pos += L + r.uniform(1.0, 3.2)
    ph = lp(ph, 6, 1)
    car = bp(r.standard_normal(n), 350, 2800, 2) * (0.6 + 0.4 * np.sin(TAU * r.uniform(120, 180) * t))
    y = car * syl * ph * 1.0 + 0.1 * bp(r.standard_normal(n), 2500, 5500, 1) * (0.3 + 0.7 * ph)
    for pb in np.arange(r.uniform(4, 8), d, r.uniform(9, 16)):
        m = ns(0.12)
        y[ns(pb):ns(pb) + m] += 0.25 * np.sin(TAU * 1000 * np.arange(m) / SR) * np.hanning(m)
    return hp(lp(y, 3000, 2), 300, 2)


def _valley(d, r, tone, gust, bright, extra=None):
    parts = [G.breeze(d, r, 1.0, gust, bright), 1.1 * gusts(d, r, gust * 25 + 3, bright / 900), 0.3 * rumble(d, r, 1.0) * 0.5,
             0.12 * dust_hiss(d, r)]
    if extra is not None:
        parts.append(extra)
    return SM(*parts)


def _valley_golden(d, r):
    return _valley(d, r, "golden", 0.2, 900)


def _valley_day(d, r):
    return _valley(d, r, "day", 0.16, 1000)


def _valley_night(d, r):
    return _valley(d, r, "night", 0.22, 650, extra=0.14 * U(G.crickets(d, r, 2)))


def _base(d, r, radio=1.0, wind=0.5):
    g = gen_hum(d, r)
    rd = radio_far(d, r)
    rd = rd * (rms(g) / rms(rd)) * 0.45 * radio
    return SM(g, rd, wind * U(G.breeze(d, r, 0.5, 0.2, 700)) * rms(g) / 0.12)


def _base_golden(d, r):
    return _base(d, r, 1.0, 0.5)


def _base_day(d, r):
    return _base(d, r, 1.2, 0.35)


def _studio(d, r):
    rt = U(Fo.room_tone(d, r, 90, 900))
    hum = onair_hum(d, r) * (rms(rt) / rms(onair_hum(d, r))) * 0.28
    return SM(rt, hum, 0.15 * hp(lp(r.standard_normal(ns(d)), 1500, 1), 300))


BEDS = {"valley_golden": (_valley_golden, -23, "desert wind + distant gusts (golden hour)"),
        "valley_day": (_valley_day, -24, "desert wind + distant gusts (daylight)"),
        "valley_night": (_valley_night, -24, "cold desert night wind, gusts, crickets"),
        "base_golden": (_base_golden, -25, "base: generator hum + distant radio + light wind (golden)"),
        "base_day": (_base_day, -25, "base: generator hum + distant radio + light wind (day)"),
        "studio_interior": (_studio, -27, "radio-studio room tone + faint ON AIR hum")}


def bed_cues():
    C, runs = [], []
    for n in range(1, T.NSHOTS + 1):
        s = T.shot_key(n)
        if runs and runs[-1][0] == s:
            runs[-1][2] = n
        else:
            runs.append([s, n, n])
    for i, (s, a, b) in enumerate(runs):
        xf = 0.4 if T.shot_in(a) == "dissolve" else 0.15
        t0 = max(0.0, S(a) - xf / 2)
        t1 = T.DUR if b == T.NSHOTS else T.S_end(b) + xf / 2
        gen, lvl, desc = BEDS[s]

        def g(gen=gen, d=t1 - t0, seed=800 + i, first=(a == 1), last=(b == T.NSHOTS), xf=xf):
            return fades(SM(gen(d, rng(seed)))[:, :ns(d)], 0.003 if first else xf, 0.0 if last else xf), 0.0
        C.append(Cue(t0, "bed_" + s, f"{desc} (shots {a}-{b})", g, lvl, "bed", send=0.0, anchor=f"S{a}"))
    return C


def peak_at(x):
    """seconds into x where its smoothed envelope peaks (so a whoosh can land its peak on the cut)"""
    m = np.abs(_m(x))
    e = np.convolve(m, np.ones(ns(0.02)) / ns(0.02), mode="same")
    return float(np.argmax(e) / SR)


def cues():
    C = bed_cues()
    R = rng(2002)
    rr = lambda: rng(int(R.integers(1 << 30)))

    def add(t, name, desc, fn, level, p=0.0, anchor="", send=0.1, pre=0.0, whoosh=False):
        def g(fn=fn, pre=pre):
            x = fn()
            if isinstance(x, tuple):
                x, pre = x
            if whoosh:
                pre = peak_at(x)
            return x, pre
        C.append(Cue(t, name, desc, g, level, "event", p, None, send, anchor))

    NS = T.NSHOTS
    # ---- hook: the patrol's boots on gravel (S1 walks to the cave, S3 patrol walks the trail)
    add(S(1, 0.05), "boots_gravel", "patrol boots on gravel, walking toward the cave", lambda: gravel_steps(rr(), S(2) - S(1) - 0.1, 3, 0.46), -25, 0.0, "S1")
    add(S(2, 0.05), "scramble", "soldiers stumble back out of the cave over gravel", lambda: scramble(rr(), 1.2), -23, 0.1, "S2")
    add(S(3, 0.05), "boots_gravel", "patrol boots on gravel along the trail", lambda: gravel_steps(rr(), S(4) - S(3) - 0.1, 4, 0.5), -26, 0.0, "S3")
    # ---- discovery stingers
    add(WF(P("spear")), "sting_spear", "spear discovery sting (swell into metallic ping + low thud)", lambda: spear_sting(rr()), -17, 0.0, "spear", send=0.35)
    add(WF(P("footprints")), "sting_print", "footprint discovery sting (two dust thuds over a low swell)", lambda: print_sting(rr()), -18, 0.0, "footprints", send=0.3)
    add(W(P("laughed")), "laugh", "one soldier laughs", lambda: laughs(rr(), 1, 0.9), -22, 0.2, "laughed")
    # ---- giant steps out
    tStep = WF(P("Then something stepped out"))
    for k, dt in enumerate((0.38, 0.98, 1.52)):
        add(tStep + dt, "giant_step", "giant heavy footstep from the cave mouth", lambda k=k: heavy_step(rr(), 1.0 + 0.1 * k), -15 + k, -0.1, "Then something stepped out", send=0.3)
    add(WF(P("stepped")), "giant_growl", "deep growl as it steps out of the dark", lambda: growl(rr(), 2.3), -13, 0.0, "stepped", send=0.35)
    for ph in ("Twelve feet", "Wild red hair", "Six fingers"):
        add(WF(P(ph)), "giant_thud", "heavy footstep thud punctuating the reveal", lambda: heavy_step(rr(), 1.5), -13, 0.0, ph, send=0.3)
    # ---- gunfire until the giant falls
    tFire, tFell = WF(P("opened fire")), WF(P("finally fell"))
    add(tFire, "m4_fire", f"layered M4 rifle bursts ({tFell - tFire:.2f} s, 4 shooters, every round randomised)", lambda: m4_fire(rr(), tFell - tFire), -9, 0.0, "opened fire", send=0.4)
    add(tFell, "body_fall", "huge ground-shaking body-fall thud", lambda: body_fall(rr()), -8, 0.0, "finally fell", send=0.35)
    # ---- helicopter lifts the body away
    add(S(15), "chinook", "Chinook tandem-rotor chop: ramps up, lifts away", lambda: chinook(rr(), 3.6), -17, 0.0, "S15", send=0.2)
    # ---- radio studio foley
    add(S(17, 0.30), "chair_creak", "chair creak as the host leans in", lambda: chair_creak(rr()), -26, -0.2, "S17")
    add(S(17, 0.02), "mic_bump", "mic bump as the host pulls the mic closer", lambda: mic_bump(rr()), -22, 0.1, "S17")
    add(S(NS, 0.15), "chair_creak", "chair creak, the host grins and settles back", lambda: chair_creak(rr()), -26, 0.2, f"S{NS}")
    # ---- stamps
    for ph in ("No photos", "No records", "No body"):
        add(WF(P(ph)), "stamp", "rubber-stamp slam", lambda: stamp_hit(rr()), -14, 0.0, ph, send=0.2)
    # ---- whooshes on hard cuts (peak lands on the cut frame), skipping cuts that carry their own hit
    own = {9, 10, 11, 12, 13, 14, 18}
    for n in range(2, NS + 1):
        if T.shot_in(n) == "cut" and n not in own:
            add(S(n), "whoosh_cut", f"whoosh into the hard cut at shot {n}", lambda: G.whoosh(0.45, rr(), 0.34, 300, 2400), -27, 0.0, f"S{n}", whoosh=True)
    add(S(10), "whoosh_cut", "whoosh into the hard cut at shot 10", lambda: G.whoosh(0.45, rr(), 0.3, 200, 1400), -28, 0.0, "S10", whoosh=True)
    add(S(13), "whoosh_cut", "whoosh into the hard cut at shot 13", lambda: G.whoosh(0.45, rr(), 0.3, 300, 2400), -27, 0.0, "S13", whoosh=True)
    add(WF(P("internet")), "whoosh_end", "air whoosh into the hard stop on 'internet'", lambda: G.whoosh(0.5, rr(), 0.1, 300, 2000), -22, 0.0, "internet", whoosh=True)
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




# Every sound effect + ambience bed of THE MEDIC WHO REFUSED A GUN as a cue table keyed to doss_words.json and the
# story.ts shots (W = word start, WF = word picture frame, S = shot start), rendered into one stereo SFX stem.
# Picture-locked props.ts math reproduced here: BOOT_FRAMES, lowerAt (2.2 s descent cycles), rescuedAt (counter ticks).
# Respectful: no gore, no screams; battle sounds are distant, low and muffled.
# Level convention: EVENT level = max momentary loudness in LU vs the voice stem; BED level = integrated vs the voice.
import numpy as np
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, pan, place, fades, make_ir, convolve_st, momentary_max, integrated,
                 modal)
import sfx_gen as G
import foley as Fo
import timeline as T
from kit import Cue, mx, giggle, exhale, whip, thump


def U(x):
    return np.asarray(x[0] if isinstance(x, tuple) else x, float)


def _m(x):
    x = U(x)
    return x.mean(0) if x.ndim == 2 else x

N = T.N
FPS = T.FPS
W, S, WF, P = T.W, T.S, T.WF, T.P
TAU = 2 * np.pi
jr = T.jsround


def wf(i):
    return jr(T.WORDS[i]["t"] * FPS)


# ---------------------------------------------------------------- props.ts mirrors
def rescued_at(f):
    a, b, end = wf(P("lowers them down")) + 6, wf(P("seventy-five")), wf(P("Some of them")) + 20
    if f < a or f > end:
        return 0
    if f >= b:
        return 75
    u = min(1.0, max(0.0, (f - a) / (b - a)))
    return max(1, min(74, jr(1 + 73 * u ** 1.8)))


def tick_frames():
    out, prev = [], 0
    for f in range(T.FRAMES):
        v = rescued_at(f)
        if v != prev and v > 0:
            out.append((f, v))
        prev = v
    return out


BOOT_FRAMES = [wf(P("They throw boots")) + d for d in (0, 9, 19)]
LOWER_A = wf(P("lowers them down"))
LOWER_PERIOD = 2.2


# ---------------------------------------------------------------- generators
def SM(*xs):
    xs = [st2(x) for x in xs]
    n = max(x.shape[1] for x in xs)
    return sum(np.pad(x, ((0, 0), (0, n - x.shape[1]))) for x in xs)


def st2(x):
    x = U(x)
    return pan(x, 0.0) if x.ndim == 1 else x


def crackle(dur, r, rate=14.0, roar=0.5):
    n = ns(dur)
    y = np.zeros(n)
    k = int(rate * dur)
    for p in r.integers(0, max(1, n - ns(0.02)), k):
        d = ns(r.uniform(0.002, 0.009))
        e = np.exp(-np.arange(d) / (d / 4))
        y[p:p + d] += r.standard_normal(d) * e * r.uniform(0.2, 1.0)
    y = bp(y, 900, 7000, 1)
    y += lp(r.standard_normal(n), 350, 2) * roar * 0.35 * (1 + 0.3 * np.sin(TAU * 0.3 * np.arange(n) / SR))
    return y


def rumble(dur, r, level=1.0):
    n = ns(dur)
    x = lp(r.standard_normal(n), 90, 2)
    mod = 0.6 + 0.4 * lp(r.standard_normal(n), 0.4, 1) / 0.02
    return x * np.clip(mod, 0.2, 1.6) * level


def artillery(r):
    x = _m(Fo.thunder(r, 3.0))
    return mx(lp(x, 260, 2), 0.4 * lp(thump(r, 45), 150))


def gunfire_far(r):
    out = np.zeros(ns(1.2))
    t = 0.0
    for _ in range(int(r.integers(3, 8))):
        n = ns(0.12)
        k = np.arange(n) / SR
        pop = r.standard_normal(n) * np.exp(-k / 0.012) + np.sin(TAU * 110 * k) * np.exp(-k / 0.03)
        G._place_mono(out, pop * r.uniform(0.5, 1.0), t)
        t += r.uniform(0.07, 0.14)
    return lp(out, 1000, 2)


def flare(r, dur=3.5):
    n = ns(dur)
    t = np.arange(n) / SR
    pop = bp(r.standard_normal(n), 300, 3000, 1) * np.exp(-t / 0.03)
    hiss = bp(r.standard_normal(n), 2000, 8000, 2) * (0.6 + 0.4 * np.abs(lp(r.standard_normal(n), 12, 1)) * 8)
    e = np.clip(t / 0.25, 0, 1) * np.clip((dur - t) / 0.8, 0, 1)
    mono = pop * 0.8 + hiss * e * 0.5
    sway = 0.55 * np.sin(TAU * 0.35 * t)
    return np.vstack([mono * np.sqrt(0.5 * (1 - sway)), mono * np.sqrt(0.5 * (1 + sway))])


def rope_strain(r, dur):
    n = ns(dur)
    t = np.arange(n) / SR
    cr = _m(G.creak(dur, r, rate0=55, rate1=85))[:n]
    cr = np.pad(cr, (0, n - len(cr)))
    fiber = bp(r.standard_normal(n), 250, 1400, 2) * (0.4 + 0.6 * np.abs(np.sin(TAU * 1.3 * t)))
    e = np.clip(t / 0.15, 0, 1) * np.clip((dur - t) / 0.2, 0, 1)
    return (cr + 0.3 * fiber) * e


def soft_thud(r):
    return mx(thump(r, 85) * 0.9, _m(Fo.rustle(0.35, r, 0.6)) * 0.4)


def tick(r):
    return modal(0.05, [(r.uniform(2300, 2500), 1.0, 0.006), (4100, 0.3, 0.003)], r)


def door(r):
    return mx(_m(G.creak(0.7, r, rate0=90, rate1=40)) * 0.8, np.pad(_m(Fo.wood_tap(r, 260, 1.0)), (ns(0.62), 0)))


def rifle_offer(r):
    a = _m(Fo.rustle(0.4, r, 0.8)) * 0.4
    b = np.pad(_m(Fo.wood_tap(r, 650, 1.0)), (ns(0.18), 0))
    c = np.pad(_m(G.clink(r, 1900, 0.15)) * 0.6, (ns(0.2), 0))
    d = np.pad(_m(G.clink(r, 2600, 0.12)) * 0.4, (ns(0.27), 0))
    return mx(a, b, c, d)


def bag_lift(r):
    return mx(_m(Fo.rustle(0.5, r, 0.7)) * 0.6, np.pad(_m(G.clink(r, 3100, 0.1)) * 0.5, (ns(0.25), 0)))


def laughs(r, men=4, dur=1.2, muffle=None):
    out = np.zeros((2, ns(dur + 1.0)))
    for _ in range(men):
        x = giggle(r, int(r.integers(4, 7)), r.uniform(170, 280))
        place(out, pan(_m(x) * r.uniform(0.5, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0, dur * 0.6))
    return lp(out, muffle, 2) if muffle else out


def boot_land(r):
    return mx(_m(G.boot(r, 1.0)), thump(r, 120) * 0.5)


def footsteps(r, dur, gap=0.48, scuff=0.4):
    out = np.zeros(ns(dur + 0.5))
    t = 0.0
    while t < dur:
        G._place_mono(out, _m(G.stroll_step(r, scuff)) * r.uniform(0.7, 1.0), t)
        t += gap * r.uniform(0.93, 1.07)
    return out


def marching(r, dur, gap=0.52):
    out = np.zeros((2, ns(dur + 0.6)))
    t, k = 0.0, 0
    while t < dur:
        place(out, st2(G.column_stomp(r, 0.5, k % 2, 20)), t)
        t += gap
        k += 1
    return lp(out, 2500, 2)


def scramble(r, dur):
    out = np.zeros((2, ns(dur + 0.4)))
    t = 0.0
    while t < dur:
        place(out, pan(_m(G.boot(r, r.uniform(0.4, 0.9))) * r.uniform(0.4, 1.0), r.uniform(-0.7, 0.7)), t)
        t += r.uniform(0.07, 0.16)
    return SM(out, _m(Fo.rustle(dur, r, 0.8)) * 0.3)


def salute(r):
    return mx(_m(Fo.cloth_snap(r)), np.pad(_m(G.boot(r, 0.7)) * 0.6, (ns(0.05), 0)))


def medal(r):
    return mx(_m(G.clink(r, 3300, 0.5)), np.pad(_m(G.clink(r, 4400, 0.35)) * 0.5, (ns(0.06), 0)))


def breath(r, dur=0.8):
    return exhale(r, dur)


# ---------------------------------------------------------------- beds (per story.ts set + light)
def _camp_day(d, r):
    return SM(G.breeze(d, r, 0.8), 0.15 * U(G.bird_chirps(d, r, 0.25)))


def _bunks_night(d, r):
    return SM(Fo.room_tone(d, r), 0.35 * U(G.crickets(d, r)))


def _ridge_golden(d, r):
    return SM(G.breeze(d, r, 1.2, gust=0.3), 0.9 * rumble(d, r))


def _ridge_night(d, r):
    wind = st2(G.breeze(d, r, 1.3, gust=0.35, bright=700))
    smoke = st2(lp(r.standard_normal(ns(d)), 600, 2)) * 0.25
    fire = np.vstack([crackle(d, r, 12), crackle(d, r, 12)]) * 0.5
    return SM(wind, rumble(d, r), smoke, fire)


def _ridge_morning(d, r):
    return SM(G.breeze(d, r, 0.7), 0.5 * U(G.bird_chirps(d, r, 0.6)), 0.12 * crackle(d, r, 4, 0.2))


def _camp_golden(d, r):
    return SM(G.breeze(d, r, 0.7), 0.35 * U(G.bird_chirps(d, r, 0.45)), 0.4 * U(Fo.room_tone(d, r, 100, 900)))


BEDS = {"camp_day": (_camp_day, -29, "parade ground breeze, a few birds"),
        "bunks_night": (_bunks_night, -31, "barracks room tone + crickets outside"),
        "ridge_golden": (_ridge_golden, -27, "cliff wind + distant artillery rumble"),
        "ridge_night": (_ridge_night, -25, "ridge wind, low artillery rumble, smoke ambience, crackling fires"),
        "ridge_morning": (_ridge_morning, -28, "dawn: soft wind, dawn birds, dying embers"),
        "camp_golden": (_camp_golden, -29, "ceremony: breeze, birds, open-air crowd tone")}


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


def cues():
    C = bed_cues()
    R = rng(1945)
    rr = lambda: rng(int(R.integers(1 << 30)))

    def add(t, name, desc, fn, level, p=0.0, anchor="", send=0.1, lpf=None):
        def g(fn=fn, lpf=lpf):
            x = fn()
            return (lp(x, lpf, 2) if lpf else x), 0.0
        C.append(Cue(t, name, desc, g, level, "event", p, None, send, anchor))

    # ---- camp
    add(S(1, 0.06), "steps_doss", "Doss's footsteps across the parade ground", lambda: footsteps(rr(), 1.7), -21, 0.1, "S1+0.06")
    add(S(1, 0.0), "marching", "troops marching behind (distant)", lambda: marching(rr(), 1.8), -25, 0, "S1")
    for k, dt in enumerate((0.1, 0.55, 1.0)):
        add(S(2, dt), "laugh", "soldiers point and laugh", lambda: laughs(rr(), 3), -19, (-0.4, 0.4, 0)[k], f"S2+{dt}")
    add(S(3, 0.1), "marching", "troops drilling across the camp", lambda: marching(rr(), 1.9), -21, 0, "S3+0.1")
    add(S(4, 0.55), "salute", "Doss salutes: sleeve snap + heel click", lambda: salute(rr()), -15, 0.1, "S4+0.55")
    add(S(5, 0.25), "rifle_offer", "sergeant shoves a rifle at him: sling rustle, stock knock, swivel clinks", lambda: rifle_offer(rr()), -13, -0.2, "S5+0.25")
    add(S(6, 0.3), "bag", "Doss lifts his medic bag", lambda: bag_lift(rr()), -18, 0.15, "S6+0.3")
    # ---- barracks
    add(S(7, 0.02), "hut_door", "barracks hut door creaks + latch", lambda: door(rr()), -16, -0.5, "S7")
    for k, dt in enumerate((0.45, 0.9)):
        add(S(7, dt), "laugh", "laughing on the bunks (room)", lambda: laughs(rr(), 3, muffle=3500), -19, (-0.3, 0.3)[k], f"S7+{dt}", 0.25)
    for k, f in enumerate(BOOT_FRAMES):
        add(f / FPS, "boot_throw", "boot thrown (whoosh)", lambda: whip(rr()), -18, (-0.5, 0.4, -0.2)[k], f"BOOT_FRAMES[{k}]")
        add(f / FPS + 0.3, "boot_thump", "boot thumps beside the praying Doss", lambda: boot_land(rr()), -14, (0.3, -0.3, 0.1)[k], f"BOOT_FRAMES[{k}]+0.30")
    add(S(9, 0.08), "stomp", "sergeant stomps up", lambda: _m(G.boot(rr(), 1.0)), -16, 0.2, "S9+0.08")
    add(S(11, 0.2), "papers", "court-martial table papers", lambda: _m(Fo.paper_rustle(rr(), 0.6)), -22, 0.2, "S11+0.2")
    add(WF(P("court-martial")), "knock", "officer's knuckles on the table", lambda: _m(Fo.knock(rr(), 1)), -17, -0.2, "WF court-martial")
    # ---- Okinawa approach
    for k, t in enumerate((S(13, 0.6), S(14, 1.2), S(15, 0.9))):
        add(t, "artillery", "distant artillery (low)", lambda: artillery(rr()), -22, (-0.5, 0.5, -0.2)[k], "S13-15")
    add(S(14, 0.0), "whoosh", "camera tilts up the cliff", lambda: _m(G.whoosh(0.6, rr(), 0.35, 300, 1800)), -21, 0, "S14")
    for k in range(4):
        add(S(15, 0.15 + 0.4 * k), "ladder", "rope ladder creak as they climb", lambda: _m(G.creak(0.3, rr(), 70, 110)), -20, (-0.3, 0.3)[k % 2], "S15")
    # ---- battle
    tTop, tDrop, tR0 = WF(P("At the top")), W(P("Everyone except Doss")), W(P("Dozens of wounded"))
    tOver = W(P("When it's over"))
    add(tTop, "boom", "shell burst on the plateau (with the music impact)", lambda: artillery(rr()), -11, 0, "WF At the top")
    for n in (16, 17, 18, 20, 24, 28):
        add(S(n, -0.12), "whoosh", f"whoosh on the hard cut into shot {n}", lambda: whip(rr()), -17, 0, f"S{n}-0.12")
    for n, dt, lvl in ((16, 0.35, -17), (25, 0.1, -19), (27, 0.05, -22)):
        add(S(n, dt), "flare", "flare hiss, swaying overhead", lambda: flare(rr()), lvl, 0, f"S{n}+{dt}", 0.2)
    add(S(17, 0.05), "scramble", "soldiers scramble back to the edge", lambda: scramble(rr(), S(19) - S(17) - 0.15), -18, 0, "S17-S19")
    for k in range(3):
        add(S(18, 0.2 + 0.6 * k), "ladder", "ladders rattle under the retreat", lambda: _m(G.creak(0.4, rr(), 80, 140)), -21, (-0.4, 0.4, 0)[k], "S18")
    t, k = tTop + 1.5, 0
    while t < tOver - 1.0:
        if not (tDrop - 0.5 < t < tR0 + 0.8):
            calm = t > W(P("For hours"))
            add(t, "artillery", "distant artillery rumble (low)", lambda: artillery(rr()), -23 - 2 * calm, R.uniform(-0.7, 0.7), "battle grid")
        t += R.uniform(2.6, 4.0)
    t = tTop + 0.6
    while t < tOver - 0.5:
        if not (tDrop - 0.3 < t < tR0 + 0.6):
            add(t, "gunfire", "muffled far gunfire burst", lambda: gunfire_far(rr()), -26, R.uniform(-0.8, 0.8), "battle grid")
        t += R.uniform(1.2, 2.4)
    # ---- Doss alone / rescue
    add(S(19, 0.4), "breath", "Doss breathes, alone in the smoke", lambda: breath(rr(), 0.9), -21, 0, "S19+0.4", 0.05)
    add(WF(P("ties a rope")), "rope_tie", "rope looped and cinched around a wounded man", lambda: mx(_m(Fo.rustle(0.6, rr(), 0.9)), np.pad(_m(G.creak(0.25, rr(), 90, 150)), (ns(0.35), 0))), -16, 0, "WF ties")
    k = 0
    d = LOWER_PERIOD * 0.85
    while LOWER_A / FPS + k * LOWER_PERIOD < tOver - 0.3:
        t0 = LOWER_A / FPS + k * LOWER_PERIOD
        add(t0, "rope_strain", f"rope creak + strain, descent {k + 1} (lowerAt cycle)", lambda: rope_strain(rr(), d), -18, -0.15, f"lowerAt cycle {k}")
        add(t0 + d, "catch_thud", f"soft thud: man {k + 1} caught at the foot", lambda: soft_thud(rr()), -17, 0.1, f"lowerAt cycle {k} + 1.87")
        k += 1
    add(S(24, 0.2), "crawl", "Doss crawls back through the dirt", lambda: _m(Fo.rustle(2.6, rr(), 0.9, 400, 4000)), -20, -0.1, "S24+0.2")
    add(S(24, 0.6), "breath", "effort breath while crawling", lambda: breath(rr(), 0.7), -22, 0, "S24+0.6", 0.05)
    add(S(25, 0.1), "drag", "dragging a wounded man to the edge", lambda: _m(Fo.rustle(1.3, rr(), 1.0, 250, 3000)), -19, 0.2, "S25+0.1")
    add(S(26, 0.15), "breath", "exhausted breath at the edge", lambda: breath(rr(), 1.0), -19, 0, "S26+0.15", 0.05)
    for f, v in tick_frames():
        add(f / FPS, "tick", f"MEN SAVED counter -> {v}", lambda: tick(rr()), -24, 0.35, f"rescuedAt frame {f}", 0.02)
    # ---- dawn
    add(S(29, 0.3), "breath", "long, spent exhale at dawn", lambda: breath(rr(), 1.4), -19, 0, "S29+0.3", 0.05)
    # ---- medal
    add(S(32, 0.5), "pin", "the medal pinned on (cloth)", lambda: _m(Fo.cloth_snap(rr())) * 0.6, -20, 0, "S32+0.5")
    add(WF(P("Medal of Honor")), "medal", "Medal of Honor clink + glint", lambda: medal(rr()), -13, 0.1, "WF Medal")
    add(S(34, 0.05), "applause", "the ranks applaud", lambda: fades(st2(G.applause(1.8, rr(), 40)), 0.15, 0.5), -16, 0, "S34", 0.2)
    add(S(34, 0.8), "salute", "the sergeant snaps a salute", lambda: salute(rr()), -13, -0.2, "S34+0.8")
    add(S(35, 0.25), "steps_doss", "Doss walks away across the parade ground", lambda: footsteps(rr(), T.DUR - S(35) - 0.3, 0.55), -23, 0.1, "S35+0.25")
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

# Every sound effect + ambience bed of THE COBRA EFFECT as a cue table keyed to cobra_words.json (W = word start,
# WF = word picture frame, S = shot start, from timeline.py), rendered into one stereo SFX stem. Level convention:
# EVENT level = max momentary loudness in LU vs the voice stem; BED level = integrated loudness vs the voice.
import numpy as np
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, pan, place, fades, make_ir, convolve_st, momentary_max, integrated, st,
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


# ---------------------------------------------------------------- small cobra-specific generators (built on the kit)
def hiss(r, dur=0.7):
    n = ns(dur)
    t = np.arange(n) / SR
    e = np.clip(t / 0.05, 0, 1) * np.clip((dur - t) / 0.2, 0, 1) * (0.8 + 0.2 * np.sin(TAU * r.uniform(9, 14) * t))
    return bp(r.standard_normal(n), 2500, 9000, 2) * e


def hiss_chorus(dur, r, k=6):
    out = np.zeros((2, ns(dur)))
    for _ in range(k):
        d = r.uniform(0.4, 0.9)
        place(out, pan(hiss(r, d) * r.uniform(0.4, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0, max(0.01, dur - d)))
    return out


def snake_rattle(r, dur=0.6):
    n = ns(dur)
    t = np.arange(n) / SR
    e = np.clip(t / 0.03, 0, 1) * np.clip((dur - t) / 0.15, 0, 1)
    return bp(r.standard_normal(n), 3000, 8000, 2) * (0.5 + 0.5 * np.sign(np.sin(TAU * 48 * t))) * e


def coin(r, f0=None):
    f0 = f0 or r.uniform(3200, 4200)
    return mx(modal(0.5, [(f0, 1.0, 0.18), (f0 * 2.71, 0.5, 0.09), (f0 * 5.2, 0.25, 0.04)], r), G.clink(r, f0 * 0.8, 0.1))


def coin_slap(r):
    y = Fo.wood_tap(r, 380, 1.2)
    x = np.zeros(ns(0.6))
    G._place_mono(x, y, 0.0)
    G._place_mono(x, coin(r) * 0.6, 0.003)
    G._place_mono(x, G.rattle(0.25, r, 40) * 0.3, 0.05)
    return x


def bucket(r):
    return mx(modal(0.8, [(310, 1.0, 0.25), (742, 0.7, 0.18), (1350, 0.5, 0.12), (2210, 0.3, 0.07)], r), Fo.wood_tap(r, 200))


def pop(r, f0=450, f1=1300):
    t = tt(0.08)
    y = np.sin(phase(f0 * (f1 / f0) ** (t / 0.08))) * np.exp(-t / 0.02)
    return y + bp(r.standard_normal(len(t)), 800, 5000, 1) * np.exp(-t / 0.004) * 0.6


def bloop(r, f0=300):
    t = tt(0.15)
    return np.sin(phase(f0 * (1 + 2.5 * t / 0.15))) * np.exp(-t / 0.05)


def shriek(r):
    n = ns(0.6)
    t = np.arange(n) / SR
    f0 = 650 * G._track(n, [(0, 1.0), (0.1, 1.45), (0.6, 1.1)], t)
    amp = np.clip(t / 0.03, 0, 1) * np.clip((0.6 - t) / 0.15, 0, 1)
    return G.vox(f0, G.vowel_track(n, [(0, "a"), (0.6, "A")]), amp, r, 1.25, tilt=0.9, breath=0.2)


def flips(r, dur, rate0, rate1, whirr=False):
    n = ns(dur)
    y = np.zeros(n)
    t = 0.0
    while t < dur:
        u = t / dur
        G._place_mono(y, Fo.type_clack(r, 0.8) * r.uniform(0.6, 1.0), t)
        t += 1.0 / (rate0 + (rate1 - rate0) * u * u)
    if whirr:
        tc = np.arange(n) / SR
        e = np.clip(tc / dur, 0, 1) ** 2
        y += bp(r.standard_normal(n), 600, 3000, 2) * e * 0.4 + np.sin(phase(80 + 300 * e)) * e * 0.15
    return y


def sparks(r, dur=0.8):
    return Fo.grains(dur, r, 120.0, 3000, 12000, (0.0005, 0.003)) * 2.0 + Fo.steam_puff(r, dur) * 0.5


def melt(r, dur=1.1):
    y = np.zeros(ns(dur + 0.5))
    for k in range(9):
        G._place_mono(y, coin(r, 4200 * 0.93 ** k) * 0.7, k * dur / 9)
    n = ns(dur)
    tc = np.arange(n) / SR
    G._place_mono(y, bp(r.standard_normal(n), 1500, 6000, 1) * np.clip(tc / 0.1, 0, 1) * np.clip((dur - tc) / 0.3, 0, 1) * 0.3, 0)
    return y


def slap(r):
    t = tt(0.3)
    return mx(bp(r.standard_normal(len(t)), 300, 6000, 1) * np.exp(-t / 0.025), Fo.wood_tap(r, 260, 1.3))


def squeak(r, f0=900, f1=1400, dur=0.18):
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    return (np.sin(phase(f)) + 0.4 * np.sin(2 * phase(f))) * np.clip(t / 0.01, 0, 1) * np.clip((dur - t) / 0.03, 0, 1)


def tap_water(dur, r):
    n = ns(dur)
    tc = np.arange(n) / SR
    e = np.clip(tc / 0.15, 0, 1) * np.clip((dur - tc) / 0.3, 0, 1)
    return bp(r.standard_normal(n), 500, 6000, 1) * e * (0.8 + 0.2 * np.sin(TAU * 7 * tc)) * 0.5 + G.bubbles(dur, r, 25) * 0.6


def skitter(dur, r):
    out = np.zeros((2, ns(dur)))
    for k in range(4):
        e = Fo.env_pts(dur, [(0, 0), (0.2, 1), (0.8, 1), (1, 0)])
        place(out, pan(Fo.grains(dur, r, 70.0, 2500, 9000, (0.0005, 0.002), env=e), -0.8 + 0.5 * k), 0.0)
    return out


def whoosh(r, d=0.5):
    return G.whoosh(d, r, 0.3, 400, 2600, 0.8, 0.15, 0.2)


# ---------------------------------------------------------------- ambience beds
def _bed_square(d, r):
    x = G.breeze(d, r, 0.6, 0.15, 1000)
    x += pan(G.bird_chirps(d, r, 0.6, "sparrow") * 0.1, 0.5)
    x += pan(G.babble(d, r, 130, 1.0) * 0.05, -0.5) + pan(G.babble(d, r, 210, 1.15) * 0.04, 0.3)
    return x


def _bed_yard(d, r):
    return G.breeze(d, r, 0.5, 0.15, 900) + pan(G.bird_chirps(d, r, 0.8, "blackbird") * 0.08, -0.4)


def _bed_golden(d, r):
    return G.breeze(d, r, 0.7, 0.2, 1200) + pan(G.bird_chirps(d, r, 0.8, "sparrow") * 0.1, 0.4) + widen(G.crickets(d, r, 2) * 0.01, r, 9, 1.0)


def _bed_night(d, r):
    return G.breeze(d, r, 0.4, 0.1, 600) + widen(G.crickets(d, r, 4) * 0.05, r, 9, 1.0)


def _bed_room(d, r):
    return Fo.room_tone(d, r, 80, 1200)


def _bed_bath(d, r):
    return Fo.room_tone(d, r, 100, 1500) + pan(G.bubbles(d, r, 6) * 0.25, 0.2)


def _bed_morning(d, r):
    return G.breeze(d, r, 0.5, 0.15, 1100) + pan(G.bird_chirps(d, r, 1.0, "sparrow") * 0.12, 0.5) + \
        pan(G.bird_chirps(d, r, 0.6, "blackbird") * 0.08, -0.5)


BEDS = {
    "yard": (_bed_yard, -25, "hustler's yard: breeze, blackbird"),
    "square": (_bed_square, -24, "town square: breeze, sparrows, distant townsfolk chatter"),
    "bath": (_bed_bath, -26, "bathroom: room tone, soft bubbles"),
    "golden": (_bed_golden, -24, "golden yards: warm breeze, sparrows, first crickets"),
    "treasury": (_bed_room, -29, "governor's treasury: room tone"),
    "night": (_bed_night, -22, "night: crickets, low breeze"),
    "morning": (_bed_morning, -24, "morning: birdsong, breeze"),
    "kidroom": (_bed_room, -28, "kid room: room tone"),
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
        xf = 0.12
        t0 = max(0.0, S(a) - xf / 2)
        t1 = T.DUR if b == T.NSHOTS else T.S_end(b) + xf / 2
        gen, lvl, desc = BEDS[s]

        def g(gen=gen, d=t1 - t0, seed=700 + i, first=(a == 1), last=(b == T.NSHOTS)):
            return fades(gen(d, rng(seed)), 0.003 if first else xf, 0.0 if last else xf), 0.0
        C.append(Cue(t0, "bed_" + s, f"{desc} (shots {a}-{b})", g, lvl, "bed", send=0.0, anchor=f"S{a}"))
    return C


def cues():
    C = bed_cues()
    R = rng(1878)
    rr = lambda: rng(int(R.integers(1 << 30)))

    def add(t, name, desc, fn, level, p=0.0, a=0.0, anchor="", send=0.1):
        C.append(Cue(t, name, desc, (lambda fn=fn, a=a: (fn(), a)), level, "event", p, None, send, anchor))

    for n in (5, 18, 25, 30, 34, 36):
        add(S(n), "swish", f"transition swish into shot {n}", lambda r=rr(): whoosh(r), -20, a=0.25, anchor=f"S{n}", send=0.15)

    # 1-2 hook: baby cobra, rows of baskets
    add(0.05, "hiss", "baby cobra hiss from the basket", lambda r=rr(): hiss(r, 0.6), -17, 0.2, anchor="S1")
    add(S(2, 0.2), "hiss_chorus", "rows of baskets: swaying cobras hiss", lambda r=rr(): hiss_chorus(0.9, r, 6), -18, anchor="S2+0.2")
    add(S(2, 0.5), "rattle", "rattle shake", lambda r=rr(): snake_rattle(r, 0.5), -20, -0.4, anchor="S2+0.5")
    # 3-4 bounty desk
    add(S(3, 0.1), "bucket", "bucket of limp cobras clanks onto the desk", lambda r=rr(): bucket(r), -14, -0.2, anchor="S3+0.1")
    add(T.COIN_SLAP, "COIN_SLAP", "gold coin SLAPS the desk (picture kick)", lambda r=rr(): coin_slap(r), -7, anchor="WF 'paying'")
    add(WE(P("them")), "clink", "coin clink in his palm", lambda r=rr(): coin(r), -15, 0.2, anchor="end 'them.'")
    # 5 square
    add(S(5, 0.1), "slither", "cobras slither over the cobbles", lambda r=rr(): hiss_chorus(1.2, r, 5), -17, anchor="S5+0.1")
    add(S(5, 0.7), "whoa", "townsfolk yelp, leap onto barrels", lambda r=rr(): G.whoa(r), -17, -0.3, anchor="S5+0.7")
    # 6-8 shoes, laundry, soup
    add(W(P("shoes")), "shoe_pop", "cobra POPS out of a boot", lambda r=rr(): pop(r), -10, -0.2, anchor="W 'shoes'")
    add(S(7, 0.05), "laundry", "laundry basket rustle", lambda r=rr(): Fo.rustle(0.6, r, 1.0), -15, 0.2, anchor="S7")
    add(W(P("laundry"), 0.4), "shriek", "the washer SHRIEKS", lambda r=rr(): shriek(r), -14, 0.3, anchor="W 'laundry'+0.4")
    add(S(8, 0.02), "bloop", "soup bloop", lambda r=rr(): bloop(r, 260), -17, anchor="S8")
    add(T.SOUP, "SOUP", "cobra out of the soup: bloop + splash (picture kick)", lambda r=rr(): np.concatenate([bloop(r, 200), lp(_m(G.splash_big(r))[:ns(0.8)], 5000, 1) * 0.5]), -9, anchor="WF 'soup'")
    # 9-11 hammer + sign
    add(W(P("nails")), "hammer", "hammer tap on the nail", lambda r=rr(): G.hammer_hit(r, 0.6), -13, anchor="W 'nails'")
    add(W(P("sign")), "hammer", "hammer tap", lambda r=rr(): G.hammer_hit(r, 0.7), -12, anchor="W 'sign:'")
    add(T.HAMMER1, "HAMMER", "big hammer blow on the bounty sign (picture kick)", lambda r=rr(): G.hammer_hit(r, 1.0), -7, anchor="WF 'one'")
    # 12 bath
    add(S(12), "tap", "brass tap fills the bath: running water + bubbles", lambda r=rr(), d=S(13) - S(12) + 0.1: tap_water(d, r), -16, anchor="S12->S13")
    add(W(P("bath")), "duck", "rubber duck squeak", lambda r=rr(): squeak(r), -16, 0.3, anchor="W 'bath.'")
    # 13 queue
    add(S(13, 0.3), "bucket", "bucket clank in the queue", lambda r=rr(): bucket(r), -16, -0.3, anchor="S13+0.3")
    for wi in (P("works"), P("cobras", P("drag")), P("bucket", P("drag"))):
        add(W(wi, 0.1), "payout", "clerk pays out: coin clink", lambda r=rr(): coin(r), -15, 0.25, anchor=f"W{wi}+0.1")
    # 14 counter
    for wi in (P("Twelve"), P("forty"), P("three hundred")):
        add(W(wi), "flip", "flip counter clacks over", lambda r=rr(): flips(r, 0.3, 25, 35), -12, 0.1, anchor=f"W{wi}")
    # 15-17
    add(WE(P("math")), "ding", "idea ding", lambda r=rr(): Fo.ding(r, 2349), -19, 0.2, anchor="end 'math.'", send=0.2)
    add(W(P("grow")), "wink", "wink sparkle on 'grow'", lambda r=rr(): Fo.sparkle(r, 0.5, 5), -19, 0.3, anchor="W 'grow'")
    i2 = P("two", P("starts"))
    add(W(i2, -0.2), "pop", "baby cobra 1 pops out", lambda r=rr(): pop(r, 600, 1500), -14, -0.2, anchor="W 'two.'-0.2")
    add(W(i2, 0.05), "pop", "baby cobra 2 pops out", lambda r=rr(): pop(r, 700, 1700), -14, 0.2, anchor="W 'two.'+0.05")
    # 18-20 golden boom
    add(S(18, 0.2), "hiss_chorus", "200 baskets: swaying hiss chorus", lambda r=rr(): hiss_chorus(1.4, r, 8), -19, anchor="S18+0.2")
    add(S(19, 0.1), "fence", "neighbours peek over the fence: wood creak", lambda r=rr(): G.creak(0.5, r, 90, 150), -16, 0.4, anchor="S19+0.1")
    add(W(P("on", P("catch"))), "slide", "sly slide whistle up", lambda r=rr(): Fo.slide_whistle(r, 700, 1400, 0.3) * 0.6, -19, anchor="W 'on,'")
    add(W(P("farm")), "hiss_chorus", "every backyard hisses", lambda r=rr(): hiss_chorus(1.0, r, 8), -19, anchor="W 'farm.'")
    # 21 counter crazy, 22 gold melts
    add(S(21, 0.05), "COUNTER", "counter flip-clacks speeding to a whirr", lambda r=rr(): flips(r, 1.3, 8, 60, True), -10, anchor="S21+0.05")
    add(W(P("crazy")), "steam", "counter smokes: steam hiss", lambda r=rr(): Fo.frost_hiss(r, 0.9), -15, 0.3, anchor="W 'crazy,'")
    add(W(P("crazy"), 0.2), "sparks", "counter sparks crackle", lambda r=rr(): sparks(r), -15, -0.3, anchor="W 'crazy,'+0.2")
    add(W(P("melts")), "melt", "gold pile melts: coins slide down + sizzle", lambda r=rr(): melt(r), -13, anchor="W 'melts'")
    add(W(P("July")), "drop", "sweat drop plip", lambda r=rr(): bloop(r, 900) * 0.6, -19, 0.3, anchor="W 'July.'")
    # 23-24 doubles
    add(T.DOUBLES, "SIGN_SLAP", "'2 GOLD COINS!' sign SLAPPED on (picture kick)", lambda r=rr(): slap(r), -7, anchor="WF 'doubles'")
    add(S(24, 0.3), "baskets", "stacks of baskets thump down", lambda r=rr(): Fo.wood_tap(r, 220, 1.0), -15, -0.3, anchor="S24+0.3")
    add(W(P("farms")), "baskets", "more baskets thump", lambda r=rr(): Fo.wood_tap(r, 250, 1.0), -15, 0.3, anchor="W 'farms.'")
    # 25-28 night
    add(W(P("over a fence")), "FENCE", "fence creaks as he climbs", lambda r=rr(): G.creak(0.9, r, 70, 130), -13, anchor="W 'over'")
    add(S(26, 0.3), "hiss_dark", "baskets in the dark: soft hiss swell", lambda r=rr(): hiss_chorus(1.2, r, 6), -21, anchor="S26+0.3")
    add(W(P("Thousands")), "swarm", "crane up on 'Thousands': hiss swarm swell", lambda r=rr(): hiss_chorus(1.5, r, 14), -15, anchor="W 'Thousands'")
    add(T.RIP, "RIP", "bounty sign RIPPED off the board (picture kick)", lambda r=rr(): Fo.envelope_rip(r, 0.5), -8, anchor="WF 'spot.'")
    add(S(28, 0.2), "basket_creak", "farmers slump on baskets: wicker creak", lambda r=rr(): G.creak(0.6, r, 120, 90), -17, -0.3, anchor="S28+0.2")
    # 29 open the baskets
    i_open = P("open the baskets")
    for k in range(3):
        add(W(i_open, k * 0.15), "lid", "wicker lid pops", lambda r=rr(): pop(r, 300, 800) * 0.7 + 0, -13, -0.5 + 0.5 * k, anchor=f"W 'open'+{k * 0.15:.2f}")
    add(W(i_open + 1), "SWARM_RUSH", "hiss swarm RUSH: cobras pour into the street", lambda r=rr(): hiss_chorus(1.4, r, 18) + st(G.whoosh(1.4, r, 0.5, 200, 2000, 1.0, 0.2, 0.3)) * 0.5, -10, anchor="W 'the baskets'")
    # 30-31 morning bath
    add(W(P("sinks")), "sink", "governor sinks into the bath: slosh", lambda r=rr(): lp(_m(G.splash_big(r))[:ns(0.9)], 3000, 1) * 0.4, -14, anchor="W 'sinks'")
    add(W(P("something")), "bloop", "single bubble bloop in the silence", lambda r=rr(): bloop(r, 350), -16, anchor="W 'something'")
    add(T.RISE, "RISE", "cobra RISES out of the bubbles: splash + water pouring (picture kick)", lambda r=rr(): _m(G.splash_big(r))[:ns(1.2)], -7, anchor="WF 'out'")
    add(T.RISE + 0.15, "hiss", "bath cobra hiss in his face", lambda r=rr(): hiss(r, 0.8), -12, 0.1, anchor="WF 'out'+0.15")
    # 32-33 aftermath
    add(S(32, 0.2), "hiss_chorus", "square overrun: hiss chorus", lambda r=rr(): hiss_chorus(1.5, r, 10), -18, anchor="S32+0.2")
    add(S(33, 0.2), "coil", "cobra coiled on the sign: hiss + wood creak", lambda r=rr(): mx(hiss(r, 0.7), _m(G.creak(0.5, r, 80, 120)) * 0.5), -16, -0.2, anchor="S33+0.2")
    # 34-35 kid room
    add(W(P("dollar")), "dollar", "dollar note crinkle", lambda r=rr(): Fo.paper_rustle(r, 0.3), -16, 0.2, anchor="W 'dollar'")
    add(S(35, 0.05), "jar", "jar lid pops", lambda r=rr(): pop(r, 500, 1100), -13, anchor="S35")
    add(S(35, 0.2), "bugs", "bugs skitter all over the room", lambda r=rr(), d=S(36) - S(35) - 0.2: skitter(d, r), -15, anchor="S35+0.2->S36")
    # 36-38 gate sign, mirror, final hammer
    add(W(P("cobra effect")), "gate_hiss", "gate-post cobra hiss on 'cobra'", lambda r=rr(): hiss(r, 0.5), -17, 0.3, anchor="W 'cobra'")
    add(W(P("breeding", 200)), "baby_hiss", "baby cobra hiss in the yard", lambda r=rr(): hiss(r, 0.5), -17, -0.2, anchor="W 'breeding'")
    add(W(P("nailed")), "hammer", "hammer tap", lambda r=rr(): G.hammer_hit(r, 0.7), -12, anchor="W 'nailed'")
    add(W(P("a new sign")), "hammer", "hammer tap", lambda r=rr(): G.hammer_hit(r, 0.7), -12, anchor="W 'a new'")
    add(T.FINAL, "FINAL_HAMMER", "FINAL hammer blow (picture kick + flash), rings to the hard stop", lambda r=rr(): G.hammer_hit(r, 1.2), -6, anchor="WF 'sign.'")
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
    out += 0.5 * convolve_st(send, room)
    return hp(out, 25, 2), C

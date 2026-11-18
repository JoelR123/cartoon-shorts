# Original playful-sneaky comedy-caper score for THE COBRA EFFECT, composed and synthesized here (numpy/scipy only).
# 126 bpm swing: pizzicato upright bass, brushes/hats/claps, a reedy clarinet "slither" motif built on chromatic
# smears (clarinet bends), muted-trumpet comic stings, celesta sparkles. No snake-charmer melody anywhere.
# Every section boundary, stop and hit is keyed to cobra_words.json (timeline.W / WF / S); each groove's beat grid is
# re-anchored where the band (re)enters, so a new voice re-times the score.
#
#   1 day hustle      shots 1-15   D minor groove; stings on coin slap / soup / hammer / "works!"; stop-time on the
#                                  counter numbers "Twelve... forty... three hundred."; tiptoe pizz under "does the math."
#   2 business boom   shots 16-24  up a tone to E minor, claps + kick + stabs; melting clarinet on "melts"; hits on
#                                  both "doubles"
#   3 night           shots 25-28  low, sparse tiptoe pizz + drone + low clarinet; "Thousands" sting; rip stab; sad wah
#   4 open the baskets shot 29     snare roll + chromatic clarinet/bass rush + cymbal swell
#   5 morning bath    shots 30-31  F major lazy waltz -> hard STOP before "and something rises" -> sting on the cobra
#   6 reveal          shots 32-36  sly two-feel, kid-room celesta, break, full groove on "It's called", button on "effect."
#   7 last line       shots 37-38  groove, stop-time hammer taps, final tutti on the last hammer, hard stop at the cut
import numpy as np
from dsp import SR, ns, rng, pan, place, dbg, make_ir, convolve_st, integrated, hp, ramp
import instruments as I
import timeline as T

N = T.N
BPM = 126.0
Q = 60.0 / BPM
SWING = 0.63
F = I.m2f

CH = {
    "Dm6": (38, [38, 41, 45, 47], [59, 62, 65, 69]),
    "Dm": (38, [38, 41, 45, 48], [57, 62, 65, 69]),
    "Gm6": (43, [43, 46, 50, 40], [58, 62, 64, 67]),
    "A7b9": (45, [45, 49, 52, 43], [55, 58, 61, 64]),
    "Bb7": (46, [46, 50, 41, 44], [56, 62, 65, 68]),
    "E7": (40, [40, 44, 47, 50], [56, 62, 64, 68]),
    "Eb7": (39, [39, 43, 46, 49], [55, 61, 63, 67]),
    "F": (41, [41, 45, 48, 36], [60, 65, 69, 72]),
    "C7": (36, [36, 40, 43, 46], [58, 64, 67, 70]),
    "Bb": (46, [46, 50, 41, 45], [58, 62, 65, 70]),
    "Dadd9": (38, [38], [57, 62, 64, 66, 69, 74]),
}


def _tr(name, new, k):
    r, tones, voi = CH[name]
    CH[new] = (r + k, [m + k for m in tones], [m + k for m in voi])


for _a, _b in (("Dm6", "Em6"), ("Gm6", "Am6"), ("A7b9", "B7b9"), ("Bb7", "C7#")):
    _tr(_a, _b, 2)

# slithery clarinet motif, 4 bars over i6 i6 iv6 V7b9 (D minor): (bar, beat, beats, midi[, bend=(c0, c1, frac)])
MOTIF = [
    (0, 0.5, .4, 69, (-100, 0, .5)), (0, 1.0, .3, 70), (0, 1.5, .3, 69), (0, 2.0, 1.3, 74, (-300, 0, .55)),
    (1, 0.5, .3, 73), (1, 1.0, .3, 72), (1, 1.5, .3, 71), (1, 2.0, .3, 70), (1, 2.5, 1.0, 69, (0, -35, 1.0)),
    (2, 0.0, .3, 67), (2, 0.5, .3, 70), (2, 1.0, .3, 74), (2, 1.5, 1.1, 76, (-200, 0, .5)), (2, 3.0, .3, 74), (2, 3.5, .3, 73),
    (3, 0.0, .3, 70), (3, 0.5, .3, 69), (3, 1.0, .3, 68), (3, 1.5, .3, 67), (3, 2.0, 1.4, 73, (300, 0, .6)),
]
# celesta call / muted-trumpet answer for the sly reveal (over Dm6 Dm6 Gm6 A7b9)
CALL = [(0, 0.5, .3, 81), (0, 1.0, .3, 86), (0, 1.5, .3, 85), (0, 2.0, .8, 84), (2, 0.5, .3, 79), (2, 1.0, .3, 82),
        (2, 1.5, .3, 86), (2, 2.0, .8, 85)]
ANSWER = [(1, 1.5, .3, 74), (1, 2.0, .3, 73), (1, 2.5, .7, 72), (3, 1.5, .3, 70), (3, 2.0, .3, 69), (3, 2.5, .3, 68),
          (3, 3.0, .6, 69)]


def pos(t_bar, beat):
    fl = np.floor(beat)
    return t_bar + (fl + (SWING if abs(beat - fl - 0.5) < 1e-6 else beat - fl)) * Q


class Band:
    def __init__(self):
        self.tr = {}
        self.cues = []

    def add(self, name, x, t, p=0.0, g=1.0):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
        place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)

    def merge(self, other, mask):
        for k, x in other.tr.items():
            if k not in self.tr:
                self.tr[k] = np.zeros((2, N))
            self.tr[k] += x * mask[None, :]
        self.cues += other.cues


def window(a, b, fin=0.2, fout=0.3):
    t = np.arange(N) / SR
    m = np.clip((t - a) / max(fin, 1e-4), 0, 1)
    m = np.minimum(m, np.clip(1 - (t - b) / max(fout, 1e-4), 0, 1))
    return 0.5 - 0.5 * np.cos(np.pi * m)


_SEED = [0]


def R():
    _SEED[0] += 1
    return rng(6600 + _SEED[0])


def clar(b, m, t, d, vel=0.6, bend=None, p=-0.2, name="clar"):
    b.add(name, I.clarinet(F(m), d, vel, R(), bend=bend), t, p)


# ================================================================ groove engine
def groove(b, t0, t1, loop, arr, motif=None, motif_tr=0, call=None, answer=None):
    """swing groove from t0 (bar 1 downbeat) until t1. arr(t) -> set of active parts at bar start t."""
    bar = 4 * Q
    k = 0
    rr = R()
    while True:
        tb = t0 + k * bar
        if tb >= t1:
            break
        c, nc = loop[k % len(loop)], loop[(k + 1) % len(loop)]
        root, tones, voi = CH[c]
        A = arr(tb)
        if "bass" in A or "bass2" in A:
            if "bass2" in A:
                notes = [(0, tones[0], 1.2), (2, tones[2], 1.2)]
            else:
                appr = CH[nc][0] + (1 if rr.uniform() < 0.5 else -1)
                mid = [tones[1], tones[2]] if rr.uniform() < 0.6 else [tones[2], tones[1]]
                notes = [(0, tones[0], 0.7), (1, mid[0], 0.6), (2, mid[1], 0.6), (3, appr, 0.55)]
            for (bt, m, d) in notes:
                t = tb + bt * Q
                if t < t1:
                    while m > 50:
                        m -= 12
                    while m < 33:
                        m += 12
                    v = (0.88 if bt in (0, 2) else 0.76) * rr.uniform(0.93, 1.03)
                    b.add("bass", I.upright(F(m), d * Q, v, R(), bright=0.38), t + rr.normal(0, 0.003), -0.05)
            if "bass" in A and "pop" in A and tb + 3.6 * Q < t1:      # bouncy octave pop on the swung & of 2 / 4
                for bt in (1.5, 3.5):
                    b.add("bass", I.upright(F(tones[0] + 12 if tones[0] + 12 <= 55 else tones[0]), 0.1, 0.5, R(), bright=0.5),
                          pos(tb, bt), -0.05)
        for bt in range(4):
            t = tb + bt * Q
            if t >= t1:
                break
            if "brush" in A:
                b.add("brush", I.brush(0.55 if bt % 2 else 0.4, R(), dur=0.4, swish=True), t - 0.04, 0.15)
                if bt in (1, 3):
                    b.add("snare", I.snare(0.22, R(), dur=0.2, tune=1.15, snappy=0.7), t + 0.004, 0.1)
            if "hats" in A:
                b.add("hats", I.hat(0.6 if bt in (1, 3) else 0.42, R()), t, 0.35)
                if (bt in (1, 3) or "hats8" in A) and pos(tb, bt + 0.5) < t1:
                    b.add("hats", I.hat(0.32, R()), pos(tb, bt + 0.5), 0.35)
            elif "foot" in A and bt in (1, 3):
                b.add("hats", I.hat(0.38, R()), t, 0.3)
            if "kick" in A and (bt in (0, 2) or ("kick4" in A)):
                b.add("kick", I.kick_soft(0.6 if bt == 0 else 0.45, R()), t, 0.0)
            if "snap" in A and bt in (1, 3):
                b.add("snap", I.snap(0.6, R()), t + 0.006, -0.3)
            if "clap" in A and bt in (1, 3):
                b.add("clap", I.clap(0.7, R()), t + 0.004, 0.0)
                b.add("clap", I.clap(0.45, R()), t + 0.011, -0.4)
        if "stabs" in A and (k % 2 == 1 or "stabs2" in A):
            t = pos(tb, 3.5)
            if t < t1 - 0.05:
                for j, m in enumerate(CH[nc][2][-2:]):
                    b.add("mtpt", I.muted_tpt(F(m + 12 if m < 62 else m), 0.13, 0.6, R(), scoop=-25), t + 0.004 * j, 0.25 - 0.3 * j)
        if "cel" in A and k % 4 == 0:
            for j, m in enumerate(sorted(voi)[-3:][::-1]):
                t = pos(tb, 2.0 + 0.5 * j)
                if t < t1:
                    b.add("cel", I.celesta(F(m + 24 if m < 70 else m + 12), 0.5, R()), t, 0.4)
        if motif and "mel" in A:
            for ev in motif:
                mb, bt, d, m = ev[:4]
                bend = ev[4] if len(ev) > 4 else None
                if mb == k % 4:
                    t = pos(tb, bt)
                    if t < t1 - 0.05:
                        clar(b, m + motif_tr, t, min(d * Q, t1 - t), 0.6, bend)
        if call and "call" in A:
            for (mb, bt, d, m) in call:
                if mb == k % 4 and pos(tb, bt) < t1 - 0.05:
                    b.add("cel", I.celesta(F(m), 0.6, R(), dur=1.0), pos(tb, bt), 0.35)
        if answer and "answer" in A:
            for (mb, bt, d, m) in answer:
                if mb == k % 4 and pos(tb, bt) < t1 - 0.05:
                    b.add("mtpt", I.muted_tpt(F(m), d * Q, 0.62, R(), scoop=-40), pos(tb, bt), -0.25)
        k += 1
    return k


def chord_stab(b, name, t, chord, vel=0.7, dur=0.14, kind="mute", tr=12, p=0.0):
    for j, m in enumerate(CH[chord][2]):
        mm = m + tr if m + tr < 86 else m
        if kind == "mute":
            x = I.muted_tpt(F(mm), dur, vel, R(), scoop=-25)
        else:
            x = I.brass(F(mm), dur, vel, R(), "stab", scoop=-15)
        b.add(name, x, t + 0.003 * j, p + 0.15 * (j - 1.5))


def sting(b, t, chord, big=1.0, cym=True, tuba=True, desc=None):
    chord_stab(b, "hit", t, chord, 0.6 + 0.25 * big, 0.18 + 0.2 * big, kind="open", tr=0)
    if tuba:
        b.add("hit", I.brass(F(CH[chord][0]), 0.3 + 0.2 * big, 0.8, R(), "tuba"), t, 0.0)
    b.add("hit", I.kick_soft(0.9 * big, R(), 48), t, 0.0)
    if cym:
        b.add("hit", I.cymbal(0.3 * big, R(), dur=1.2), t, 0.0)
    if desc:
        b.cues.append((t, desc))


# ================================================================ score
def build():
    b = Band()
    sh = T.shot_at
    W, S, WF, WE, P = T.W, T.S, T.WF, T.word_end, T.P

    # ---------------- 1 day hustle: groove from sample 0 to the counter numbers
    i12 = P("Twelve")
    stop1 = W(i12) - 0.03
    a1 = Band()

    def arr1(t):
        s = sh(t + 0.01)
        if s <= 2:
            return {"bass", "foot", "cel", "mel"}
        if s <= 4:
            return {"bass", "hats", "brush", "mel", "pop"}
        if s <= 8:
            return {"bass", "hats", "brush", "kick", "mel", "stabs", "pop"}
        if s <= 11:
            return {"bass", "hats", "kick", "stabs", "cel"}
        if s == 12:
            return {"bass2", "brush", "cel"}
        return {"bass", "hats", "brush", "kick", "stabs", "mel", "pop"}
    groove(a1, 0.0, stop1, ["Dm6", "Dm6", "Gm6", "A7b9", "Dm6", "Dm6", "Bb7", "A7b9"], arr1, motif=MOTIF)
    b.merge(a1, window(-1, stop1, 0.0, 0.03))
    b.cues.append((0.0, "1 day hustle: D minor swing groove from sample 0 (pizz bass, celesta, clarinet slither motif)"))
    b.cues.append((S(3), "groove adds hats, brushes, octave bass pops"))
    b.cues.append((S(5), "town crawling: kick + muted-trumpet stabs join"))
    # opener: pizz + celesta + clarinet smear up
    b.add("hit", I.upright(F(38), 0.5, 1.0, R()), 0.0, 0.0)
    b.add("hit", I.celesta(F(86), 0.6, R()), 0.0, 0.4)
    clar(b, 62, 0.0, 0.5, 0.55, (-500, 0, 0.8), name="hit")
    b.cues.append((0.0, "opener: pizz D + celesta D6 + clarinet smear up to D5"))
    # coin slap (picture kick)
    b.add("hit", I.kick_soft(0.9, R(), 50), T.COIN_SLAP, 0.0)
    chord_stab(b, "hit", T.COIN_SLAP, "Dm6", 0.6, 0.1)
    b.add("hit", I.celesta(F(93), 0.55, R()), T.COIN_SLAP + 0.02, 0.4)
    b.cues.append((T.COIN_SLAP, "coin-slap hit (kick + muted stab + celesta ting) on 'paying'"))
    # shoes / laundry / soup: rising muted-trumpet 'bwap's
    for i, (t, m) in enumerate([(W(P("shoes")), 74), (W(P("laundry")), 77), (T.SOUP, 81)]):
        b.add("hit", I.muted_tpt(F(m), 0.16 if i < 2 else 0.4, 0.65, R(), scoop=-60, fall=0 if i < 2 else -2.0,
                                 wah=[(0.02, 0.14)] if i < 2 else [(0.03, 0.18), (0.22, 0.4)]), t, 0.15 * (i - 1))
    b.cues.append((W(P("shoes")), "muted-trumpet 'bwap' stings rising on 'shoes' / 'laundry' / 'soup' (wah-wah fall on soup)"))
    # governor's hammer: band kicks on the 3 hammer blows, the last = picture kick
    for t, v in ((W(P("nails")), 0.6), (W(P("sign")), 0.6), (T.HAMMER1, 1.0)):
        b.add("hit", I.kick_soft(v, R(), 50), t, 0.0)
        b.add("hit", I.upright(F(38 if v < 1 else 33), 0.2, 0.8, R()), t, 0.0)
    chord_stab(b, "hit", T.HAMMER1, "Dm6", 0.7, 0.16)
    b.add("hit", I.cymbal(0.25, R(), dur=0.9), T.HAMMER1, 0.0)
    b.cues.append((T.HAMMER1, "band hit with the hammer on 'one' (picture kick) after two lighter kicks on 'nails' / 'sign:'"))
    # "Problem solved," smug button, then the bath
    tps = WE(P("solved")) + 0.02
    chord_stab(b, "hit", tps, "Dm6", 0.5, 0.1)
    b.add("hit", I.celesta(F(98), 0.5, R()), tps + 0.08, 0.4)
    b.cues.append((tps, "smug little button after 'Problem solved,'"))
    b.cues.append((S(12), "bath shot: groove thins to two-feel + celesta"))
    tw = W(P("works"))
    sting(b, tw, "Dm", 0.6, desc="'works!' hit: open-brass stab + tuba + kick + cymbal, full groove back")
    # counter numbers: stop-time hits, each higher
    nums = [(W(i12), "Dm6", 0), (W(P("forty")), "Dm6", 3), (W(P("three hundred")), "Dm6", 5), (W(P("three hundred") + 1), "Dm6", 7)]
    for j, (t, c, k) in enumerate(nums):
        for mm in CH[c][2][-3:]:
            b.add("hit", I.muted_tpt(F(mm + 12 + k), 0.12 if j < 3 else 0.35, 0.7, R(), scoop=-25), t, 0.2)
        b.add("hit", I.upright(F(38 + k), 0.3, 0.95, R()), t, 0.0)
        b.add("hit", I.kick_soft(0.7 if j < 3 else 1.0, R()), t, 0.0)
        b.add("hit", I.celesta(F(86 + k), 0.55, R()), t + 0.03, 0.4)
        if j == 3:
            b.add("hit", I.cymbal(0.35, R(), dur=1.2), t, 0.0)
        b.add("snare", I.snare(0.5, R(), dur=0.2), t, 0.05)
    b.cues.append((W(i12), "STOP-TIME on the counter: stab + pizz + kick + celesta on 'Twelve...' 'forty...' 'three' 'hundred.' (each higher, cymbal on 'hundred')"))
    # tiptoe pizz under "But our guy does the math." + idea ding
    t3, t3e = S(15), S(16)
    tip = [(0, 50), (1, 45), (2, 50), (3, 53), (4, 52), (5, 51), (6, 50), (7, 49)]
    for bt, m in tip:
        t = t3 + 0.05 + bt * Q * 0.5
        if t < t3e - 0.1:
            b.add("bass", I.upright(F(m), 0.1, 0.6, R(), bright=0.45), t, 0.0)
    td = WE(P("math")) + 0.03
    for j, m in enumerate([93, 100]):
        b.add("hit", I.celesta(F(m), 0.55, R()), td + 0.07 * j, 0.4)
    b.cues.append((t3, "tiptoe pizz alone under 'But our guy does the math.', celesta idea 'ting-ting' after 'math.'"))

    # ---------------- 2 business boom (shots 16-24): up a whole tone, claps
    tb0 = S(16)
    tb1 = S(25) - 0.03
    a2 = Band()
    i_melt = P("melts")

    def arr2(t):
        s = sh(t + 0.01)
        if s == 16:
            return {"bass", "snap", "foot", "mel"}
        if s == 17:
            return {"bass", "hats", "kick", "snap", "mel", "pop"}
        if s == 22:
            return {"bass2", "hats", "brush"}
        return {"bass", "hats", "hats8", "kick", "clap", "stabs", "cel", "mel", "pop"}
    groove(a2, tb0, tb1, ["Em6", "Em6", "Am6", "B7b9", "Em6", "Em6", "C7#", "B7b9"], arr2, motif=MOTIF, motif_tr=2)
    b.merge(a2, window(tb0 - 0.02, tb1, 0.02, 0.03))
    b.cues.append((tb0, "2 business boom: groove jumps up a tone to E minor, sly ('Why hunt cobras...'), clarinet up"))
    b.cues.append((S(18), "golden boom: full band, claps on 2 & 4, straight hats, stabs every other bar, celesta"))
    b.add("hit", I.celesta(F(88), 0.55, R()), W(P("grow")) + 0.05, 0.4)
    b.add("hit", I.celesta(F(95), 0.55, R()), W(P("grow")) + 0.13, 0.4)
    b.cues.append((W(P("grow")), "wink ting on 'grow'"))
    i_two = P("two", P("starts"))
    for j in range(2):
        b.add("hit", I.muted_tpt(F(76 + 3 * j), 0.1, 0.6, R(), scoop=-50), W(i_two) + 0.15 * j, 0.2 - 0.4 * j)
    b.cues.append((W(i_two), "two muted 'pip-pop's on 'two.' (two baby cobras)"))
    i_200 = P("two hundred")
    chord_stab(b, "hit", W(i_200 + 1), "Em6", 0.7, 0.14)
    b.add("hit", I.kick_soft(0.8, R()), W(i_200 + 1), 0.0)
    b.cues.append((W(i_200 + 1), "stab on 'two hundred.'"))
    sting(b, W(P("farm")), "Em6", 0.5, desc="hit on 'cobra farm.'")
    # counter goes crazy: rising chromatic clarinet run over the whirr
    tc = S(21) + 0.05
    for j in range(14):
        clar(b, 64 + j, tc + j * 0.075, 0.09, 0.55, name="hit", p=0.2)
    b.cues.append((tc, "'counter goes crazy': clarinet chromatic run up E4-F5 over the whirr"))
    # gold melts: long melting clarinet smear down + muted-trumpet fall
    tm = W(i_melt)
    clar(b, 76, tm, 1.0, 0.6, (0, -900, 1.0), name="hit", p=0.1)
    b.add("hit", I.muted_tpt(F(71), 0.7, 0.55, R(), scoop=-20, fall=-6.0), tm + 0.25, -0.2)
    b.add("hit", I.celesta(F(84), 0.45, R()), W(P("July")) + 0.05, 0.4)
    b.cues.append((tm, "'melts': clarinet melts down a major 6th (bend) + muted-trumpet fall; celesta drip on 'July.'"))
    sting(b, T.DOUBLES, "Em6", 1.0, desc="BIG hit with the sign slap on 'doubles' (picture kick)")
    i_d2 = P("doubles", P("course"))
    chord_stab(b, "hit", W(i_d2), "Em6", 0.75, 0.2, kind="open", tr=2)
    b.add("hit", I.kick_soft(0.9, R()), W(i_d2), 0.0)
    b.add("hit", I.cymbal(0.3, R(), dur=1.0), W(i_d2), 0.0)
    b.cues.append((W(i_d2), "second 'doubles' hit, a tone higher"))
    chord_stab(b, "hit", tb1, "Em6", 0.5, 0.1)
    b.cues.append((tb1, "button into the night"))

    # ---------------- 3 night (shots 25-28): sneaky, sparse, low
    tn0, tn1 = S(25), W(P("so they open")) - 0.02
    bN = Band()
    bN.add("drone", I.drone([F(26), F(38), F(45)], tn1 - tn0 + 0.4, 0.7, R(), att=0.5, rel=0.4), tn0 - 0.1)
    line = [38, 37, 36, 35, 34, 33, 34, 37]
    k = 0
    while tn0 + k * Q < tn1 - 0.1:
        t = tn0 + k * Q
        m = line[(k // 2) % len(line)] if k % 2 == 0 else line[(k // 2) % len(line)] + 7
        bN.add("bass", I.upright(F(m), 0.12, 0.62 if k % 2 == 0 else 0.45, R(), bright=0.3), t, 0.0)
        if k % 4 == 3:
            bN.add("brush", I.brush(0.35, R(), dur=0.4, swish=True), t - 0.03, 0.2)
        k += 1
    for (t, m, d, bend) in [(tn0 + 0.5, 57, 1.1, (-100, 0, .4)), (tn0 + 2.0, 58, 0.9, (0, -100, 1)), (tn0 + 3.2, 62, 1.0, (-200, 0, .5)),
                            (tn0 + 4.6, 61, 1.3, (0, -60, 1))]:
        if t + d < W(P("Thousands")) - 0.1:
            clar(bN, m, t, d, 0.42, bend, name="clar")
    for t in (tn0 + 1.3, tn0 + 3.9):
        bN.add("cel", I.celesta(F(87), 0.35, R(), dur=1.6), t, 0.5)
    tT = W(P("Thousands"))
    for (t, m, d, bend) in [(tT + 1.2, 57, 0.8, (-100, 0, .4)), (tT + 2.4, 56, 0.6, None)]:
        clar(bN, m, t, d, 0.42, bend, name="clar")
    b.merge(bN, window(tn0 - 0.1, tn1, 0.15, 0.05))
    b.cues.append((tn0, "3 night: low D drone, tiptoe pizz descending chromatically, soft brushes, low clarinet smears, eerie celesta"))
    # Thousands sting: low brass cluster + timpani roll swell
    for m in (33, 39, 45):
        b.add("hit", I.brass(F(m), 0.8, 0.7, R(), "tuba", scoop=-30), tT, 0.0)
    b.add("hit", I.timpani(F(38), 0.9, R(), dur=1.8), tT, 0.0)
    for t, v in I.snare_roll(tT - 0.6, tT - 0.02, 0.05, 0.4, R()):
        b.add("snare", I.snare(v, R(), dur=0.12, buzz=True), t, 0.05)
    b.add("hit", I.cymbal(0.35, R(), dur=1.6), tT, 0.0)
    b.add("cel", I.celesta(F(93), 0.5, R()), tT + 0.05, 0.4)
    b.cues.append((tT, "'Thousands' sting: snare roll in, low brass cluster + timpani + cymbal"))
    chord_stab(b, "hit", T.RIP, "Dm6", 0.75, 0.12)
    b.add("hit", I.kick_soft(0.9, R()), T.RIP, 0.0)
    b.cues.append((T.RIP, "stab with the sign rip on 'spot.' (picture kick)"))
    # sad muted-trumpet wah under "worthless snakes..."
    tw0 = W(P("worthless"))
    for j, (m, d) in enumerate([(67, 0.15), (66, 0.15), (65, 0.15), (64, 0.5)]):
        b.add("hit", I.muted_tpt(F(m), d, 0.55, R(), scoop=-30, fall=-1.5 if j == 3 else 0, wah=[(0.02, d * 0.8)]),
              tw0 + j * 0.18, 0.2)
    b.cues.append((tw0, "sad muted-trumpet wah-wah-wah-waah under 'worthless snakes...'"))

    # ---------------- 4 open the baskets: slithering rush into the morning
    tr0, tr1 = tn1, S(30)
    for t, v in I.snare_roll(tr0, tr1 - 0.03, 0.12, 0.8, R(), rate=30):
        b.add("snare", I.snare(v, R(), dur=0.12, buzz=True), t, 0.05)
    nr = int((tr1 - tr0) / 0.07)
    for j in range(nr):
        t = tr0 + j * 0.07
        clar(b, 62 + j, t, 0.08, 0.5 + 0.3 * j / nr, name="hit", p=-0.2)
        if j % 2 == 0:
            b.add("hit", I.upright(F(38 + j // 2), 0.07, 0.75, R(), bright=0.5), t, 0.0)
    b.add("hit", I.cymbal(0.4, R(), dur=1.4), tr1 - 0.02, 0.0)
    b.add("hit", I.brass(F(50), 0.3, 0.6, R(), "tuba"), tr1 - 0.02, 0.0)
    b.cues.append((tr0, "4 'open the baskets': snare roll crescendo + clarinet/pizz chromatic rush up, cymbal on the cut to morning"))

    # ---------------- 5 morning bath: lazy F major waltz -> hard STOP -> cobra sting
    tw_0, tstop = S(30), W(P("and something rises")) - 0.06
    bW = Band()
    QW = 0.45
    prog = ["F", "C7", "F", "Bb"]
    k = 0
    while tw_0 + 3 * k * QW < tstop:
        tb_ = tw_0 + 3 * k * QW
        c = prog[k % 4]
        r_, tones, voi = CH[c]
        bW.add("bass", I.upright(F(r_ if r_ >= 36 else r_ + 12), 0.4, 0.7, R()), tb_, 0.0)
        for bt in (1, 2):
            if tb_ + bt * QW < tstop:
                for mm in voi[1:3]:
                    bW.add("cel", I.celesta(F(mm + 12), 0.32, R(), dur=0.8), tb_ + bt * QW, 0.3)
        k += 1
    for j, m in enumerate([65, 69, 72, 77, 81, 84]):
        bW.add("harp", I.pluck(F(m), 0.5, R(), dur=1.2, bright=0.6), tw_0 + 0.04 * j, 0.3 - 0.1 * j)
    for (t, m, d, bend) in [(tw_0 + 0.5, 72, 0.8, (-100, 0, .3)), (tw_0 + 1.4, 69, 0.4, None), (tw_0 + 1.85, 65, 1.0, (0, -20, 1))]:
        if t + d < tstop:
            clar(bW, m, t, d, 0.45, bend, name="clar")
    b.merge(bW, window(tw_0 - 0.02, tstop, 0.05, 0.015))
    b.cues.append((tw_0, "5 morning bath: lazy F major waltz (harp glissando, pizz on 1, celesta on 2-3, dreamy clarinet)"))
    b.cues.append((tstop, "HARD STOP right before 'and something rises' (beds + bubbles only)"))
    ts = W(P("something"))
    for j in range(8):
        clar(b, 69 + j, ts + j * 0.075, 0.08, 0.35 + 0.04 * j, name="hit", p=0.15)
    b.cues.append((ts, "tension: quiet chromatic clarinet creep up under 'something rises'"))
    sting(b, T.RISE, "A7b9", 1.2, desc="BIG COMIC STING on the cobra out of the bubbles (picture kick 'out'): open brass A7b9 + tuba + kick + cymbal")
    b.add("hit", I.timpani(F(33), 0.9, R()), T.RISE, 0.0)
    b.add("hit", I.muted_tpt(F(76), 0.5, 0.7, R(), scoop=-30, fall=-7.0, wah=[(0.05, 0.2), (0.25, 0.45)]), T.RISE + 0.35, 0.2)
    b.add("hit", I.brass(F(45), 0.9, 0.6, R(), "tuba"), T.RISE + 0.2, 0.0)

    # ---------------- 6 reveal: sly two-feel -> kid room -> break -> full groove on "It's called"
    tx0 = S(32)
    tcall = W(P("It's called"))
    tbrk = WE(P("bugs")) + 0.01
    bX = Band()

    def arrX(t):
        s = sh(t + 0.01)
        if s <= 33:
            return {"bass2", "snap", "brush", "call"}
        return {"bass", "snap", "foot", "call", "answer", "pop"}
    groove(bX, tx0, tbrk, ["Dm6", "Dm6", "Gm6", "A7b9"], arrX, call=CALL, answer=ANSWER)
    b.merge(bX, window(tx0 - 0.1, tbrk, 0.3, 0.02))
    b.cues.append((tx0, "6 reveal: sly two-feel (pizz halves, snaps, brushes), celesta call"))
    b.cues.append((S(34), "kid room: walking pizz + snaps, celesta call / muted-trumpet answer"))
    i_c2 = P("cobras", P("He was paying"))
    chord_stab(b, "hit", W(i_c2), "Dm6", 0.7, 0.14)
    b.add("hit", I.kick_soft(0.8, R()), W(i_c2), 0.0)
    b.cues.append((W(i_c2), "stab on 'He was paying for COBRAS.'"))
    b.add("hit", I.celesta(F(91), 0.5, R()), W(P("dollar")) + 0.05, 0.4)
    b.add("hit", I.muted_tpt(F(81), 0.14, 0.6, R(), scoop=-50, wah=[(0.02, 0.12)]), W(P("bugs")), 0.2)
    b.cues.append((W(P("bugs")), "muted 'bwap' on 'bugs.', then a 1-beat break"))
    for t, v in I.snare_roll(tbrk, tcall - 0.02, 0.15, 0.55, R(), rate=24):
        b.add("snare", I.snare(v, R(), dur=0.12, buzz=True), t, 0.05)
    t_btn = W(P("effect"))
    t_last = W(P("And our guy"))
    a3 = Band()

    def arr3(t):
        return {"bass", "hats", "brush", "kick", "clap", "stabs", "mel", "cel", "pop"}
    groove(a3, tcall, t_btn, ["Dm6", "Dm6", "Gm6", "A7b9"], arr3, motif=MOTIF)
    b.merge(a3, window(tcall - 0.01, t_btn, 0.01, 0.02))
    sting(b, tcall, "Dm", 0.6)
    b.cues.append((tcall, "full groove RETURNS on 'It's called' (hit + claps + clarinet motif)"))
    sting(b, t_btn, "Dm6", 0.9, desc="BUTTON hit on 'effect.' (open brass + tuba + kick + cymbal), rings to 'And our guy?'")
    b.add("hit", I.celesta(F(98), 0.55, R()), t_btn + 0.06, 0.4)

    # ---------------- 7 last line: groove, stop-time hammer taps, final tutti on the last hammer -> hard stop
    tap1 = W(P("nailed"))
    a4 = Band()

    def arr4(t):
        return {"bass", "hats", "brush", "kick", "stabs", "mel", "pop", "snap"}
    groove(a4, t_last, tap1, ["Dm6", "Dm6", "Bb7", "A7b9"], arr4, motif=MOTIF)
    b.merge(a4, window(t_last - 0.01, tap1, 0.01, 0.02))
    b.cues.append((t_last, "7 last line: groove re-enters on 'And our guy?' (clarinet motif again)"))
    for t, c, k in ((tap1, "A7b9", 0), (W(P("a new sign")), "A7b9", 1)):
        chord_stab(b, "hit", t, c, 0.65, 0.12, tr=12 + k)
        b.add("hit", I.kick_soft(0.75, R()), t, 0.0)
        b.add("hit", I.upright(F(45 + k), 0.2, 0.9, R()), t, 0.0)
    b.cues.append((tap1, "STOP-TIME: stabs on the hammer taps 'nailed' / 'a new'"))
    tf = T.FINAL
    hold = T.DUR - tf + 0.2
    for j, m in enumerate([50, 57, 62, 65, 69, 74]):
        b.add("hit", I.brass(F(m), hold, 0.85, R(), "stab", scoop=-15), tf + 0.003 * j, (m - 62) / 24)
    b.add("hit", I.brass(F(38), hold, 0.85, R(), "tuba"), tf, 0.0)
    b.add("hit", I.timpani(F(38), 1.0, R()), tf, 0.0)
    b.add("hit", I.cymbal(0.6, R(), dur=2.0), tf, 0.0)
    b.add("hit", I.kick_soft(1.0, R(), 46), tf, 0.0)
    b.add("hit", I.upright(F(26 + 12), hold, 1.0, R()), tf, 0.0)
    b.add("hit", I.celesta(F(86), 0.6, R()), tf, 0.4)
    b.cues.append((tf, "FINAL tutti D minor hit on the last hammer (picture kick 'sign.'), held to the hard stop at the last sample"))
    return b


TARGET = {"bass": 0.0, "hats": -13.0, "brush": -17.0, "snare": -12.0, "kick": -9.0, "snap": -11.0, "clap": -10.0, "clar": -4.0,
          "mtpt": -5.0, "cel": -6.0, "hit": -0.5, "drone": -2.0, "harp": -6.0}
SEND = {"bass": 0.08, "hats": 0.1, "brush": 0.1, "snare": 0.12, "kick": 0.05, "snap": 0.2, "clap": 0.25, "clar": 0.22,
        "mtpt": 0.18, "cel": 0.3, "hit": 0.18, "drone": 0.1, "harp": 0.3}


def render(b, ref=-20.0):
    hall = make_ir(1.1, 7, pre=0.014, hf=1.4)
    dry = np.zeros((2, N))
    wet = np.zeros(N)
    levels = {}
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        L = integrated(x)
        g = dbg(ref + TARGET.get(k, -6) - L)
        levels[k] = round(L, 1)
        x = x * g
        b.tr[k] = x
        dry += x
        wet += SEND.get(k, 0.15) * x.mean(0)
    out = dry + 0.8 * convolve_st(wet, hall)
    return hp(out, 32, 2), levels

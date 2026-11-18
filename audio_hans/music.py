# Original 1900s carnival / music-hall score for CLEVER HANS, composed and synthesized here (numpy/scipy only).
# Oompah tuba bass + "pah" brass chords, bouncy clarinet / piccolo (fife) tune, glockenspiel, a little steam-calliope.
# Every section boundary, stop and hit is keyed to hans_words.json / hans_taps.json (timeline.W / WF / S / TAP_T).
#
#   A bright show      shots 1-17   F major polka 132 bpm, tune clar -> piccolo -> calliope; stop-time under the five
#                                   taps, stings on "five times" and "no trick"
#   B suspicious       shots 18-19  D minor tiptoe 104 bpm, staccato tuba + pizz + sly low clarinet; tuba laugh
#   C evening TEST     shots 20-27  sparse drone + timpani; woodblock tick-tock that locks onto every hoof tap and so
#                                   speeds up with them; glock pings on Ten/twenty/thirty; roll; HARD STOP after "going."
#   D reveal           shots 29-31  curious light pizz + glock question motif + clarinet; stops dead on "stopped."
#   E cutaway          shot 32      music-box waltz, slide whistle up on "hot", down on "cold"
#   F results          shots 33-34  curious reprise building; sting on "just six."
#   G groove back      shots 35-36  Bb polka full band + calliope, button hit on "effect."
#   H tour ending      shots 37-38  F polka 138 bpm full tutti, hits on the last three taps, tutti on "wrong.",
#                                   runs to the last sample (hard stop)
import numpy as np
from dsp import SR, ns, rng, pan, place, dbg, make_ir, convolve_st, integrated, hp, phase, bp
import instruments as I
import foley as Fo
import timeline as T

N = T.N
F = I.m2f
W, WF, S, WE, P = T.W, T.WF, T.S, T.word_end, T.P


class Band:
    def __init__(self):
        self.tr = {}
        self.cues = []
        self.gates = []          # (t_off, t_on): music muted (after reverb) = hard stops
        self.ducks = []          # (a, b, dB)

    def add(self, name, x, t, p=0.0, g=1.0):
        if t >= T.DUR or t < -1:
            return
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
        place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, max(0.0, t), g)


_SEED = [0]


def R():
    _SEED[0] += 1
    return rng(9100 + _SEED[0])


def calliope(f, dur, vel=0.6, r=None):
    """steam calliope pipe: wobbly vibrato, few harmonics, breathy chiff, two slightly mistuned pipes"""
    r = r or rng(1)
    n = ns(dur + 0.06)
    t = np.arange(n) / SR
    vib = 1 + 0.007 * np.sin(2 * np.pi * r.uniform(5.8, 6.8) * t + r.uniform(0, 6))
    y = np.zeros(n)
    for det, a in ((1.0, 1.0), (1.0035, 0.6)):
        ph = phase(f * det * vib)
        y += a * (np.sin(ph) + 0.42 * np.sin(2 * ph) + 0.22 * np.sin(3 * ph) + 0.08 * np.sin(5 * ph))
    y += bp(r.standard_normal(n), f, min(f * 4, 12000), 1) * 0.08 * np.exp(-t / 0.04)
    env = np.clip(t / 0.018, 0, 1) * np.clip((dur + 0.06 - t) / 0.06, 0, 1)
    return y * env * vel * 0.4


def tick(b, t, hi=True, vel=1.0, name="tick"):
    b.add(name, Fo.wood_tap(R(), 1900 if hi else 1350, vel), t, 0.25 if hi else -0.25)


def sting(b, t, chord, big=1.0, desc=None, glock=True):
    """brass tutti chord + tuba + bass drum + cymbal (+ glock ding)"""
    for j, m in enumerate(chord):
        b.add("hit", I.brass(F(m), 0.16 + 0.22 * big, 0.6 + 0.3 * big, R(), "stab", scoop=-15), t + 0.003 * j, 0.15 * (j - 1.5))
    b.add("hit", I.brass(F(chord[0] - 24 if chord[0] > 52 else chord[0] - 12), 0.3 + 0.2 * big, 0.85, R(), "tuba"), t, 0.0)
    b.add("hit", I.kick_soft(0.9 * big, R(), 50), t, 0.0)
    b.add("hit", I.cymbal(0.35 * big, R(), dur=1.4), t, 0.1)
    if glock:
        b.add("glock", I.glock(F(chord[-1] + 12), 0.8, R()), t, 0.3)
    if desc:
        b.cues.append((t, desc))


# ================================================================ polka engine (2/4)
# 8-bar tune over the progression (bar, beat, beats, midi); F major, transposed per section
TUNE = [
    (0, 0, .5, 72), (0, .5, .5, 69), (0, 1, .5, 65), (0, 1.5, .5, 69),
    (1, 0, 1, 72), (1, 1, .5, 74), (1, 1.5, .5, 72),
    (2, 0, .5, 70), (2, .5, .5, 67), (2, 1, .5, 64), (2, 1.5, .5, 67),
    (3, 0, 1, 70), (3, 1, .5, 72), (3, 1.5, .5, 70),
    (4, 0, .5, 69), (4, .5, .5, 70), (4, 1, .5, 72), (4, 1.5, .5, 76),
    (5, 0, .75, 79), (5, .75, .25, 77), (5, 1, 1, 76),
    (6, 0, .5, 77), (6, .5, .5, 72), (6, 1, .5, 69), (6, 1.5, .5, 72),
    (7, 0, 1, 77),
]
# (bass root, pah chord) per bar, F major
PROG = [(41, [57, 60, 65]), (41, [57, 60, 65]), (36, [58, 60, 64]), (36, [58, 60, 64]),
        (36, [58, 60, 64]), (36, [58, 60, 64]), (41, [57, 60, 65]), (41, [57, 60, 65])]


def polka(b, t0, t1, bpm, tr=0, lead=lambda k: ("clar",), drums=True, full=1.0, desc=None):
    Q = 60.0 / bpm
    bar = 2 * Q
    rr = R()
    k = 0
    if desc:
        b.cues.append((t0, desc))
    while t0 + k * bar < t1 - 0.05:
        tb = t0 + k * bar
        root, chord = PROG[k % 8]
        root += tr
        while root > 46:
            root -= 12
        for bt, m in ((0, root), (1, root + 7 if k % 2 else root - 5)):
            t = tb + bt * Q
            if t < t1:
                while m < 29:
                    m += 12
                b.add("tuba", I.brass(F(m), 0.5 * Q, 0.82 * rr.uniform(0.94, 1.02), R(), "tuba", scoop=-18), t + rr.normal(0, 0.003))
                if drums:
                    b.add("kick", I.kick_soft(0.55 if bt == 0 else 0.42, R(), 58), t)
        for bt in (0.5, 1.5):
            t = tb + bt * Q
            if t < t1 - 0.03:
                for j, m in enumerate(chord):
                    b.add("pah", I.brass(F(m + tr), 0.22 * Q, 0.5 * full, R(), "stab", scoop=-12), t + 0.002 * j, 0.25 - 0.2 * j)
                if drums:
                    b.add("snare", I.snare(0.3 * full, R(), dur=0.16, tune=1.2, snappy=0.6), t + 0.003, 0.15)
        if drums and full > 0.8 and k % 4 == 0:
            b.add("cym", I.cymbal(0.25, R(), dur=1.0, bright=0.9), tb, -0.2)
        parts = lead(k)
        for (mb, bt, d, m) in TUNE:
            if mb != k % 8:
                continue
            t = tb + bt * Q
            if t >= t1 - 0.05:
                continue
            dd = min(d * Q * 0.92, t1 - t)
            mm = m + tr
            if "clar" in parts:
                b.add("clar", I.clarinet(F(mm), dd, 0.62, R(), vib=6.0), t, -0.2)
            if "fife" in parts:
                b.add("fife", I.fife(F(mm + 12), dd, 0.6, R()), t, 0.2)
            if "calli" in parts:
                b.add("calli", calliope(F(mm), dd, 0.7, R()), t, 0.0)
            if "glock" in parts and bt in (0, 1):
                b.add("glock", I.glock(F(mm + 12), 0.55, R(), dur=1.0), t, 0.35)
        k += 1


# ================================================================ score
def build():
    b = Band()
    TQ = lambda w: WF(P(w))
    # ---------------------------------------------------------------- A bright show (shots 1-17)
    tA1 = S(18)
    b.add("glock", I.glock(F(84), 0.6, R()), 0.0, 0.3)
    lead_A = lambda k: [("clar", "glock"), ("clar",), ("fife", "glock"), ("fife", "calli")][(k // 4) % 4] if k < 12 else \
        (("calli", "fife", "glock") if k < 14 else ("clar", "fife"))
    polka(b, 0.0, tA1, 132, 0, lead_A, desc="A bright show: F polka 132 bpm, oompah tuba + pah brass, clar/piccolo/calliope tune")
    taps7 = [t for t in T.TAP_T if S(6) <= t < S(8)]
    b.ducks.append((taps7[0] - 0.08, taps7[-1] + 0.1, -11.0))
    b.cues.append((taps7[0] - 0.08, "stop-time under the five hoof taps"))
    sting(b, taps7[-1] + 0.1, [65, 69, 72, 77], 1.0, 'STING "five times" (after the 5th tap)')
    b.add("fife", I.fife(F(89), 0.25, 0.6, R()), S(11), 0.2)                       # crowds go wild: piccolo shriek
    b.cues.append((S(11), "piccolo trill-up + calliope for 'The crowds go wild'"))
    sting(b, TQ("trick"), [60, 64, 67, 70], 0.9, 'STING "no trick" (C7 stab, report)')
    b.add("tuba", I.brass(F(36), 0.5, 0.8, R(), "tuba", fall=-5), TQ("trick") + 0.3, 0.0)   # wah-wah droop
    # ---------------------------------------------------------------- B suspicious (18-19)
    tB0, tB1 = S(18), S(20)
    b.cues.append((tB0, "B suspicious: D minor tiptoe 104 bpm, staccato tuba, pizz, sly low clarinet"))
    Q = 60 / 104.0
    LINE = [(0, 0, .5, 62), (0, .5, .5, 65), (0, 1, 1, 64), (1, 0, .5, 63), (1, .5, .5, 62), (1, 1, .5, 61), (1, 1.5, .5, 62),
            (2, 0, .5, 69), (2, .5, .5, 68), (2, 1, 1, 67), (3, 0, .5, 66), (3, .5, .5, 65), (3, 1, .5, 64), (3, 1.5, .5, 61)]
    k = 0
    while tB0 + k * 2 * Q < tB1 - 0.1:
        tb = tB0 + k * 2 * Q
        b.add("tuba", I.brass(F(38 if k % 4 < 2 else 33), 0.18, 0.7, R(), "tuba"), tb)
        b.add("tuba", I.brass(F(45 if k % 4 < 2 else 40), 0.14, 0.55, R(), "tuba"), tb + 1.5 * Q)
        b.add("pluck", I.pluck(F(62), 0.5, R(), dur=0.4), tb + Q, 0.3)
        b.add("pluck", I.pluck(F(65), 0.45, R(), dur=0.4), tb + Q + 0.01, -0.3)
        for (mb, bt, d, m) in LINE:
            if mb == k % 4 and tb + bt * Q < tB1 - 0.1:
                b.add("clar", I.clarinet(F(m - 12 if k >= 4 else m), d * Q * 0.85, 0.55, R(), vib=4.0), tb + bt * Q, -0.2)
        k += 1
    b.add("tuba", I.brass(F(41), 0.12, 0.8, R(), "tuba"), TQ("laughs"), 0)         # tuba "ho-ho-ho" laugh
    b.add("tuba", I.brass(F(41), 0.12, 0.75, R(), "tuba"), TQ("laughs") + 0.16, 0)
    b.add("tuba", I.brass(F(41), 0.3, 0.7, R(), "tuba", fall=-3), TQ("laughs") + 0.32, 0)
    b.cues.append((TQ("laughs"), "tuba ho-ho-ho for 'the owner laughs'"))
    # ---------------------------------------------------------------- C evening TEST (20-27)
    tC0 = S(20)
    test_taps = [t for t in T.TAP_T if S(23) <= t < S(28) + 0.2]
    tSTOP = max(WE(P("going")), test_taps[-1]) + 0.06
    b.cues.append((tC0, "C evening TEST: low drone, timpani, woodblock tick-tock 92 bpm"))
    b.add("pad", I.drone([F(38), F(45), F(51)], tSTOP - tC0 + 0.5, 0.5, R(), att=1.2, rel=0.3), tC0)
    for n in (20, 21, 22, 23):
        b.add("timp", I.timpani(F(38), 0.55, R(), dur=1.6), S(n), 0)
    t, hi = tC0 + 0.3, True
    while t < test_taps[0] - 0.3:
        tick(b, t, hi, 0.7)
        t += 60 / 92.0
        hi = not hi
    b.cues.append((test_taps[0], f"tick locks onto every hoof tap ({len(test_taps)} taps) and speeds up with them"))
    for j, t in enumerate(test_taps):
        tick(b, t, j % 2 == 0, 0.8 + 0.4 * j / len(test_taps))
    for w, m in (("Ten", 74), ("twenty", 77), ("thirty", 81)):
        b.add("glock", I.glock(F(m), 0.7, R()), TQ(w), 0.3)
        b.add("clar", I.clarinet(F(m - 24), 0.9, 0.5, R(), vib=5.0), TQ(w), -0.2)
    for (t, v) in I.snare_roll(S(27), tSTOP - 0.02, 0.1, 0.55, R()):
        b.add("snare", I.snare(v, R(), dur=0.12, tune=1.1, snappy=0.8), t, 0.1)
    b.add("pad", I.pad([F(62), F(68), F(74)], tSTOP - S(26), 0.45, R(), att=1.0, rel=0.05, trem=lambda t: 0.75 + 0.25 * np.sin(2 * np.pi * (6 + 3 * t / max(t[-1], 1e-3)) * t)), S(26))
    sting(b, tSTOP, [62, 68, 74, 77], 0.8, "HARD STOP after 'keeps going.' (choked hit)", glock=False)
    b.gates.append((tSTOP + 0.16, S(29)))
    # ---------------------------------------------------------------- D reveal (29-31)
    tD0, tD1 = S(29), S(32)
    tSTOP2 = WF(P("stopped"))
    b.cues.append((tD0, "D reveal: curious pizz + glock question motif + clarinet, 100 bpm"))

    def curious(t0, t1, build=False):
        Q = 0.6
        k = 0
        QM = [(0, 79), (0.5, 84), (1, 83), (1.5, 79)], [(0, 81), (0.5, 76), (1, 77), (1.5, 79)]
        while t0 + k * 2 * Q < t1 - 0.1:
            tb = t0 + k * 2 * Q
            for bt, m in ((0, 43), (1, 50)):
                b.add("pluck", I.pluck(F(m), 0.6, R(), dur=0.5, bright=0.3), tb + bt * Q, -0.1)
            for bt, m in QM[k % 2]:
                if tb + bt * Q < t1 - 0.05:
                    b.add("glock", I.glock(F(m), 0.45, R(), dur=0.9), tb + bt * Q, 0.3)
            if k % 2 == 1:
                b.add("clar", I.clarinet(F(71 if k % 4 == 1 else 74), 0.9 * Q, 0.5, R(), vib=5.0, bend=(-80, 0, .4)), tb + Q, -0.2)
            if build:
                b.add("snare", I.snare(0.12 + 0.05 * k, R(), dur=0.12), tb + 1.5 * Q, 0.1)
                b.add("tuba", I.brass(F(31), 0.25, 0.6, R(), "tuba"), tb)
            k += 1

    curious(tD0, tSTOP2)
    b.add("glock", I.glock(F(91), 0.8, R()), tSTOP2, 0.3)
    b.add("pluck", I.pluck(F(55), 0.8, R(), dur=0.3), tSTOP2, 0)
    b.cues.append((tSTOP2, "dead stop + glock 'plink' on 'Hans stopped.'"))
    b.gates.append((tSTOP2 + 0.25, tD1 - 0.02))
    # ---------------------------------------------------------------- E kid cutaway (32)
    tE0, tE1 = S(32), S(33)
    b.cues.append((tE0, "E cutaway: music-box waltz + slide whistles (hot / cold)"))
    Q = 0.4
    WALTZ = [84, 88, 91, 89, 86, 83, 84, 79, 81, 84, 88, 86]
    k = 0
    while tE0 + k * Q < tE1 - 0.05:
        t = tE0 + k * Q
        b.add("mbox", I.musicbox(F(WALTZ[k % 12]), 0.55, R()), t, 0.2)
        if k % 3 == 0:
            b.add("mbox", I.musicbox(F([60, 55, 57, 53][(k // 3) % 4]), 0.5, R()), t, -0.2)
        k += 1
    b.add("fx", Fo.slide_whistle(R(), 600, 1500, 0.35), TQ("hot"), 0.2)
    b.add("fx", Fo.slide_whistle(R(), 1500, 500, 0.45), TQ("cold"), -0.2)
    # ---------------------------------------------------------------- F results (33-34)
    b.cues.append((S(33), "F results: curious reprise, building to the sting"))
    curious(S(33), S(35), build=True)
    sting(b, TQ("six"), [61, 65, 68, 73], 0.9, 'STING "just six." (wry Db chord)')
    # ---------------------------------------------------------------- G groove back (35-36)
    tG0, tG1 = S(35), S(37)
    tEff = TQ("effect")
    polka(b, tG0, tG1, 132, 5, lambda k: ("clar", "calli", "glock"), desc="G groove back: Bb polka + calliope for 'Clever Hans effect'")
    sting(b, tEff, [62, 65, 70, 74], 1.1, 'BUTTON hit on "effect."')
    b.ducks.append((tEff + 0.25, S(36), -8.0))
    # ---------------------------------------------------------------- H tour ending (37-38)
    tH0 = S(37)
    polka(b, tH0, T.DUR + 0.5, 138, 0, lambda k: ("fife", "calli", "glock") if k % 8 < 4 else ("clar", "calli", "glock"),
          full=1.15, desc="H tour ending: F polka 138 bpm full tutti + calliope, runs to the last sample")
    for t in [t for t in T.TAP_T if t >= S(38)]:
        b.add("glock", I.glock(F(84), 0.6, R()), t, 0.3)
        b.add("hit", I.kick_soft(0.6, R(), 55), t)
    tFin = TQ("wrong") if False else WF(T.LAST_WORD)
    sting(b, tFin, [65, 69, 72, 77], 1.2, 'final tutti on the last "wrong." ringing into the hard stop')
    b.ducks.append((tFin + 0.02, T.DUR + 1, -3.0))
    return b


TARGET = {"tuba": 0.0, "pah": -7.0, "kick": -10.0, "snare": -14.0, "cym": -17.0, "clar": -3.0, "fife": -5.0, "glock": -7.0,
          "calli": -6.0, "tick": -6.0, "pad": -9.0, "timp": -7.0, "pluck": -4.0, "mbox": -5.0, "fx": -8.0, "hit": -0.5}
SEND = {"tuba": 0.06, "pah": 0.15, "kick": 0.05, "snare": 0.12, "cym": 0.1, "clar": 0.2, "fife": 0.2, "glock": 0.3,
        "calli": 0.18, "tick": 0.25, "pad": 0.2, "timp": 0.2, "pluck": 0.25, "mbox": 0.3, "fx": 0.2, "hit": 0.18}


def gate_curve(b):
    t = np.arange(N) / SR
    g = np.ones(N)
    for a, c in b.gates:
        g = np.minimum(g, np.clip(np.maximum((a + 0.012 - t) / 0.012, (t - c) / 0.01), 0, 1))
    for a, c, db in b.ducks:
        m = np.clip(np.minimum((t - a) / 0.03, (c - t) / 0.03), 0, 1)
        g *= 1 - m * (1 - dbg(db))
    return g


def render(b, ref=-20.0):
    hall = make_ir(1.0, 7, pre=0.012, hf=1.4)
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
    out = dry + 0.8 * convolve_st(wet, hall)[:, :N]
    return hp(out, 32, 2) * gate_curve(b)[None, :], levels

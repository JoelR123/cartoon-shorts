# Original light comedic spy-caper score for MINCEMEAT, composed and synthesized here (numpy/scipy only).
# 120 bpm swing: pizzicato double-bass walking line, brushes + hi-hat, muted-trumpet stabs, clarinet sneak motif,
# celesta accents. Every section boundary, stop and hit is keyed to words.json (timeline.W / timeline.S), and each
# groove's beat grid is re-anchored at the point where the band (re)enters, so a new voice re-times the score.
#
#   A  sneaky-comic  shots 1-20  D minor groove   (stop on "weapon...", wah-wah on "dead guy?", re-enter on "First,",
#                                                   stamp hit on "Martin.", blare on "yelling.", dead stop on "Wait,")
#   A' tiptoe        "Wait, ... Well..."           lone pizzicato tiptoe
#   B  dark night    shots 21-22  drone + slow pulse
#   C  dawn          shots 23-24  F major pad swell, celesta rising
#   D  sly reveal    shots 25-31  G minor groove, finger snaps, celesta call / muted-trumpet answer
#   E  triumph       shots 32-33  D major comic march, sting on "Sicily."
#   F  bittersweet   shots 34-35  slow chords on word anchors, final D(add9) chord on "existed." ringing to the cut
import numpy as np
from dsp import SR, ns, rng, pan, place, dbg, make_ir, convolve_st, integrated, hp, ramp
import instruments as I
import timeline as T

N = T.N
BPM = 120.0
Q = 60.0 / BPM
SWING = 0.64          # offbeat eighth position inside the beat (0.5 straight, 0.667 triplet swing)
F = I.m2f

CH = {
    # name: root (bass), walking tones (bass register), voicing (mid register)
    "Dm6": (38, [38, 41, 45, 47], [59, 62, 65, 69]),
    "Dm": (38, [38, 41, 45, 48], [57, 62, 65, 69]),
    "Gm6": (43, [43, 46, 50, 40], [58, 62, 64, 67]),
    "A7b9": (45, [45, 49, 52, 43], [55, 58, 61, 64]),
    "Bb7": (46, [46, 50, 41, 44], [56, 62, 65, 68]),
    "E7": (40, [40, 44, 47, 50], [56, 62, 64, 68]),
    "Gm": (43, [43, 46, 50, 41], [58, 62, 65, 67]),
    "Eb7": (39, [39, 43, 46, 49], [55, 61, 63, 67]),
    "D7": (38, [38, 42, 45, 48], [54, 60, 62, 66]),
    "F": (41, [41, 45, 48, 36], [60, 65, 69, 72]),
    "D": (38, [38, 42, 45, 50], [62, 66, 69, 74]),
    "A": (45, [45, 49, 52, 40], [57, 61, 64, 69]),
    "G": (43, [43, 47, 50, 38], [59, 62, 67, 71]),
    "Bbmaj7": (46, [46], [57, 62, 65, 69]),
    "Gm9": (43, [43], [58, 62, 65, 69]),
    "Fmaj7/A": (45, [45], [57, 60, 64, 69]),
    "Gm6/Bb": (46, [46], [58, 62, 64, 67]),
    "Asus4": (45, [45], [57, 62, 64, 69]),
    "Dadd9": (38, [38], [57, 62, 64, 66, 69, 74]),
}

# sneaky clarinet motif, 4 bars over Dm6 Dm6 Gm6 A7b9: (bar, beat position, beats, midi); x.5 positions are swung
MOTIF = [
    (0, 1.0, .4, 62), (0, 1.5, .4, 65), (0, 2.0, .4, 68), (0, 2.5, 1.2, 69),
    (1, 0.5, .4, 70), (1, 1.0, .4, 69), (1, 1.5, .4, 68), (1, 2.0, .9, 69), (1, 3.5, .4, 62),
    (2, 0.0, .4, 74), (2, 0.5, .4, 72), (2, 1.0, .4, 69), (2, 1.5, .4, 65), (2, 2.0, .4, 68), (2, 2.5, 1.0, 69),
    (3, 1.0, .3, 64), (3, 1.5, .3, 61), (3, 2.0, 1.5, 62),
]
# sly call (celesta) and answer (muted trumpet), 4 bars over Gm6 Gm6 Eb7 D7
CALL = [(0, 0.5, .3, 79), (0, 1.0, .3, 82), (0, 1.5, .3, 86), (0, 2.0, .8, 85), (2, 0.5, .3, 79), (2, 1.0, .3, 82),
        (2, 1.5, .3, 85), (2, 2.0, .8, 84)]
ANSWER = [(1, 1.5, .3, 74), (1, 2.0, .3, 73), (1, 2.5, .7, 74), (3, 1.5, .3, 72), (3, 2.0, .3, 73), (3, 2.5, .3, 74),
          (3, 3.0, .6, 78)]


def pos(t_bar, beat):
    """swung position: beat x.5 -> x + SWING"""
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
    """1 inside [a, b], raised-cosine fade-in before a+fin and fade-out after b over fout"""
    t = np.arange(N) / SR
    m = np.clip((t - a) / max(fin, 1e-4), 0, 1)
    m = np.minimum(m, np.clip(1 - (t - b) / max(fout, 1e-4), 0, 1))
    return 0.5 - 0.5 * np.cos(np.pi * m)


_SEED = [0]


def R():
    _SEED[0] += 1
    return rng(9100 + _SEED[0])


# ================================================================ the groove engine
def groove(b, t0, t1, loop, arr, motif=None, motif_inst="clar", motif_tr=0, call=None, answer=None):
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
        # ---- bass
        if "bass" in A or "bass2" in A:
            if "bass2" in A:   # two-feel: root + fifth half notes
                notes = [(0, tones[0], 1.9), (2, tones[2] if len(tones) > 2 else tones[0], 1.9)]
            else:
                appr = CH[nc][0] + (1 if rr.uniform() < 0.5 else -1)
                mid = [tones[1], tones[2]] if rr.uniform() < 0.6 else [tones[2], tones[1]]
                notes = [(0, tones[0], 0.9), (1, mid[0], 0.85), (2, mid[1], 0.85), (3, appr, 0.8)]
            for (bt, m, d) in notes:
                t = tb + bt * Q
                if t < t1:
                    while m > 50:
                        m -= 12
                    while m < 33:
                        m += 12
                    v = (0.85 if bt in (0, 2) else 0.75) * rr.uniform(0.93, 1.03)
                    b.add("bass", I.upright(F(m), d * Q, v, R()), t + rr.normal(0, 0.003), -0.05)
            # little ghost pickup on the swung & of 4 now and then
            if "bass" in A and rr.uniform() < 0.3 and tb + 3.6 * Q < t1:
                b.add("bass", I.upright(F(tones[0] + 7 if tones[0] + 7 <= 50 else tones[0] - 5), 0.12, 0.4, R()), pos(tb, 3.5), -0.05)
        # ---- drums
        for bt in range(4):
            t = tb + bt * Q
            if t >= t1:
                break
            if "brush" in A:
                b.add("brush", I.brush(0.55 if bt % 2 else 0.4, R(), dur=0.45, swish=True), t - 0.04, 0.15)
                if bt in (1, 3):
                    b.add("snare", I.snare(0.22, R(), dur=0.2, tune=1.15, snappy=0.7), t + 0.004, 0.1)
            if "hats" in A:
                b.add("hats", I.hat(0.6 if bt in (1, 3) else 0.42, R()), t, 0.35)
                if bt in (1, 3) and t + SWING * Q < t1:
                    b.add("hats", I.hat(0.32, R()), pos(tb, bt + 0.5), 0.35)
            elif "foot" in A and bt in (1, 3):
                b.add("hats", I.hat(0.38, R()), t, 0.3)
            if "kick" in A and bt in (0, 2):
                b.add("kick", I.kick_soft(0.55 if bt == 0 else 0.4, R()), t, 0.0)
            if "snap" in A and bt in (1, 3):
                b.add("snap", I.snap(0.6, R()), t + 0.006, -0.3)
        # ---- muted trumpet stabs anticipating the next chord (swung & of 4, every other bar)
        if "stabs" in A and k % 2 == 1:
            t = pos(tb, 3.5)
            if t < t1 - 0.05:
                for j, m in enumerate(CH[nc][2][-2:]):
                    b.add("mtpt", I.muted_tpt(F(m + 12 if m < 62 else m), 0.13, 0.6, R(), scoop=-25), t + 0.004 * j, 0.25 - 0.3 * j)
        # ---- celesta sparkle at phrase starts
        if "cel" in A and k % 4 == 0:
            for j, m in enumerate(sorted(voi)[-3:][::-1]):
                t = pos(tb, 2.0 + 0.5 * j)
                if t < t1:
                    b.add("cel", I.celesta(F(m + 24 if m < 70 else m + 12), 0.5, R()), t, 0.4)
        # ---- melodies
        if motif and "mel" in A:
            for (mb, bt, d, m) in motif:
                if mb == k % 4:
                    t = pos(tb, bt)
                    if t < t1 - 0.05:
                        if motif_inst == "clar":
                            b.add("clar", I.clarinet(F(m + motif_tr), d * Q, 0.6, R()), t, -0.2)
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
        mm = m + tr if m + tr < 84 else m
        if kind == "mute":
            x = I.muted_tpt(F(mm), dur, vel, R(), scoop=-25)
        else:
            x = I.brass(F(mm), dur, vel, R(), "stab", scoop=-15)
        b.add(name, x, t + 0.003 * j, p + 0.15 * (j - 1.5))


# ================================================================ score
def build():
    b = Band()
    sh = T.shot_at
    W, S = T.W, T.S

    # ---------------- A1: cold open groove from sample 0 until the stop after "weapon..."
    stop1 = T.word_end(47) + 0.06
    a1 = Band()

    def arr1(t):
        s = sh(t + 0.01)
        if s <= 3:
            return {"bass", "foot", "brush", "cel"}
        if s <= 5:
            return {"bass", "hats", "brush", "mel", "stabs"}
        return {"bass", "hats", "brush", "kick", "stabs", "cel", "snap"}
    groove(a1, 0.0, stop1, ["Dm6", "Dm6", "Gm6", "A7b9"], arr1, motif=MOTIF)
    b.merge(a1, window(-1, stop1, 0.0, 0.03))
    b.cues.append((0.0, "A sneaky-comic: D minor swing groove from sample 0 (pizz walking bass, brushes, celesta)"))
    b.cues.append((S(4), "groove adds hi-hats, clarinet sneak motif and muted-trumpet stabs (war room)"))
    # opener hit at sample 0: low pizz + muted-trumpet 'bwah' + celesta
    b.add("hit", I.upright(F(38), 0.6, 1.0, R()), 0.0, 0.0)
    b.add("hit", I.muted_tpt(F(62), 0.35, 0.7, R(), scoop=-60, fall=-1.0), 0.0, 0.2)
    b.add("hit", I.muted_tpt(F(57), 0.35, 0.6, R(), scoop=-60, fall=-1.0), 0.0, -0.2)
    b.add("hit", I.celesta(F(86), 0.6, R()), 0.0, 0.4)
    b.cues.append((0.0, "opener hit: pizz D + muted-trumpet 'bwah' + celesta D6"))
    # villain sting on "Hitler"
    t = W(28)
    b.add("hit", I.brass(F(34), 0.45, 0.7, R(), "tuba", scoop=-30), t, -0.1)
    b.add("hit", I.brass(F(40), 0.45, 0.6, R(), "tuba", scoop=-30), t, 0.1)
    b.add("hit", I.timpani(F(38), 0.5, R(), dur=1.2), t, 0.0)
    b.cues.append((t, "villain sting on 'Hitler': low brass tritone Bb1/E2 + timpani"))
    # stop after "weapon...": button chord, then a wah-wah after "dead guy?"
    chord_stab(b, "hit", stop1 - 0.02, "Dm6", 0.65, 0.12)
    b.add("hit", I.upright(F(38), 0.2, 0.9, R()), stop1 - 0.02, 0.0)
    b.cues.append((stop1, "band STOPS after 'weapon...' (button chord), beds only under 'is a dead guy?'"))
    tw = T.word_end(51) + 0.04
    b.add("hit", I.muted_tpt(F(70), 0.16, 0.65, R(), scoop=-50, wah=[(0.03, 0.15)]), tw, 0.1)
    b.add("hit", I.muted_tpt(F(69), 0.42, 0.65, R(), scoop=-50, fall=-1.5, wah=[(0.04, 0.16), (0.24, 0.42)]), tw + 0.2, 0.1)
    b.cues.append((tw, "comic muted-trumpet 'wah-waaah' after 'dead guy?'"))

    # ---------------- A2: re-enter on "First," (shot 9) and run until "Wait,"
    t2 = S(9)
    stop2 = W(139) - 0.03
    a2 = Band()

    def arr2(t):
        s = sh(t + 0.01)
        if s <= 11:
            return {"bass2", "brush", "foot", "mel"}
        if s <= 17:
            return {"bass", "hats", "brush", "kick", "stabs", "cel", "mel"}
        return {"bass", "hats", "brush", "kick", "stabs", "mel"}
    groove(a2, t2, stop2, ["Dm6", "Dm6", "Bb7", "A7b9", "Dm6", "Dm6", "Gm6", "A7b9"], arr2, motif=MOTIF, motif_tr=-12)
    b.merge(a2, window(t2 - 0.02, stop2, 0.02, 0.025))
    b.cues.append((t2, "A re-enters on 'First,': rain two-feel (bass halves, brushes, low clarinet motif)"))
    b.cues.append((S(12), "desk montage: full walking groove, kick, stabs, celesta"))
    # stamp hit on "Martin." (shot 13 kick)
    ts = T.STAMP if hasattr(T, "STAMP") else W(92)
    b.add("hit", I.kick_soft(1.0, R(), 48), ts, 0.0)
    chord_stab(b, "hit", ts, "Dm6", 0.75, 0.16)
    b.add("hit", I.cymbal(0.35, R(), dur=1.0), ts, 0.0)
    b.cues.append((ts, "band hit with the rubber STAMP on 'Martin.' (kick + stab + cymbal)"))
    # ring box: celesta twinkle on "ring."
    for j, m in enumerate([93, 98, 102]):
        b.add("hit", I.celesta(F(m), 0.45, R(), dur=1.0), W(106) + 0.12 + 0.07 * j, 0.4)
    # blare on "yelling."
    ty = W(118)
    chord_stab(b, "hit", ty, "E7", 0.85, 0.32, kind="open", tr=0)
    b.add("hit", I.brass(F(40), 0.35, 0.8, R(), "tuba"), ty, 0.0)
    b.add("hit", I.cymbal(0.3, R(), dur=1.0), ty, 0.0)
    b.cues.append((ty, "brass BLARE on 'yelling.' (E7 open brass + tuba + cymbal)"))
    # dead stop on "Wait,": falling muted trumpet
    b.add("hit", I.muted_tpt(F(74), 0.5, 0.75, R(), scoop=-20, fall=-5.0), stop2, 0.0)
    b.add("hit", I.upright(F(38), 0.25, 0.9, R()), stop2, 0.0)
    b.cues.append((stop2, "DEAD STOP on 'Wait,' (spit-take): muted trumpet falls off"))

    # ---------------- A': tiptoe pizz under "a fake letter? From a corpse? Well..."
    t3, t3e = W(140) - 0.05, S(21) + 0.2
    tip = [(0.0, 50), (0.5, 45), (1.0, 50), (1.5, 53), (2.0, 56), (2.5, 57), (3.0, 57), (3.5, 56), (4.0, 50), (4.5, 45), (5.0, 50), (5.5, 49),
           (6.0, 48), (6.5, 47), (7.0, 46)]
    for bt, m in tip:
        t = t3 + bt * Q
        if t < t3e - 0.2:
            b.add("bass", I.upright(F(m), 0.12, 0.6, R(), bright=0.45), t, 0.0)
    b.cues.append((t3, "tiptoe pizzicato alone under 'a fake letter? From a corpse? Well...'"))

    # ---------------- B: dark night (shots 21-22): drone + slow pulse
    tb0, tb1 = S(21), S(23)
    bB = Band()
    bB.add("drone", I.drone([F(26), F(38), F(45)], tb1 - tb0 + 0.3, 0.8, R(), att=0.6, rel=0.5), tb0 - 0.25)
    k = 0
    while tb0 + k * 0.82 < tb1:
        t = tb0 + 0.1 + k * 0.82
        bB.add("pulse", I.kick_soft(0.55, R(), 46), t, 0.0)
        bB.add("pulse", I.kick_soft(0.32, R(), 44), t + 0.2, 0.0)
        bB.add("pulse", I.upright(F(38), 0.3, 0.5, R(), bright=0.2), t, 0.0)
        k += 1
    bB.add("clar", I.clarinet(F(57), tb1 - tb0 - 0.6, 0.35, R(), rel=0.3, vib=4), tb0 + 0.4, -0.2)
    bB.add("cel", I.celesta(F(87), 0.35, R(), dur=1.6), tb0 + 1.2, 0.5)
    b.merge(bB, window(tb0 - 0.25, tb1 - 0.05, 0.3, 0.35))
    b.cues.append((tb0, "B dark night: low D drone, heartbeat pulse every 0.82 s, low clarinet A3, eerie celesta"))

    # ---------------- C: dawn (shots 23-24): F major swell, celesta rising
    tc0, tc1 = S(23), S(25)
    bC = Band()
    bC.add("pad", I.pad([F(m) for m in (53, 57, 60, 65)], tc1 - tc0 + 0.2, 0.55, R(), att=0.5, rel=0.4, warm=1400), tc0 - 0.2)
    bC.add("bass", I.upright(F(41), 1.2, 0.7, R()), tc0, 0.0)
    for j, m in enumerate([77, 81, 84, 89, 93, 96]):
        bC.add("cel", I.celesta(F(m), 0.45 + 0.04 * j, R()), tc0 + 0.1 + j * 0.2, 0.35 - 0.12 * (j % 3))
    bC.add("clar", I.clarinet(F(72), 0.6, 0.45, R()), tc0 + 1.25, -0.2)
    bC.add("clar", I.clarinet(F(77), 0.9, 0.5, R(), rel=0.2), tc0 + 1.6, -0.2)
    b.merge(bC, window(tc0 - 0.2, tc1 - 0.05, 0.3, 0.2))
    b.cues.append((tc0, "C hopeful dawn: F major pad swell, celesta arpeggio rising, clarinet C5-F5"))

    # ---------------- D: sly reveal groove (shots 25-31), G minor, grid from shot 25
    td0, td1 = S(25), S(32) - 0.05
    bD = Band()

    def arrD(t):
        s = sh(t + 0.01)
        if s == 25:
            return {"bass", "snap", "foot", "brush"}
        if s <= 27:
            return {"bass", "snap", "hats", "brush", "call"}
        return {"bass", "snap", "hats", "brush", "kick", "call", "answer"}
    groove(bD, td0, td1, ["Gm6", "Gm6", "Eb7", "D7"], arrD, call=CALL, answer=ANSWER)
    b.merge(bD, window(td0 - 0.05, td1, 0.06, 0.12))
    b.cues.append((td0, "D sly reveal groove: G minor walking bass + finger snaps; celesta call / muted-trumpet answer"))
    for j, m in enumerate([98, 93]):
        b.add("hit", I.celesta(F(m), 0.55, R()), T.word_end(190) + 0.02 + 0.09 * j, 0.4)
    b.cues.append((T.word_end(190), "celesta 'ting-ting' after 'refolded.'"))
    to = W(204)
    chord_stab(b, "hit", to, "Gm", 0.7, 0.13)
    b.add("hit", I.upright(F(43), 0.25, 0.9, R()), to, 0.0)
    b.cues.append((to, "stab on 'overdraft.'"))
    tf = T.word_end(220) + 0.02
    b.add("hit", I.muted_tpt(F(67), 0.55, 0.65, R(), scoop=-40, fall=-4.0, wah=[(0.02, 0.2), (0.3, 0.55)]), tf, 0.1)
    b.cues.append((tf, "muted-trumpet 'wah-waow' fall after 'airplane food,'"))

    # ---------------- E: triumphant-comic march (shots 32-33), D major, sting on "Sicily."
    te0, sting = S(32), W(238)
    bE = Band()
    k = 0
    seq = ["D", "D", "A", "D", "G", "D", "A", "D"]
    while te0 + k * Q < sting - 0.05:
        t = te0 + k * Q
        c = seq[(k // 2) % len(seq)]
        root = CH[c][0]
        bE.add("tuba", I.brass(F(root - 12 if k % 2 == 0 else root - 5), 0.28, 0.65, R(), "tuba"), t, -0.1)
        for j, m in enumerate(CH[c][2][:3]):
            bE.add("pah", I.brass(F(m), 0.12, 0.38, R(), "horn", scoop=-12), t + Q / 2 + 0.004 * j, 0.3 - 0.15 * j)
        bE.add("snare", I.snare(0.45 if k % 2 == 0 else 0.3, R()), t, 0.05)
        bE.add("snare", I.snare(0.22, R()), t + Q * 0.75, 0.05)
        k += 1
    # fanfare melody (open brass) over the march
    fan = [(0, 1, 62), (1, 1, 66), (2, 1, 69), (3, 2, 74), (5, 0.5, 73), (5.5, 0.5, 71), (6, 1, 69), (7, 1, 71), (8, 2, 73),
           (10, 1, 69), (11, 1, 73), (12, 2, 76)]
    for (bt, d, m) in fan:
        t = te0 + bt * Q
        if t < sting - 0.15:
            bE.add("brass", I.brass(F(m), d * Q * 0.9, 0.62, R(), "horn", scoop=-18), t, 0.15)
    rs = I.snare_roll(sting - 1.0, sting - 0.02, 0.15, 0.6, R())
    for t, v in rs:
        bE.add("snare", I.snare(v, R(), dur=0.14, buzz=True), t, 0.05)
    b.merge(bE, window(te0 - 0.05, sting - 0.01, 0.08, 0.02))
    for j, m in enumerate([50, 57, 62, 66, 69, 74]):
        b.add("hit", I.brass(F(m), 0.55, 0.85, R(), "stab", scoop=-15), sting + 0.003 * j, (m - 62) / 24)
    b.add("hit", I.brass(F(26 + 12), 0.6, 0.85, R(), "tuba"), sting, 0.0)
    b.add("hit", I.timpani(F(38), 0.9, R()), sting, 0.0)
    b.add("hit", I.cymbal(0.55, R(), dur=2.0), sting, 0.0)
    b.cues.append((te0, "E triumphant-comic: D major march (tuba oom-pah, snare, open-brass fanfare)"))
    b.cues.append((sting, "TRIUMPH STING on 'Sicily.': D major brass tutti + timpani + cymbal"))

    # ---------------- F: bittersweet ending (shots 34-35), chords on word anchors, final chord on the last word
    prog = [(W(239) - 0.15, "Bbmaj7"), (W(243), "Gm9"), (W(247), "Fmaj7/A"), (W(249), "Gm6/Bb"), (W(252), "Asus4"),
            (W(T.LAST_WORD), "Dadd9")]
    bF = Band()
    for i, (t, c) in enumerate(prog):
        t_next = prog[i + 1][0] if i + 1 < len(prog) else T.DUR + 0.5
        last = i == len(prog) - 1
        bF.add("pad", I.pad([F(m) for m in CH[c][2][:4]], t_next - t + 0.1, 0.6 if not last else 0.7, R(),
                            att=0.25 if i else 0.6, rel=0.35, warm=1100), t)
        bF.add("lowbrass", I.brass(F(CH[c][0] - 12 if CH[c][0] > 40 else CH[c][0]), t_next - t, 0.35, R(), "soft", scoop=-8), t + 0.02, -0.1)
    mel = [(W(239), 81), (W(241), 79), (W(243), 77), (W(245), 74), (W(247), 76), (W(249), 74), (W(251), 73),
           (W(T.LAST_WORD), 78), (W(T.LAST_WORD) + 0.12, 81), (W(T.LAST_WORD) + 0.24, 86)]
    for t, m in mel:
        bF.add("cel", I.celesta(F(m), 0.5, R(), dur=1.4), t, 0.35)
    bF.add("clar", I.clarinet(F(69), W(249) - W(247) + 0.4, 0.35, R(), rel=0.2), W(247), -0.2)
    bF.add("clar", I.clarinet(F(66), T.DUR - W(T.LAST_WORD) + 0.3, 0.38, R(), rel=0.1), W(T.LAST_WORD), -0.2)
    b.merge(bF, window(prog[0][0] - 0.3, T.DUR + 1, 0.4, 0.1))
    b.add("hit", I.upright(F(38), 1.0, 0.7, R()), W(T.LAST_WORD), 0.0)
    b.cues.append((prog[0][0], "F bittersweet: Bbmaj7 - Gm9 - Fmaj7/A - Gm6/Bb - Asus4 on word anchors, celesta line"))
    b.cues.append((W(T.LAST_WORD), "final D(add9) chord on 'existed.' rings to the hard stop at the last sample"))

    # A-section transition handover into the night: let A2's tail not overlap tiptoe (handled by stop2)
    return b


# relative balance inside the band (LU, integrated over each track's own active span)
TARGET = {"bass": 0.0, "hats": -13.0, "brush": -17.0, "snare": -12.0, "kick": -9.0, "snap": -11.0, "clar": -4.5,
          "mtpt": -5.0, "cel": -6.0, "hit": -0.5, "drone": -1.0, "pulse": -4.0, "pad": -4.5, "tuba": -3.0, "pah": -8.0,
          "brass": -3.0, "lowbrass": -7.0}
SEND = {"bass": 0.08, "hats": 0.1, "brush": 0.1, "snare": 0.12, "kick": 0.05, "snap": 0.2, "clar": 0.22, "mtpt": 0.18,
        "cel": 0.3, "hit": 0.18, "drone": 0.1, "pulse": 0.1, "pad": 0.25, "tuba": 0.1, "pah": 0.18, "brass": 0.18,
        "lowbrass": 0.15}


def render(b, ref=-20.0):
    hall = make_ir(1.3, 7, pre=0.016, hf=1.4)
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

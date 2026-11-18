# Original cinematic score for THE MEDIC WHO REFUSED A GUN, composed + synthesized here (numpy/scipy only).
# Every section boundary and hit is keyed to doss_words.json / story.ts shots (timeline.W / WF / S).
#
#   1 camp theme      shots 1-6    lonely solo piano theme in D minor (70 bpm) + soft strings + light military snare
#   2 barracks        shots 7-8    sparse, hurt: high piano single notes over a faint Dm9 string pad
#   2b sergeant/court shots 9-12   theme low on piano, soft march snare, timpani on "court-martial", warm F on "He still won't"
#   3 Okinawa         shots 13-15  low D drone + slow taiko build (accelerating, crescendo), low tremolo riser
#   4 battle          "At the top" BIG IMPACT, urgent low-string 8ths (132 bpm) + taiko + snare, cut dead on "Everyone"
#   4b drop           "Everyone except Doss": one sustained A4 (+ faint low D) = near silence
#   5 rescue          heartbeat from "Dozens", pulse ostinato from "So he ties", builds on "One at a time" and "For hours"
#   6 prayer          strings swell Bb -> Asus -> A on "Lord, please... help me get one more" (violins F5-G5-A5)
#   7 dawn            warm D major, solo horn on "seventy-five" and on "same men who threw boots"
#   8 medal           noble full theme (horns + strings + timpani + cymbal), last line lands on a held D major chord
#                     that runs to the last sample (hard cut)
import numpy as np
from dsp import SR, ns, rng, pan, place, dbg, make_ir, convolve_st, integrated, hp, lp, bp
import instruments as I
import timeline as T

N = T.N
DUR = T.DUR
F = I.m2f
W, WF, S, P = T.W, T.WF, T.S, T.P
TAU = 2 * np.pi


class Band:
    def __init__(self):
        self.tr = {}
        self.cues = []
        self.gates = []          # (track prefix, t_off): that group muted from t_off (pre-reverb) = hard stops

    def add(self, name, x, t, p=0.0, g=1.0):
        if t >= DUR or t < -1:
            return
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
        place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, max(0.0, t), g)

    def cue(self, t, d):
        self.cues.append((t, d))


_SEED = [0]


def R():
    _SEED[0] += 1
    return rng(6400 + _SEED[0])


def env_ar(n, att, rel):
    t = np.arange(n) / SR
    d = n / SR
    a = 0.5 - 0.5 * np.cos(np.pi * np.clip(t / max(att, 1e-3), 0, 1))
    r = 0.5 - 0.5 * np.cos(np.pi * np.clip((d - t) / max(rel, 1e-3), 0, 1))
    return a * r


# ---------------------------------------------------------------- instruments
def piano(f, vel=0.6, dur=3.0, r=None):
    r = r or R()
    n = ns(dur)
    t = np.arange(n) / SR
    y = np.zeros(n)
    base = 2.4 * (262 / f) ** 0.45
    for k in range(1, 12):
        fk = f * k * np.sqrt(1 + 0.00035 * k * k)
        if fk > 13000:
            break
        a = (1 / k ** 1.35) * (0.6 + 0.7 * vel * min(1, k / 3))
        dec = base / (1 + 0.32 * (k - 1))
        for det in (1.0, 1.0007):
            y += 0.5 * a * np.sin(TAU * fk * det * t + r.uniform(0, TAU)) * np.exp(-t / dec)
    y *= 0.65 + 0.35 * np.exp(-t / 0.3)
    y += bp(r.standard_normal(n), 700, 4500, 1) * np.exp(-t / 0.004) * 0.06 * vel
    return y * env_ar(n, 0.002, 0.15) * vel * 0.25


def strings(notes, dur, vel=0.5, att=0.4, rel=0.6, bright=2600, r=None, vib=0.0035, shape=None, voices=4):
    r = r or R()
    n = ns(dur)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for f in notes:
        for v in range(voices):
            det = 1 + r.uniform(-0.0035, 0.0035)
            fi = f * det * (1 + vib * np.sin(TAU * r.uniform(4.6, 5.8) * t + r.uniform(0, TAU)))
            ph = np.cumsum(fi) / SR + r.uniform(0, 1)
            saw = 2 * (ph % 1.0) - 1
            out += pan(saw, -0.7 + 1.4 * v / max(1, voices - 1)) * (1.0 / voices)
    out = hp(lp(out, bright, 2), 55, 2)
    e = env_ar(n, att, rel)
    if shape is not None:
        e = e * np.linspace(shape[0], shape[1], n)
    return out * e[None, :] * vel * 0.5


def horn(f, dur, vel=0.6, r=None, att=0.09, rel=0.35):
    r = r or R()
    n = ns(dur)
    t = np.arange(n) / SR
    vib = 1 + 0.004 * np.clip((t - 0.35) / 0.4, 0, 1) * np.sin(TAU * 5.0 * t)
    ph = TAU * np.cumsum(f * vib) / SR
    e = env_ar(n, att, rel)
    br = 0.35 + 0.65 * e
    y = sum(a * (br ** (k - 1)) * np.sin(k * ph) for k, a in enumerate([1, .55, .35, .2, .1, .05], 1))
    y = lp(y, 1700, 2) + bp(r.standard_normal(n), f, min(f * 3, 9000), 1) * 0.03 * e
    return y * e * vel * 0.1


def taiko(vel=0.8, r=None, big=1.0):
    r = r or R()
    n = ns(1.4 * big)
    t = np.arange(n) / SR
    f = 52 + 45 * np.exp(-t / 0.05)
    body = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / (0.35 * big))
    skin = bp(r.standard_normal(n), 150, 900, 2) * np.exp(-t / 0.03) * 0.5
    slap = bp(r.standard_normal(n), 1000, 4000, 1) * np.exp(-t / 0.006) * 0.15
    return (body + skin + slap) * vel * 0.6


def boom(vel=1.0, r=None, dur=2.5):
    r = r or R()
    n = ns(dur)
    t = np.arange(n) / SR
    f = 34 + 30 * np.exp(-t / 0.08)
    y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.9)
    y += lp(r.standard_normal(n), 220, 2) * np.exp(-t / 0.5) * 0.8
    return y * vel * 0.7


def heart(vel=0.6, r=None):
    n = ns(0.6)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for d, a in ((0.0, 1.0), (0.17, 0.62)):
        tt = np.clip(t - d, 0, None)
        y += (t >= d) * a * np.sin(TAU * (46 + 22 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.07)
    return lp(y, 200, 2) * vel


def snare(b, t, vel, name="snare", p=0.15):
    b.add(name, I.snare(vel, R(), snappy=0.7), t, p)


def timp_roll(b, t0, t1, f, v0, v1, name="timp"):
    k, t = 0, t0
    while t < t1:
        u = (t - t0) / max(1e-3, t1 - t0)
        b.add(name, I.timpani(f, (v0 + (v1 - v0) * u) * 0.45, R(), dur=0.6), t, -0.2)
        t += 0.065
        k += 1


def chord_strings(b, t, notes, dur, vel, name="str", **kw):
    b.add(name, strings([F(m) for m in notes], dur, vel, **kw), t)


def pno(b, t, m, vel, dur=3.0, name="pno", p=0.0):
    b.add(name, piano(F(m), vel, dur), t, p)


# ---------------------------------------------------------------- score
def build():
    b = Band()
    beat = 60 / 70.0
    bar = 4 * beat
    tB, tC, tD = S(7), S(9), S(13)
    tTop, tDrop = WF(P("At the top")), W(P("Everyone except Doss")) - 0.03

    # ===== 1 opening + training camp: lonely piano theme in D minor
    b.cue(0.0, "1 camp theme: solo piano D minor 70 bpm, LH arpeggios, soft strings from bar 2, light military snare")
    t0 = 0.05
    chords = [[38, 45, 50, 53, 57], [34, 46, 53, 58, 62], [41, 48, 53, 57, 60], [36, 48, 55, 60, 64]]
    for k, ch in enumerate(chords):
        tb = t0 + k * bar
        for j, idx in enumerate([0, 2, 3, 4, 3, 2, 1, 2]):
            tt = tb + j * beat / 2
            if tt < tB - 0.15:
                pno(b, tt, ch[idx], 0.32 if j else 0.42, 2.6, p=-0.15)
        if k >= 1 and tb < tB:
            chord_strings(b, tb, [m + 12 for m in ch[2:]], bar + 0.6, 0.22, att=1.2, rel=1.0, bright=1800)
        if k >= 1:
            for bt, v in ((0, 0.14), (2, 0.10), (2.5, 0.07), (3, 0.11), (3.25, 0.06), (3.5, 0.08)):
                if tb + bt * beat < tB - 0.2:
                    snare(b, tb + bt * beat, v)
    mel = [(0, 69, 1), (1, 74, 1), (2, 76, 1), (3, 77, 1), (4, 77, 1.5), (5.5, 76, .5), (6, 74, 2),
           (8, 72, 1), (9, 69, 1), (10, 72, 1), (11, 74, 1), (12, 76, 2), (14, 74, 1), (15, 72, 1)]
    for bt, m, d in mel:
        tt = t0 + bt * beat
        if tt < tB - 0.2:
            pno(b, tt, m, 0.55, max(2.0, d * beat + 1.2), p=0.12)

    # ===== 2 barracks mockery: sparse, hurt
    b.cue(tB, "2 barracks: sparse high piano (A5 F5 E5 ... D5) over a faint Dm9 string pad, no drums")
    chord_strings(b, tB - 0.2, [50, 57, 64, 65], tC - tB + 1.0, 0.16, att=1.0, rel=1.2, bright=1400)
    for dt, m in ((0.35, 81), (1.25, 77), (1.95, 76), (2.8, 74)):
        pno(b, tB + dt, m, 0.35, 3.0, p=0.25)

    # ===== 2b sergeant / sneer / court-martial
    b.cue(tC, "2b sergeant: theme low on piano, soft march snare, Gm -> Dm/A -> Bb strings")
    sect = [(tC, [43, 50, 55, 58, 62]), (S(10), [45, 50, 57, 62, 65]), (S(11), [34, 46, 53, 58, 62])]
    for k, (ta, ch) in enumerate(sect):
        tb_ = sect[k + 1][0] if k + 1 < len(sect) else S(12)
        chord_strings(b, ta, ch, tb_ - ta + 0.8, 0.24 + 0.04 * k, att=0.6, rel=0.8, bright=1500)
        pno(b, ta, ch[0], 0.4, 3.0, p=-0.2)
    for bt, m, d in mel[:8]:
        tt = tC + 0.3 + bt * beat
        if tt < S(11) - 0.2:
            pno(b, tt, m - 12, 0.45, 2.4, p=0.1)
    k = 0
    while tC + k * beat / 2 < S(11) - 0.1:
        tt = tC + k * beat / 2
        v = (0.12 if k % 2 == 0 else 0.06) * (1.0 + 0.3 * (k % 8 == 0))
        snare(b, tt, v)
        k += 1
    tcm = WF(P("court-martial"))
    b.add("timp", I.timpani(F(38), 0.8, R(), dur=2.4), tcm, -0.2)
    b.cue(tcm, "timpani D2 + dark Bb on 'court-martial'")
    tw = S(12)
    b.cue(tw, "warm F major on 'He still won't pick up a gun' (Doss calm): piano A4-C5-F5 rising")
    chord_strings(b, tw, [41, 48, 53, 57, 60], tD - tw + 0.8, 0.24, att=0.5, rel=1.0, bright=1700)
    for dt, m in ((0.05, 65), (0.45, 69), (0.9, 72), (1.35, 77)):
        pno(b, tw + dt, m, 0.45, 2.8, p=0.1)

    # ===== 3 Okinawa approach: drone + taiko build
    b.cue(tD, "3 Okinawa: low D drone (D1/A1/D2), slow taiko build accelerating 1.6 s -> 0.25 s, low tremolo riser")
    chord_strings(b, tD, [26, 33, 38], tTop - tD + 0.2, 0.5, att=1.5, rel=0.1, bright=500, shape=(0.6, 1.2), name="drone")
    t, iv, kk = tD + 0.35, 1.6, 0
    while t < tTop - 0.2:
        u = (t - tD) / (tTop - tD)
        b.add("taiko", taiko(0.35 + 0.6 * u, R(), 1.0), t, (-0.3, 0.3)[kk % 2])
        kk += 1
        t += iv
        iv = max(0.25, iv * 0.84)
    chord_strings(b, tTop - 2.2, [38, 45, 50], 2.2, 0.55, att=2.0, rel=0.02, bright=1200, shape=(0.2, 1.3), vib=0.012, name="drone")
    timp_roll(b, tTop - 1.6, tTop - 0.05, F(38), 0.1, 0.9)

    # ===== 4 battle
    b.cue(tTop, "4 BIG IMPACT on 'At the top': taiko + sub boom + cymbal + low Dm string stab + horns")
    b.add("impact", taiko(1.4, R(), 1.6), tTop)
    b.add("impact", boom(1.0, R()), tTop)
    b.add("impact", I.cymbal(0.8, R(), dur=3.0), tTop, 0.2)
    b.add("impact", strings([F(m) for m in (26, 38, 45, 50, 53, 57)], 1.6, 1.3, att=0.01, rel=1.2, bright=3000), tTop)
    for m in (50, 57, 62):
        b.add("impact", horn(F(m), 1.5, 0.9, att=0.02), tTop)
    e8 = 60 / 132.0 / 2
    roots = [(38, 50), (34, 46), (31, 43), (33, 45)]
    k, t = 0, tTop + 0.9
    b.cue(t, "4 battle: urgent low-string 8ths 132 bpm Dm-Bb-Gm-A, taiko on beats, snare fills, high A/Bb tension")
    chord_strings(b, tTop + 0.4, [69, 70], tDrop - tTop - 0.4, 0.22, att=1.2, rel=0.05, bright=3500, shape=(0.5, 1.2), name="battle_hi")
    while t < tDrop - 0.1:
        rr = roots[(k // 8) % 4]
        acc = 1.0 if k % 4 == 0 else 0.6
        b.add("battle_lo", strings([F(m) for m in rr], 0.2, 0.9 * acc, att=0.006, rel=0.08, bright=2200, voices=3), t)
        if k % 2 == 0 and t < tDrop - 0.3:
            b.add("battle_drum", taiko(0.55 + 0.35 * (k % 8 == 0), R(), 0.7), t, (-0.25, 0.25)[(k // 2) % 2])
        if k % 8 >= 6:
            snare(b, t, 0.35, "battle_drum")
            snare(b, t + e8 / 2, 0.25, "battle_drum")
        k += 1
        t += e8
    b.gates += [("battle", tDrop), ("impact", tDrop)]

    # ===== 4b drop
    b.cue(tDrop, "4b DROP on 'Everyone except Doss': all stops, one sustained A4 + faint low D")
    tR0, tR = W(P("Dozens of wounded")), W(P("So he ties a rope"))
    chord_strings(b, tDrop, [69], tR - tDrop + 2.5, 0.42, att=0.04, rel=2.4, bright=2200, voices=3, name="sus")
    chord_strings(b, tDrop, [38], tR - tDrop + 2.5, 0.28, att=0.3, rel=2.4, bright=300, name="sus")

    # ===== 5 rescue: heartbeat + pulse ostinato
    tOne, tHours, tLord = W(P("One at a time")), W(P("For hours")), W(P("Lord, please"))
    tOver = W(P("When it's over"))
    b.cue(tR0, "5 heartbeat enters (58 -> 86 bpm) under 'Dozens of wounded'")
    t = tR0
    while t < W(P("one more")) - 0.1:
        u = np.clip((t - tR0) / (tLord - tR0), 0, 1)
        v = 0.45 + 0.5 * u if t < tLord else 0.55
        b.add("heart", heart(v, R()), t)
        t += 60 / (58 + 28 * u)
    b.cue(tR, "5 pulse ostinato (low string 8ths on the heartbeat) Dm-Bb-F-C, from 'So he ties a rope'")
    prog = [[38, 50, 57, 62, 65], [34, 46, 53, 58, 62], [41, 53, 57, 60, 65], [36, 48, 55, 60, 64]]
    t, k = tR, 0
    while t < tLord - 0.08:
        u = np.clip((t - tR) / (tLord - tR), 0, 1)
        bpm = 58 + 28 * np.clip((t - tR0) / (tLord - tR0), 0, 1)
        e = 60 / bpm / 2
        ch = prog[(k // 8) % 4]
        lvl = 0.35 + 0.35 * u
        b.add("rescue_lo", strings([F(ch[0]), F(ch[1])], e * 0.9, lvl * (1.0 if k % 2 == 0 else 0.7), att=0.008, rel=0.06, bright=1500, voices=3), t)
        if k % 8 == 0:
            if t >= tOne:
                chord_strings(b, t, ch[2:], 8 * e + 0.4, 0.2 + 0.15 * u, att=0.5, rel=0.4, bright=2200, name="rescue_pad")
            if t >= tHours:
                b.add("rescue_drum", taiko(0.45, R(), 0.8), t)
                chord_strings(b, t, [ch[2] + 12, ch[3] + 12], 8 * e + 0.4, 0.18, att=0.6, rel=0.4, bright=3200, name="rescue_hi")
        if t >= tOne and k % 2 == 1:
            pno(b, t, ch[2 + (k // 2) % 3] + 12, 0.3, 1.2, name="rescue_pno", p=0.3)
        k += 1
        t += e
    b.cue(tOne, "5 build: mid-string pad + piano 8ths join on 'One at a time'")
    b.cue(tHours, "5 build: taiko on each bar + high strings join on 'For hours'")
    b.gates += [("rescue", tLord - 0.04)]

    # ===== 6 prayer swell
    tHelp, tOneM, tMore = W(P("help me get")), W(P("one more")), W(P("one more") + 1)
    b.cue(tLord, "6 prayer: strings swell Bb -> Asus4 -> A, violins F5 -> G5 -> A5 on 'help me get one more'")
    chord_strings(b, tLord - 0.1, [46, 53, 58, 62, 65], W(P("get one more")) - tLord + 0.5, 0.55, att=0.9, rel=0.6, bright=2600, shape=(0.6, 1.2), name="prayer")
    chord_strings(b, W(P("get one more")), [45, 52, 57, 62, 64], tMore - W(P("get one more")) + 0.3, 0.75, att=0.4, rel=0.25, bright=3000, name="prayer")
    chord_strings(b, tMore, [45, 52, 57, 61, 64], tOver - tMore + 0.5, 0.85, att=0.12, rel=0.5, bright=3200, name="prayer")
    for ta, m, te in ((tLord - 0.1, 77, tHelp), (tHelp, 79, tOneM), (tOneM, 81, tOver)):
        chord_strings(b, ta, [m], te - ta + 0.35, 0.5, att=0.35, rel=0.3, bright=4200, voices=4, vib=0.005, name="prayer_vln")

    # ===== 7 dawn: warm major + solo horn
    t75, tSafe, tSome, tSame = WF(P("seventy-five")), W(P("to safety")), W(P("Some of them")), WF(P("same men who"))
    tMed = W(P("He became the first"))
    b.cue(tOver, "7 dawn: warm D major strings + gentle piano arpeggios (D - D - G - Em - G - A)")
    dawn = [(tOver, [38, 50, 57, 62, 66]), (t75, [38, 50, 57, 62, 66]), (tSafe, [43, 55, 59, 62, 67]),
            (tSome, [40, 52, 59, 64, 67]), (tSame, [43, 55, 59, 62, 67]), (W(P("boots at him", P("same men who"))), [45, 57, 61, 64, 69])]
    for k, (ta, ch) in enumerate(dawn):
        te = dawn[k + 1][0] if k + 1 < len(dawn) else tMed
        chord_strings(b, ta, ch, te - ta + 0.6, 0.45, att=0.45 if k else 0.25, rel=0.6, bright=2000, name="dawn")
        j = 0
        while ta + j * 0.3 < te - 0.05:
            pno(b, ta + j * 0.3, ch[[1, 2, 3, 4, 3, 2][j % 6]] + 12, 0.28, 1.6, name="dawn_pno", p=-0.2)
            j += 1
    b.cue(t75, "7 SOLO HORN on 'seventy-five': D4 - F#4 - A4 (held)")
    for dt, m, d in ((0.0, 62, 0.42), (0.42, 66, 0.42), (0.84, 69, 1.5)):
        b.add("horn", horn(F(m), d + 0.3, 0.8), t75 + dt, 0.1)
    b.cue(tSame, "7 SOLO HORN on 'same men who threw boots': G4 - A4 - B4 -> A4")
    for dt, m, d in ((0.0, 67, 0.3), (0.31, 69, 0.3), (0.62, 71, 0.55), (W(P("at him", P("same men who"))) - tSame, 69, tMed - W(P("at him", P("same men who"))))):
        b.add("horn", horn(F(m), d + 0.3, 0.85), tSame + dt, 0.1)

    # ===== 8 medal: noble full theme -> final held chord
    tMH, tAnd, tCow, tNever, tOnce, tPicked = (WF(P("Medal of Honor")), W(P("And the man they")), W(P("coward... never")),
                                              W(P("never once")), W(P("once picked")), WF(P("picked up a")))
    b.cue(tMed, "8 medal: noble D major tutti (strings + horns + timpani), theme in major on horns")
    timp_roll(b, tMed - 0.6, tMed - 0.03, F(38), 0.1, 0.7)
    b.add("timp", I.timpani(F(38), 0.9, R(), dur=2.4), tMed, -0.2)
    med = [(tMed, [38, 50, 57, 62, 66, 69]), (tMH, [43, 55, 59, 62, 67, 71]), (tAnd, [47, 54, 59, 62, 66, 71]),
           (tCow, [43, 55, 59, 62, 67, 71]), (tNever, [45, 57, 62, 64, 69]), (tOnce, [45, 57, 61, 64, 69])]
    for k, (ta, ch) in enumerate(med):
        te = med[k + 1][0] if k + 1 < len(med) else tPicked
        chord_strings(b, ta, ch, te - ta + 0.5, 0.6, att=0.2, rel=0.45, bright=2800, name="medal")
        pno(b, ta, ch[0], 0.5, 2.5, name="medal_pno")
    b.add("medal_cym", I.cymbal(0.5, R(), dur=3.0), tMH, 0.2)
    b.add("timp", I.timpani(F(43), 0.7, R(), dur=2.0), tMH, -0.2)
    theme = [(tMed, 57, 0.5), (tMed + 0.5, 62, 0.5), (tMed + 1.0, 64, tMH - tMed - 1.0), (tMH, 66, tAnd - tMH),
             (tAnd, 66, 0.45), (tAnd + 0.45, 64, 0.45), (tAnd + 0.9, 62, tCow - tAnd - 0.9), (tCow, 62, tNever - tCow),
             (tNever, 64, tOnce - tNever), (tOnce, 61, tPicked - tOnce)]
    for ta, m, d in theme:
        b.add("horn", horn(F(m), d + 0.25, 0.85), ta, 0.1)
        b.add("horn", horn(F(m - 12), d + 0.25, 0.5), ta, -0.1)
    b.cue(tPicked, "8 FINAL held D major chord on 'picked up a gun' (strings + horns + timpani roll), hard cut at the last sample")
    hold = DUR - tPicked + 1.0
    chord_strings(b, tPicked, [26, 38, 50, 57, 62, 66, 69, 74, 78], hold, 0.75, att=0.15, rel=0.01, bright=3200, shape=(0.9, 1.15), name="final")
    for m in (50, 57, 62, 66):
        b.add("final_horn", horn(F(m), hold, 0.7, att=0.1, rel=0.01), tPicked)
    b.add("timp", I.timpani(F(38), 0.9, R(), dur=2.0), tPicked, -0.2)
    timp_roll(b, tPicked + 0.4, DUR + 0.1, F(38), 0.15, 0.4)
    pno(b, tPicked, 50, 0.55, 3.0, name="final_pno")
    pno(b, tPicked, 74, 0.45, 3.0, name="final_pno")
    return b


GAIN = {"pno": 3.0, "snare": 0.0, "timp": -10.0, "impact": -5.0, "medal_cym": -8.0, "heart": 0.0, "horn": 0.0, "final_horn": 0.0, "rescue_pno": 2.0, "dawn_pno": 1.0, "prayer": -3.0, "medal": -4.0, "final": -4.0, "dawn": -2.0}


def gate_curve(t_off):
    t = np.arange(N) / SR
    return np.clip((t_off + 0.015 - t) / 0.015, 0, 1)


def render(b, ref=-20.0):
    hall = make_ir(1.9, 7, pre=0.018, hf=1.2)
    dry = np.zeros((2, N))
    wet = np.zeros(N)
    levels = {}
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        for pre, t_off in b.gates:
            if k.startswith(pre):
                x = x * gate_curve(t_off)[None, :]
        levels[k] = round(integrated(x), 1)
        x = x * dbg(GAIN.get(k, 0.0))
        dry += x
        wet += (0.08 if "drum" in k or k in ("taiko", "heart") else 0.25) * x.mean(0)
    out = dry + 0.9 * convolve_st(wet, hall)[:, :N]
    return hp(out, 28, 2), levels

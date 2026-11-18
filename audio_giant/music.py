# Original eerie score for THE KANDAHAR GIANT (45 s cut), composed + synthesized here (numpy/scipy only).
# Every section boundary and hit is keyed to giant_words.json / story.ts shots (timeline.W / WF / S / P).
#   1 hook..approach  shots 1-8   low drone, dissonant piano, accelerating pulse, rising clusters, taiko/timpani roll (tense build)
#   2 silence hit     "Then something stepped out": whole bus muted, then a low swell as it steps out
#   3 impacts         "Twelve feet" / "Wild red hair" / "Six fingers": big low booms + taiko
#   4 climax          "opened fire" .. "finally fell": taiko 8ths, snare 16ths, driving low strings, cymbal; boom on the fall
#   5 sombre          low pad under the helicopter + the order of silence (shots 15-16)
#   6 truth           "But here's the problem": sly, curious light-pluck groove (pizz bass, plucks, snaps, hats), 104 bpm swung
#   7 question        shot 20: groove thins, D pedal + tritone creep back
#   8 last line       groove returns; FINAL STING on "internet", held to the last sample (hard stop)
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
        self.mutes = []          # (t0, t1): whole music bus silenced (post-reverb) = silence hit
        self.gates = []          # (track name, t_off): that track muted from t_off (pre-reverb) = hard stops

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


# ---------------------------------------------------------------- score (THE KANDAHAR GIANT, 45 s: eerie -> silence -> impacts -> percussion -> sombre -> sly groove)
def build():
    b = Band()
    tStep = WF(P("Then something stepped out"))          # silence hit
    tOut = WF(P("stepped"))
    t12, tWild, tSix = WF(P("Twelve feet")), WF(P("Wild red hair")), WF(P("Six fingers"))
    tTeam, tFire, tFell = S(13), WF(P("opened fire")), WF(P("finally fell"))
    tHeli, tOrder = S(15), S(16)
    tTruth = WF(P("But here's the problem"))
    tNoPh = WF(P("No photos"))
    tSo = S(20)
    tLast = S(21)
    tInt = WF(P("internet"))
    tS9 = tStep - 0.03

    # ===== 1 hook -> approach: eerie, tense, PULSING build (low drone, dissonant piano, accelerating pulse, rising cluster)
    b.cue(0.0, "1 hook: low D drone (strings), dissonant high piano D6/Eb6, slow pulse that accelerates and swells until the cave")
    chord_strings(b, 0.0, [26, 33, 38], tS9, 0.32, att=1.5, rel=0.3, bright=900, name="drone")
    for dt, m in ((0.3, 86), (1.7, 87), (3.1, 86), (4.6, 80), (6.1, 87), (8.0, 86)):
        pno(b, dt, m, 0.28, 3.0, p=0.3)
    t = 0.4
    while t < tS9 - 0.2:
        u = t / tS9
        b.add("heart", heart(0.4 + 0.45 * u, R()), t)
        t += 1.15 - 0.7 * u ** 1.3
    b.cue(S(3), "build: low-string pulse ostinato (D1/Eb1 eighths) swelling, taiko accents")
    k, t = 0, S(3)
    while t < tS9 - 0.1:
        u = (t - S(3)) / (tS9 - S(3))
        gap = 0.42 - 0.17 * u
        chord_strings(b, t, [26 if k % 8 != 7 else 27, 33], gap * 0.9, 0.22 + 0.2 * u, att=0.012, rel=0.06, bright=700 + 900 * u, name="pulse")
        t += gap; k += 1
    chord_strings(b, S(5), [62, 63, 69], tS9 - S(5), 0.14, att=4.0, rel=0.1, bright=2400, name="cluster")
    chord_strings(b, S(7), [74, 75, 81], tS9 - S(7), 0.1, att=3.5, rel=0.1, bright=3200, name="cluster")
    for tt_ in (S(6), W(P("A huge one")) + 0.5, S(8) + 0.3, S(8) + 1.8):
        b.add("taikoh", taiko(0.5, R(), 0.9), tt_)
    timp_roll(b, S(8) + 1.9, tS9, 38, 0.2, 0.9, name="timph")

    # ===== 2 SILENCE HIT on "Then something stepped out": everything dies (reverb tails too), then a low swell as it steps out
    b.cue(tStep, "2 SILENCE HIT on 'Then something stepped out': all music cut dead, tails muted")
    b.gates += [(n, tS9) for n in ("drone", "heart", "pulse", "cluster", "timph", "taikoh")]
    b.mutes.append((tS9, tOut + 0.02))
    b.cue(tOut, "giant steps out: sub swell, low tritone cluster D1/G#1 (slow, growing)")
    chord_strings(b, tOut + 0.02, [26, 32, 38, 44], tTeam - tOut, 0.4, att=1.6, rel=0.25, bright=800, name="giant")

    # ===== 3 big low impacts on the three attributes
    for k, (tt_, nm) in enumerate(((t12, "Twelve feet"), (tWild, "Wild red hair"), (tSix, "Six fingers"))):
        b.cue(tt_, f"3 BIG LOW IMPACT on '{nm}': sub boom + taiko" + (" (bigger)" if k else ""))
        b.add("impact", boom(1.0 + 0.1 * k, R(), 3.2), tt_)
        b.add("taiko", taiko(0.8 + 0.1 * k, R(), 1.4), tt_)
    b.cue(tSix + 0.8, "snare roll + timpani roll into the gunfire")
    for (ts, v) in I.snare_roll(tSix + 1.0, tFire - 0.02, 0.15, 0.85, R(), rate=24):
        snare(b, ts, v * 0.9, name="roll")
    timp_roll(b, tSix + 0.5, tFire - 0.03, 36, 0.3, 1.0, name="timp")

    # ===== 4 climax: intense percussion "opened fire" -> "finally fell"
    b.cue(tFire, "4 CLIMAX: taiko 8ths at 160 bpm, snare 16ths, driving low strings, cymbal; cut on 'finally fell'")
    e8 = 60 / 160 / 2
    t, k = tFire, 0
    b.add("cymc", I.cymbal(0.7, R(), 2.0), tFire)
    while t < tFell - 0.03:
        b.add("taiko", taiko(0.6 + (0.3 if k % 4 == 0 else 0.0), R(), 0.9), t)
        snare(b, t + e8 / 2, 0.5 + (0.2 if k % 2 else 0.0), name="snr")
        if k % 2 == 0:
            snare(b, t, 0.6, name="snr")
        chord_strings(b, t, [26, 33] if (k // 4) % 2 == 0 else [27, 34], e8 * 0.95, 0.42, att=0.008, rel=0.04, bright=1700, name="ost")
        t += e8; k += 1
    b.gates += [(n, tFell - 0.01) for n in ("ost", "snr", "roll", "cymc")]
    b.add("impact", boom(1.2, R(), 4.5), tFell)
    b.add("cym", I.cymbal(0.6, R(), 3.0), tFell)

    # ===== 5 sombre: low pad under the helicopter and the order of silence
    b.cue(tFell + 0.15, "5 SOMBRE: low pad D1 A1 F2 Bb2 + sparse low piano under the helicopter and the order of silence")
    chord_strings(b, tFell + 0.25, [26, 33, 41, 46], tTruth - tFell + 0.35, 0.3, att=1.4, rel=0.5, bright=750, name="sombre")
    chord_strings(b, tHeli, [50, 57, 62], tTruth - tHeli + 0.2, 0.12, att=1.5, rel=0.4, bright=1500, name="sombre")
    for dt, m in ((0.6, 38), (1.9, 41), (3.2, 40)):
        if tFell + dt < tTruth - 0.3:
            pno(b, tHeli + dt, m, 0.38, 3.0, p=-0.2)
    chord_strings(b, tOrder, [86, 93], tTruth - tOrder + 0.2, 0.08, att=1.2, rel=0.4, bright=3500, name="cold")

    # ===== 6 truth: sly, curious light-pluck groove (D minor, 104 bpm, swung) - the radio-studio truth beat
    b.cue(tTruth, "6 TRUTH: shift to a sly, curious light-pluck groove (pizz bass, plucks, snaps, hats), 104 bpm swung")
    beat = 60 / 104
    sw = 0.11 * beat
    BASS = [(0, 38), (1.5, 38), (2.5, 41), (3, 40), (4, 38), (5.5, 38), (6.5, 45), (7, 44)]          # (eighth units, midi) per 2-bar loop, 8 beats
    MEL = [(0.0, 74), (0.5, 77), (1.0, 76), (1.5, 74), (3.0, 72), (4.0, 70), (4.5, 72), (5.0, 74), (6.0, 69), (7.0, 70)]   # (beats, midi)
    GROOVE_END = tInt - 0.03
    t0 = tTruth - 0.02

    def groove(tA, tB, full=True, name_sfx=""):
        bar = 0
        while tA + bar * 8 * beat < tB:
            base = tA + bar * 8 * beat
            for bt, m in BASS:
                tt_ = base + bt * beat
                if tA <= tt_ < tB:
                    b.add("bass", I.upright(F(m), 0.28, 0.75, R()), tt_ + (sw if int(bt * 2) % 2 else 0), -0.1)
            for bt, m in MEL:
                tt_ = base + bt * beat
                if tA <= tt_ < tB and (full or bar % 2):
                    b.add("pluck", I.pluck(F(m), 0.5, R(), 0.8, 0.55), tt_ + (sw if int(bt * 2) % 2 else 0), 0.25)
            if full:
                for j in range(8):
                    tt_ = base + j * beat
                    if tA <= tt_ < tB:
                        b.add("hat", I.hat(0.30, R()), tt_ + beat / 2 + sw, 0.35)
                        if j % 2 == 1:
                            b.add("snap", I.snap(0.5, R()), tt_, -0.2)
            bar += 1
    groove(t0, tSo - 0.05)
    b.cue(tNoPh, "groove stays dry and ducked while the NO stamps land (SFX carry the hits)")
    # ===== 7 "So did they really fight a giant?": tension returns under the groove (pedal + dissonance, hats/snaps drop)
    b.cue(tSo, "7 question: groove thins to bass + plucks, D pedal + tritone pad creeps back (night, silhouette)")
    groove(tSo - 0.05, tLast - 0.05, full=False)
    chord_strings(b, tSo - 0.1, [26, 33, 39], tLast - tSo + 0.1, 0.3, att=1.0, rel=0.3, bright=800, name="drone2")
    chord_strings(b, tSo + 0.3, [62, 68], tLast - tSo, 0.1, att=1.5, rel=0.2, bright=2200, name="cluster2")
    # ===== 8 last line: the sly groove returns, then the STING on "internet"
    b.cue(tLast, "8 last line: sly groove returns (full)")
    groove(tLast - 0.05, GROOVE_END)
    b.gates += [(n, GROOVE_END) for n in ("bass", "pluck", "hat", "snap", "drone2", "cluster2")]
    b.cue(tInt, "9 FINAL STING on 'internet': boom + dissonant stab (D1 / G#1 / D4 / Eb6) held to the last sample")
    b.add("impact", boom(1.1, R(), 3.0), tInt)
    chord_strings(b, tInt, [26, 32, 50, 51, 87], DUR - tInt + 0.1, 0.45, att=0.01, rel=0.02, bright=1800, name="sting")
    pno(b, tInt, 86, 0.4, 1.0, p=0.3)
    pno(b, tInt, 87, 0.35, 1.0, p=-0.3)
    b.add("cym", I.cymbal(0.55, R(), 1.0), tInt)
    return b


GAIN = {"pno": 3.0, "impact": -4.0, "heart": 0.0, "taiko": -2.0, "drone": -1.0, "pad": -2.0, "cluster": -3.0, "giant": -2.0, "ost": -3.0,
        "cold": -6.0, "sombre": -1.0, "pulse": -2.0, "roll": -6.0, "snr": -6.0, "cym": -8.0, "cymc": -8.0, "taikoh": -2.0, "timph": -5.0, "timp": -5.0, "bass": 3.0, "pluck": 2.0, "hat": -4.0,
        "snap": -2.0, "drone2": -2.0, "cluster2": -4.0, "sting": -3.0}


def gate_curve(t_off):
    t = np.arange(N) / SR
    return np.clip((t_off + 0.015 - t) / 0.015, 0, 1)


def mute_curve(b):
    t = np.arange(N) / SR
    c = np.ones(N)
    for a, e in b.mutes:
        c *= 1 - np.clip((t - a) / 0.012, 0, 1) * np.clip((e - t) / 0.06, 0, 1)
    return c


def render(b, ref=-20.0):
    hall = make_ir(1.9, 7, pre=0.018, hf=1.2)
    dry = np.zeros((2, N))
    wet = np.zeros(N)
    levels = {}
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        for pre, t_off in b.gates:
            if k == pre:
                x = x * gate_curve(t_off)[None, :]
        levels[k] = round(integrated(x), 1)
        x = x * dbg(GAIN.get(k, 0.0))
        dry += x
        wet += (0.08 if k in ("taiko", "heart", "snr", "roll", "hat", "snap", "bass", "pluck", "pulse") else 0.25) * x.mean(0)
    out = dry + 0.9 * convolve_st(wet, hall)[:, :N]
    out = out * mute_curve(b)[None, :]
    return hp(out, 28, 2), levels


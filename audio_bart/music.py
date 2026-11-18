# Original Wild-West caper score for BLACK BART (46.6 s cut), composed + synthesized here (numpy/scipy only).
# Every section boundary and hit is keyed to bart_words.json / story.ts shots (timeline.W / WF / S / P).
#   1 hook            shots 1-6   sly, mischievous: creeping upright bass, twangy banjo plucks, brush shuffle, whistle; tense build (tremolo bed)
#   2 poems           "He even left poems": cheeky bouncy oom-pah + whistle + celesta
#   3 furious         "Wells Fargo was furious": angry brass stab (x2), then a simmering low pulse under "Nobody had ever seen his face"
#   4 1883            "Then, in 1883": tension, tremolo strings + timpani roll
#   5 SILENCE HIT     whole bus muted before "A shot rang out" (SFX carry the rifle), then a pickup roll
#   6 chase           "Bart ran": frantic 164 bpm gallop, then the handkerchief flutter
#   7 laundry         "On it was a tiny laundry mark": curious celesta + pizz, accent on "F.O.X.7"
#   8 detective       "A detective checked": driving investigative groove with accelerating ticks (the counter), clerk tension
#   9 reveal          "It belonged to Charles Bolton": riser + REVEAL STING, then dapper gentleman groove
#  10 triumph         "was caught by his own laundry": comic triumphant brass hit + oom-pah march
#  11 wry             "And that shotgun...": sly groove returns; "never even loaded": FINAL WRY STING held to the last sample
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
    return rng(7100 + _SEED[0])


def env_ar(n, att, rel):
    t = np.arange(n) / SR
    d = n / SR
    a = 0.5 - 0.5 * np.cos(np.pi * np.clip(t / max(att, 1e-3), 0, 1))
    r = 0.5 - 0.5 * np.cos(np.pi * np.clip((d - t) / max(rel, 1e-3), 0, 1))
    return a * r


# ---------------------------------------------------------------- instruments
def strings(notes, dur, vel=0.5, att=0.4, rel=0.6, bright=2600, r=None, vib=0.0035, shape=None, voices=4, trem=None, depth=0.7):
    """bowed-string section (detuned saws); trem = tremolo rate in Hz (bow tremolo), depth 0..1"""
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
    if trem:
        e = e * (1 - depth * (0.5 + 0.5 * np.sin(TAU * trem * t + 1.0)))
    return out * e[None, :] * vel * 0.5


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


def tick(r, f=2600.0, vel=0.6):
    n = ns(0.04)
    t = np.arange(n) / SR
    return (np.sin(TAU * f * t) * np.exp(-t / 0.006) * 0.5 + bp(r.standard_normal(n), 2500, 9000, 1) * np.exp(-t / 0.003)) * vel


def timp_roll(b, t0, t1, f, v0, v1, name="timp"):
    t = t0
    while t < t1:
        u = (t - t0) / max(1e-3, t1 - t0)
        b.add(name, I.timpani(f, (v0 + (v1 - v0) * u) * 0.45, R(), dur=0.6), t, -0.2)
        t += 0.065


def chord_strings(b, t, notes, dur, vel, name="str", **kw):
    b.add(name, strings([F(m) for m in notes], dur, vel, **kw), t)


def brass_chord(b, t, notes, dur, vel, kind="stab", name="brass", fall=0.0, scoop=-30.0, p=0.0):
    for m in notes:
        b.add(name, I.brass(F(m), dur, vel, R(), kind, scoop=scoop, fall=fall), t, p)


def snare(b, t, vel, name="snr", p=0.15, tune=1.0):
    b.add(name, I.snare(vel, R(), snappy=0.7, tune=tune), t, p)


def whistle_line(b, t0, beat, notes, p=-0.1, name="whistle", **kw):
    """notes = [(beat offset, dur in beats, midi, vel)] -> whistle phrase starting at t0"""
    nt = [(t0 + bo * beat, d * beat, m, v) for (bo, d, m, v) in notes]
    ts, y = I.whistle(nt, R(), **kw)
    b.add(name, y, ts, p)


def chord_notes(root, kind, lo=12):
    third = 3 if kind == "m" else 4
    return [root + lo, root + lo + third, root + lo + 7]


# ---------------------------------------------------------------- the band: walking bass, banjo, brush shuffle, kick, hat
def caper(b, g0, tA, tB, bpm, prog, bass="walk", banjo="full", drums="shuf", sw=0.12, vel=1.0, hat=False, kick=True, bvel=0.75):
    """one caper groove over [tA, tB), bar grid anchored at g0 (4/4, `prog` = [(root midi, 'm'|'M'|'7')] per bar)"""
    beat = 60.0 / bpm
    k = max(0, int(np.floor((tA - g0) / beat)))
    while True:
        tb = g0 + k * beat
        if tb >= tB:
            break
        if tb >= tA - 1e-6:
            bar, bt = divmod(k, 4)
            root, kind = prog[bar % len(prog)]
            nxt = prog[(bar + 1) % len(prog)][0]
            third = 3 if kind == "m" else 4
            off = sw * beat
            # --- upright bass
            if bass == "walk":
                m = (root, root + third, root + 7, nxt + (1 if nxt < root else -1))[bt]
                b.add("bass", I.upright(F(m), beat * 0.86, bvel * vel, R()), tb, -0.1)
            elif bass == "oom":
                if bt in (0, 2):
                    b.add("bass", I.upright(F(root if bt == 0 else root + 7), beat * 0.8, bvel * vel, R()), tb, -0.1)
            elif bass == "drive":
                for j in (0, 1):
                    m = root if (bt + j) % 2 == 0 else root + 7
                    if bt == 3 and j == 1:
                        m = nxt + (1 if nxt < root else -1)
                    b.add("bass", I.upright(F(m), beat * 0.45, bvel * vel * (1.0 if j == 0 else 0.8), R()), tb + (0.5 * beat if j else 0), -0.1)
            elif bass == "pedal":
                if bt in (0, 2):
                    b.add("bass", I.upright(F(root if bt == 0 else root + (1 if bar % 2 else 0)), beat * 1.2, bvel * 0.8 * vel, R()), tb, -0.1)
            # --- banjo / guitar
            cn = chord_notes(root, kind, 12)
            if banjo in ("full", "light"):
                if banjo == "full" and bt in (0, 2):
                    b.add("banjo", I.pluck(F(cn[2] + 5), 0.32 * vel, R(), 0.35, 0.95, 0.12), tb, 0.3)
                if banjo == "full" or bt in (1, 3):
                    ts = tb + 0.5 * beat + off
                    for si, m in enumerate(cn):
                        b.add("strum", I.pluck(F(m + 12), 0.30 * vel, R(), 0.3, 0.9, 0.12), ts + 0.011 * si, 0.35)
            elif banjo == "chug":
                for j in (0, 1):
                    ts = tb + (0.5 * beat if j else 0)
                    for m in (cn[0] + 12, cn[2] + 12):
                        b.add("strum", I.pluck(F(m), (0.34 if j == 0 else 0.26) * vel, R(), 0.25, 0.9, 0.12), ts + (0.008 if m != cn[0] + 12 else 0), 0.3)
            # --- drums
            if drums in ("shuf", "backbeat"):
                if bt in (1, 3):
                    snare(b, tb, 0.42 * vel, tune=1.15)
                if drums == "shuf":
                    b.add("brush", I.brush(0.30 * vel, R()), tb, 0.3)
                    b.add("brush", I.brush(0.22 * vel, R()), tb + (2 / 3) * beat, 0.3)
                else:
                    b.add("brush", I.brush(0.28 * vel, R()), tb + 0.5 * beat, 0.3)
                if kick and bt in (0, 2):
                    b.add("kick", I.kick_soft(0.42 * vel, R(), 58.0), tb, 0.0)
                if hat:
                    b.add("hat", I.hat(0.30 * vel, R()), tb + 0.5 * beat + off, 0.35)
            elif drums == "gallop":
                snare(b, tb, 0.5 * vel, tune=1.15)
                snare(b, tb + 0.5 * beat, 0.32 * vel, tune=1.2)
                snare(b, tb + 0.75 * beat, 0.26 * vel, tune=1.2)
                b.add("kick", I.kick_soft(0.5 * vel, R(), 60.0), tb, 0.0)
                b.add("hat", I.hat(0.3 * vel, R()), tb + 0.5 * beat, 0.35)
            elif drums == "snaps":
                if bt in (1, 3):
                    b.add("snap", I.snap(0.45 * vel, R()), tb, -0.2)
        k += 1


MIN = [(45, "m"), (50, "m"), (45, "m"), (52, "7")]       # Am  Dm  Am  E7
MAJ = [(45, "M"), (50, "M"), (45, "M"), (52, "7")]       # A   D   A   E7
CHASE = [(45, "m"), (52, "7"), (45, "m"), (52, "7")]
ANGRY = [(46, "m"), (45, "m")]

SLY = [(0, .75, 76, .75), (1, .5, 75, .6), (1.5, .5, 76, .6), (2, 1.5, 79, .75), (4, .75, 77, .7), (5, .5, 76, .6), (5.5, .5, 74, .6), (6, 1.5, 72, .7)]
CHEEKY = [(0, .5, 81, .7), (.5, .5, 84, .7), (1, .5, 81, .65), (1.5, .5, 79, .6), (2, 1, 76, .7), (3.5, .5, 78, .6),
          (4, .5, 79, .65), (4.5, .5, 81, .7), (5, .5, 79, .6), (5.5, .5, 76, .6), (6, 1.5, 73, .7)]
CHASEL = [(0, .5, 81, .8), (.5, .5, 79, .75), (1, .5, 76, .75), (1.5, .5, 79, .75), (2, .5, 81, .8), (2.5, .5, 83, .8), (3, .5, 84, .85), (3.5, .5, 83, .75)]
DAPPER = [(0, .5, 76, .65), (.5, .5, 78, .65), (1, .5, 80, .65), (1.5, .5, 81, .7), (2, 1, 83, .75), (3, 1, 81, .65),
          (4, .5, 80, .65), (4.5, .5, 78, .65), (5, .5, 76, .6), (5.5, .5, 73, .6), (6, 2, 76, .7)]
TRI = [(0, .5, 76, .8), (.5, .5, 81, .8), (1, 1, 85, .9), (2, .5, 83, .8), (2.5, .5, 81, .8), (3, 1, 85, .9)]
WRY = [(0, 1, 72, .65), (1.5, .5, 71, .6), (2, 1, 69, .65), (3.5, .5, 67, .6), (4, 2, 64, .7)]


def loop_whistle(b, tA, tB, bpm, motif, span=8, p=-0.1, gate=2.0, **kw):
    beat = 60.0 / bpm
    t = tA
    while t < tB - 2 * beat:
        notes = [n for n in motif if t + n[0] * beat < tB - 0.05]
        whistle_line(b, t, beat, notes, p, **kw)
        t += span * beat


# ---------------------------------------------------------------- score
def build():
    b = Band()
    tPoem = WF(P("Then Bart would leave"))
    tSingle = WF(P("single shot"))
    tWells = WF(P("Wells Fargo was losing"))
    tFur = WF(P("mind"))
    tNobody = WF(P("Nobody had ever seen"))
    t1883 = WF(P("Then in 1883"))
    tRob = WF(P("a robbery went wrong"))
    tShot = WF(P("A shot rang out"))
    tRan = WF(P("Bart ran"))
    tHk = WF(P("handkerchief"))
    tOn = WF(P("On the corner"))
    tFox = WF(P("F.O.X.7"))
    tDet = WF(P("So a detective"))
    tNin = WF(P("ninety-one"))
    tClerk = WF(P("until one clerk"))
    tRecog = WF(P("Oh, that's"))
    tIt = WF(P("Mister Bolton's"))
    tCh, tBol = WF(P("Charles")), WF(P("Bolton"))
    tQuiet = WF(P("A quiet, well-dressed"))
    tMost = WF(P("The most wanted bandit"))
    tWas = WF(P("was caught"))
    tCaught = WF(P("caught by"))
    tAnd = WF(P("And that shotgun"))
    tSw = WF(P("Bart swore"))
    tNever = WF(P("never even loaded"))
    tLoad = WF(P("loaded"))
    tS9 = tShot - 0.42                                  # silence hit starts here

    # ===== 1 hook: sly + mischievous, a tense build (creeping bass -> banjo -> shuffle -> whistle -> tremolo bed)
    b.cue(0.0, "1 hook: sly creeping upright bass (A minor, 100 bpm), then banjo plucks, brush shuffle, whistle; tremolo bed builds the tension")
    caper(b, 0.0, 0.0, WF(P("one bandit")), 100, MIN, bass="pedal", banjo=None, drums=None, vel=0.9)
    caper(b, 0.0, WF(P("one bandit")), WF(P("and never fired")), 100, MIN, bass="walk", banjo="light", drums=None, vel=0.9)
    b.cue(WF(P("and never fired")), "build: shuffle snare + kick join the walking bass and banjo")
    caper(b, 0.0, WF(P("and never fired")), tPoem, 100, MIN, bass="walk", banjo="full", drums="shuf", vel=0.95)
    b.cue(WF(P("He'd step out")), "sly whistle motif enters (Bart steps out of the bushes)")
    loop_whistle(b, WF(P("He'd step out")), tPoem, 100, SLY)
    chord_strings(b, WF(P("a shotgun in")), [33, 40, 45, 52], tPoem - WF(P("a shotgun in")) + 0.1, 0.20, att=3.2, rel=0.25, bright=1100, name="trem1", trem=7.0, depth=0.55)
    b.cue(tSingle, "wry plunk on 'a single shot': rim tap + low pluck")
    snare(b, tSingle, 0.55, name="snr", tune=1.3)
    b.add("banjo", I.pluck(F(40), 0.5, R(), 0.6, 0.6), tSingle, -0.2)
    b.gates += [("trem1", tPoem + 0.05, 999)]

    # ===== 2 "He even left poems": cheeky, bouncy oom-pah + whistle + celesta
    b.cue(tPoem, "2 'Bart would leave a poem': CHEEKY bouncy oom-pah (A major, 116 bpm), whistle + celesta twinkles")
    caper(b, tPoem, tPoem, tWells - 0.03, 116, MAJ, bass="oom", banjo="full", drums="snaps", vel=1.0, sw=0.1)
    loop_whistle(b, tPoem, tWells - 0.03, 116, CHEEKY)
    for k, m in enumerate((93, 97, 100, 97)):
        b.add("celesta", I.celesta(F(m), 0.5, R()), tPoem + 0.2 + k * 0.26, 0.4)
    b.cue(WF(P("Black Bart")), "plink on 'Black Bart' (signature card pops)")
    b.add("celesta", I.celesta(F(100), 0.6, R()), WF(P("Black Bart")), 0.3)
    b.add("celesta", I.celesta(F(104), 0.5, R()), WF(P("Black Bart")) + 0.12, 0.3)

    # ===== 3 "Wells Fargo was furious": angry brass stab, then a simmering low pulse
    b.cue(tWells, "3 'Wells Fargo was losing its mind': ANGRY BRASS STAB (Bb minor cluster), tuba + timpani + cymbal")
    brass_chord(b, tWells, [46, 53, 58, 61], 0.42, 0.95, "stab", name="stab", scoop=-30)
    b.add("brass", I.brass(F(34), 0.45, 0.9, R(), "tuba", scoop=-20), tWells)
    b.add("timp", I.timpani(F(34), 0.9, R(), dur=1.2), tWells, -0.2)
    b.add("cym", I.cymbal(0.5, R(), 1.8), tWells)
    b.cue(tFur, "second, bigger angry stab on 'mind' (fall-off) + boom")
    brass_chord(b, tFur, [46, 53, 59, 62, 65], 0.6, 1.0, "stab", name="stab", fall=2.0, scoop=-32)
    b.add("impact", boom(1.0, R(), 2.6), tFur)
    b.add("cym", I.cymbal(0.6, R(), 2.4), tFur)
    snare(b, tFur, 0.8, name="snr", tune=0.9)
    b.cue(tNobody, "simmering low pulse under 'Nobody had ever seen his face' (pedal bass, muted brass murmur, slow brush)")
    caper(b, tNobody, tNobody, t1883 - 0.03, 84, ANGRY, bass="pedal", banjo=None, drums=None, vel=1.0, bvel=0.9)
    for k in range(int((t1883 - tNobody) / (60 / 84 * 2)) + 1):
        tt_ = tNobody + k * 60 / 84 * 2
        if tt_ < t1883 - 0.2:
            b.add("brush", I.brush(0.4, R(), 0.5, True), tt_ + 0.3, 0.2)
    chord_strings(b, tNobody, [34, 41, 46], t1883 - tNobody, 0.22, att=1.0, rel=0.2, bright=800, name="pedal")

    # ===== 4 "Then, in 1883": tension, tremolo strings
    b.cue(t1883, "4 'Then, in 1883': TENSION: tremolo strings (low A + E, high b9 cluster), slow heartbeat, timpani roll into the robbery")
    chord_strings(b, t1883, [33, 40, 45, 52], tS9 - t1883 + 0.05, 0.38, att=1.4, rel=0.1, bright=1300, name="trem", trem=9.0, depth=0.7)
    chord_strings(b, t1883 + 0.6, [69, 70, 76], tS9 - t1883 - 0.5, 0.16, att=2.2, rel=0.1, bright=3000, name="trem", trem=10.5, depth=0.8)
    k, t = 0, t1883 + 0.3
    while t < tS9 - 0.2:
        u = (t - t1883) / (tS9 - t1883)
        b.add("timp", I.timpani(F(33), (0.25 + 0.4 * u) * 0.9, R(), dur=0.6), t, -0.2)
        t += 0.95 - 0.5 * u
    timp_roll(b, tRob + 0.15, tS9 - 0.02, 36, 0.2, 0.9, name="timp")

    # ===== 5 SILENCE HIT before "A shot rang out" (the rifle is SFX), then a pickup roll into the chase
    b.cue(tS9, "5 SILENCE HIT: all music cut dead (tails muted) before 'A shot rang out'; the rifle + ricochet carry the beat")
    b.mutes.append((tS9, tShot + 0.62))
    b.cue(tShot + 0.62, "pickup: snare roll + low pluck accelerate into the chase")
    for (ts, v) in I.snare_roll(tShot + 0.7, tRan - 0.02, 0.15, 0.85, R(), rate=22):
        snare(b, ts, v * 0.8, name="roll", tune=1.1)
    for k in range(4):
        b.add("bass", I.upright(F(45 if k % 2 == 0 else 52), 0.12, 0.8, R()), tShot + 0.68 + k * 0.13, -0.1)

    # ===== 6 "Bart ran": frantic chase
    b.cue(tRan, "6 'Bart ran': FRANTIC CHASE (164 bpm gallop: galloping snare, driving bass, banjo chug, fast whistle riff, brass jabs)")
    tChE = tHk - 0.02
    caper(b, tRan, tRan, tChE, 164, CHASE, bass="drive", banjo="chug", drums="gallop", vel=1.05)
    loop_whistle(b, tRan, tChE, 164, CHASEL, span=4)
    for k in range(3):
        tt_ = tRan + 0.1 + k * 0.73
        if tt_ < tChE - 0.15:
            b.add("mt", I.muted_tpt(F(69 + (k % 2) * 3), 0.16, 0.75, R(), scoop=-30), tt_ + 0.5 * 0.366, 0.2)
    b.add("cym", I.cymbal(0.4, R(), 1.2), tRan)
    b.cue(tHk, "chase stalls on 'and dropped his handkerchief': falling music-box tinkle + sad wah")
    for k, m in enumerate((100, 96, 91, 88, 84)):
        b.add("celesta", I.musicbox(F(m), 0.55 - 0.05 * k, R()), tHk - 0.05 + k * 0.13, 0.3)
    b.add("mt", I.muted_tpt(F(64), 0.5, 0.55, R(), scoop=-20, fall=2.5, wah=[(0.0, 0.2), (0.25, 0.45)]), tHk + 0.05, -0.1)

    # ===== 7 "On it was a tiny laundry mark": curious celesta + pizz
    b.cue(tOn, "7 'On the corner was a tiny laundry mark': curious: pizz bass, celesta + banjo tip-toe, snaps")
    caper(b, tOn, tOn, tDet - 0.03, 92, MIN, bass="pedal", banjo="light", drums="snaps", vel=0.85)
    for bo, m in ((0, 88), (1, 91), (1.5, 88), (2.5, 84), (4, 88), (5, 91), (5.5, 93), (6.5, 91)):
        b.add("celesta", I.celesta(F(m), 0.45, R()), tOn + bo * 60 / 92, 0.25)
    b.cue(tFox, "accent on 'F.O.X.7': celesta ping + low pluck")
    b.add("celesta", I.celesta(F(96), 0.7, R()), tFox, 0.2)
    b.add("celesta", I.celesta(F(100), 0.6, R()), tFox + 0.14, 0.2)
    b.add("banjo", I.pluck(F(45), 0.6, R(), 0.6, 0.6), tFox, -0.2)

    # ===== 8 detective montage: driving investigative groove with accelerating ticks
    b.cue(tDet, "8 'So a detective went to every laundry': DRIVING INVESTIGATIVE GROOVE (128 bpm, driving bass, banjo chug, backbeat, hats); the counter ticks are SFX")
    tGe = tIt - 0.03
    caper(b, tDet, tDet, tGe, 128, MIN, bass="drive", banjo="chug", drums="backbeat", hat=True, vel=1.0)
    nT, t0k, t1k = 26, tDet + 0.08, tNin + 0.12
    b.add("celesta", I.celesta(F(100), 0.55, R()), t1k + 0.05, 0.3)
    b.cue(tClerk, "'until one clerk': groove tightens: whistle riff + rising bass")
    loop_whistle(b, tClerk, tGe, 128, [(0, .5, 76, .7), (.5, .5, 79, .7), (1, 1, 81, .75), (2, .5, 79, .7), (2.5, .5, 76, .7), (3, 1, 74, .75)], span=4)
    b.cue(tRecog, "'Oh, that's Mister Bolton's': snare roll + rising strings riser into the reveal")
    for (ts, v) in I.snare_roll(tRecog, tCh - 0.03, 0.15, 0.95, R(), rate=26):
        snare(b, ts, v * 0.85, name="roll", tune=1.1)
    chord_strings(b, tRecog - 0.1, [57, 64, 69], tCh - tRecog + 0.1, 0.2, att=0.9, rel=0.05, bright=2800, name="riser", shape=(0.3, 1.0))
    timp_roll(b, tRecog + 0.2, tCh - 0.03, 40, 0.2, 0.9)
    b.gates += [(n, tGe, tCh - 0.01) for n in ("bass", "strum", "banjo", "brush", "snr", "kick", "hat", "whistle", "tick", "celesta")]

    # ===== 9 reveal sting on "Charles Bolton", then dapper gentleman groove
    b.cue(tCh, "9 'Charles' REVEAL STING: brass hit + timpani + cymbal + boom; 'Bolton' second hit")
    brass_chord(b, tCh, [45, 52, 57, 61, 64], 0.5, 1.0, "horn", name="brass", scoop=-24)
    b.add("impact", boom(0.9, R(), 2.4), tCh)
    b.add("cym", I.cymbal(0.55, R(), 2.0), tCh)
    b.add("timp", I.timpani(F(33), 1.0, R(), dur=1.4), tCh, -0.2)
    brass_chord(b, tBol, [46, 53, 58, 62, 65], 0.8, 1.0, "horn", name="brass", scoop=-24)
    b.add("cym", I.cymbal(0.5, R(), 2.4), tBol)
    snare(b, tBol, 0.9, name="snr", tune=0.9)
    b.cue(tQuiet, "'A quiet, well-dressed gentleman': DAPPER oom-pah (A major, 112 bpm) + jaunty whistle")
    caper(b, tQuiet, tQuiet, tMost - 0.03, 112, MAJ, bass="oom", banjo="full", drums="snaps", vel=0.95, sw=0.1)
    loop_whistle(b, tQuiet, tMost - 0.03, 112, DAPPER)

    # ===== "The most wanted bandit": tension rises (pedal, snare roll, crescendo)
    b.cue(tMost, "'The most wanted bandit in California...': suspense build (chromatic pizz bass, snare roll, brass crescendo) to the hit")
    caper(b, tMost, tMost, tWas - 0.02, 104, MIN, bass="walk", banjo=None, drums=None, vel=1.0)
    chord_strings(b, tMost, [45, 52, 57], tCaught - tMost + 0.05, 0.28, att=1.8, rel=0.05, bright=1700, name="riser", trem=8.0, depth=0.5, shape=(0.4, 1.0))
    for (ts, v) in I.snare_roll(tMost + 0.9, tCaught - 0.02, 0.12, 0.8, R(), rate=18):
        snare(b, ts, v * 0.7, name="roll", tune=1.1)
    b.gates += [("roll", tCaught - 0.01, tCaught + 9), ("riser", tCaught - 0.01, tCaught + 9)]

    # ===== 10 comic triumphant hit on "caught by his own laundry"
    b.cue(tCaught, "10 'was caught by his own laundry': COMIC TRIUMPHANT HIT: major brass fanfare + cymbal + timpani + glockenspiel run + oom-pah march")
    brass_chord(b, tCaught, [45, 52, 57, 61, 64], 0.55, 1.0, "horn", name="brass", scoop=-22)
    b.add("brass", I.brass(F(33), 0.5, 0.95, R(), "tuba", scoop=-18), tCaught)
    b.add("cym", I.cymbal(0.7, R(), 2.6), tCaught)
    b.add("timp", I.timpani(F(45), 1.0, R(), dur=1.4), tCaught, -0.2)
    for k, m in enumerate((88, 93, 97, 100, 105)):
        b.add("glock", I.glock(F(m), 0.6, R()), tCaught + 0.05 + k * 0.075, 0.3)
    caper(b, tCaught, tCaught + 0.55, tAnd - 0.03, 120, MAJ, bass="oom", banjo="full", drums="backbeat", vel=1.0, sw=0.08)
    loop_whistle(b, tCaught + 0.6, tAnd - 0.03, 120, TRI, span=4)
    b.gates += [("cym", tAnd - 0.01, tLoad - 0.01)]

    # ===== 11 wry ending
    b.cue(tAnd, "11 'And that shotgun...': WRY: sly groove returns (slow pizz bass, snaps, low whistle)")
    caper(b, tAnd, tAnd, tNever - 0.03, 92, MIN, bass="walk", banjo="light", drums="snaps", vel=0.9)
    loop_whistle(b, tAnd, tNever - 0.03, 92, WRY, span=8, p=-0.15)
    b.cue(tSw, "'Bart swore': groove thins to bass + a creeping banjo")
    b.cue(tNever, "'never even loaded': groove stops, one low banjo plunk")
    b.add("banjo", I.pluck(F(45), 0.55, R(), 0.5, 0.7), tNever, -0.2)
    b.add("mt", I.muted_tpt(F(69), 0.16, 0.5, R(), scoop=-25), tNever + 0.28, 0.1)
    b.gates += [(n, tNever - 0.01, tLoad - 0.01) for n in ("bass", "strum", "snap", "whistle", "brush", "snr", "banjo")]
    b.cue(tLoad, "12 FINAL WRY STING on 'loaded': low pizz + banjo chord + rim/kick 'ba-dum' + cymbal + falling muted-trumpet wah, held to the last sample")
    b.add("bass", I.upright(F(33), DUR - tLoad + 0.1, 0.95, R()), tLoad, -0.1)
    for si, m in enumerate((57, 60, 64, 69)):
        b.add("sting", I.pluck(F(m), 0.6, R(), DUR - tLoad + 0.1, 0.9, 0.12), tLoad + 0.012 * si, 0.3)
    snare(b, tLoad, 0.9, name="snr", tune=1.2)
    b.add("kick", I.kick_soft(0.9, R(), 56.0), tLoad)
    b.add("cym", I.cymbal(0.45, R(), DUR - tLoad + 0.1, 0.6), tLoad + 0.02)
    b.add("mt", I.muted_tpt(F(76), DUR - tLoad - 0.05, 0.7, R(), scoop=-35, fall=3.0, wah=[(0.0, 0.14), (0.2, 0.34)]), tLoad, 0.1)
    return b


GAIN = {"bass": 3.0, "banjo": 1.0, "strum": 1.0, "snr": -4.0, "brush": -2.0, "kick": 0.0, "hat": -4.0, "snap": -2.0, "whistle": 2.0, "celesta": 0.0,
        "trem": -2.0, "pedal": -2.0, "stab": -4.0, "brass": -3.0, "horn": -3.0, "timp": -5.0, "impact": -4.0, "cym": -8.0, "roll": -6.0, "riser": -3.0,
        "tick": -3.0, "mt": -2.0, "glock": -3.0, "sting": -1.0}
DRY = ("bass", "banjo", "strum", "snr", "brush", "kick", "hat", "snap", "tick", "roll", "whistle")


def gate_curve(t_off, t_end=None):
    t = np.arange(N) / SR
    c = np.clip((t_off + 0.015 - t) / 0.015, 0, 1)
    if t_end is not None:
        c = np.maximum(c, np.clip((t - t_end) / 0.01, 0, 1))
    return c


def mute_curve(b):
    t = np.arange(N) / SR
    c = np.ones(N)
    for a, e in b.mutes:
        c *= 1 - np.clip((t - a) / 0.012, 0, 1) * np.clip((e - t) / 0.06, 0, 1)
    return c


def render(b, ref=-20.0):
    hall = make_ir(1.3, 7, pre=0.014, hf=1.2)
    dry = np.zeros((2, N))
    wet = np.zeros(N)
    levels = {}
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        for g in b.gates:
            if k == g[0]:
                x = x * gate_curve(g[1], g[2] if len(g) > 2 else None)[None, :]
        levels[k] = round(integrated(x), 1)
        x = x * dbg(GAIN.get(k, 0.0))
        dry += x
        wet += (0.07 if k in DRY else 0.22) * x.mean(0)
    out = dry + 0.9 * convolve_st(wet, hall)[:, :N]
    out = out * mute_curve(b)[None, :]
    return hp(out, 28, 2), levels

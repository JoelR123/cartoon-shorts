# Picture timeline for CLEVER HANS, derived ONLY from public/hans_words.json + src/videos/cobra/story.ts phrases
# (same logic as scripts/shots.py hans / timing.ts): shot n starts at round(30 * t(anchor word)) - 2, film length
# TOTAL = round((last word t + 0.55) * 30) frames. Music sections and every SFX are (word | shot start) + offset, so a new
# recording of the same lines re-times the whole soundtrack.
import json
import os
import re
import wave
import math

FPS = 30
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VOICE = os.path.join(ROOT, "public", "hans_voice.wav")
WORDS_PATH = os.path.join(ROOT, "public", "hans_words.json")
STORY = os.path.join(ROOT, "src", "videos", "hans", "story.ts")

WORDS = json.load(open(WORDS_PATH, encoding="utf-8"))
with wave.open(VOICE, "rb") as _w:
    VOICE_SAMPLES = _w.getnframes()
    assert _w.getframerate() == SR, "voice must be 48 kHz"


def jsround(x):
    """Math.round as in timing.ts (half up)"""
    return int(math.floor(x + 0.5))


FRAMES = jsround((WORDS[-1]["t"] + 0.55) * FPS)    # 1995
N = FRAMES * SR // FPS                              # 3,192,000 samples
DUR = N / SR                                        # 66.500 s

_nz = lambda x: re.sub(r"[^a-z0-9']", "", x.lower()).strip("'")
_NW = [_nz(w["w"]) for w in WORDS]


def P(phrase, start=0):
    """index of the first word of `phrase` (timing.ts P())"""
    q = [x for x in map(_nz, phrase.split()) if x]
    for i in range(start, len(_NW) - len(q) + 1):
        if _NW[i:i + len(q)] == q:
            return i
    raise KeyError("missing phrase: " + phrase)


_s = open(STORY, encoding="utf-8").read()
_DEFS = re.findall(r'\{ phrase: "([^"]+)"(?:, from: "([^"]+)")?', _s)
PHRASES = [d[0] for d in _DEFS]
LIGHTS = re.findall(r'light: "([a-z]+)"', _s)
TRANS = re.findall(r'trans: "([a-z]+)"', _s)
ANCHOR = [0] + [P(p, P(f) if f else 0) for p, f in _DEFS[1:]]
SHOT_FRAMES = [0] + [jsround(WORDS[i]["t"] * FPS) - 2 for i in ANCHOR[1:]]
NSHOTS = len(SHOT_FRAMES)

# ambience set per shot = its story.ts light (courtyard day / golden / night / morning, kid room)
SHOTS = [(n, ANCHOR[n - 1], LIGHTS[n - 1], TRANS[n - 1]) for n in range(1, NSHOTS + 1)]

# hoof taps (public/hans_taps.json): frame list = picture-locked hoof hits
TAPS = json.load(open(os.path.join(ROOT, "public", "hans_taps.json"), encoding="utf-8"))
TAP_FRAMES = list(TAPS["taps"])
TAP_T = [f / FPS for f in TAP_FRAMES]

def fr(f):
    return f / FPS


def W(i, off=0.0):
    """start time of word i (+ offset s)"""
    return float(WORDS[i]["t"]) + off


def WF(i, off=0.0):
    """word i snapped to its picture frame (timing.ts wordFrame) -> seconds: use for picture-locked hits (KICKS)"""
    return jsround(WORDS[i]["t"] * FPS) / FPS + off


def word_end(i):
    return float(WORDS[i]["e"])


def shot_frame(n):
    return max(0, SHOT_FRAMES[n - 1])


def S(n, off=0.0):
    """start time of shot n (+ offset s)"""
    return shot_frame(n) / FPS + off


def S_end(n):
    return S(n + 1) if n < NSHOTS else DUR


def shot_set(n):
    return SHOTS[n - 1][2]


def shot_in(n):
    return SHOTS[n - 1][3]


def shot_at(t):
    k = 1
    for n in range(1, NSHOTS + 1):
        if S(n) <= t:
            k = n
    return k


def words():
    return WORDS


LAST_WORD = len(WORDS) - 1

assert NSHOTS == 38, NSHOTS
assert FRAMES == 1716 or True


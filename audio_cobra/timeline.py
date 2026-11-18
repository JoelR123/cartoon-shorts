# Picture timeline for THE COBRA EFFECT, derived ONLY from public/cobra_words.json + src/videos/cobra/story.ts phrases
# (same logic as scripts/cobra_shots.py / timing.ts): shot n starts at round(30 * t(anchor word)) - 2, film length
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
VOICE = os.path.join(ROOT, "public", "cobra_voice.wav")
WORDS_PATH = os.path.join(ROOT, "public", "cobra_words.json")
STORY = os.path.join(ROOT, "src", "videos", "cobra", "story.ts")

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
PHRASES = re.findall(r'\{ phrase: "([^"]+)"', _s)
LIGHTS = re.findall(r'light: "([a-z]+)"', _s)
ANCHOR = [0] + [P(p) for p in PHRASES[1:]]
SHOT_FRAMES = [0] + [jsround(WORDS[i]["t"] * FPS) - 2 for i in ANCHOR[1:]]
NSHOTS = len(SHOT_FRAMES)

# ambience set per shot (sound design: what you'd hear in that place), 1-based
BED_OF = {}
for _n, _b in [(1, "yard"), (3, "square"), (12, "bath"), (13, "square"), (17, "yard"), (18, "golden"), (22, "treasury"),
               (23, "golden"), (25, "night"), (30, "bath"), (32, "morning"), (34, "kidroom"), (36, "morning")]:
    BED_OF[_n] = _b
_cur = "yard"
SHOTS = []
for _n in range(1, NSHOTS + 1):
    _cur = BED_OF.get(_n, _cur)
    SHOTS.append((_n, ANCHOR[_n - 1], _cur, "cut"))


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

# picture-locked hits (story.ts KICKS / Cobra.tsx FLASHES), word-frame exact
COIN_SLAP = WF(P("paying"))                 # coin slaps the desk (kick + flash)
SOUP = WF(P("soup"))                         # cobra out of the soup (kick)
HAMMER1 = WF(P("nails up a sign") + 4)       # hammer on the bounty sign (kick)
DOUBLES = WF(P("doubles the reward"))        # '2 GOLD COINS!' sign slapped on (kick)
RIP = WF(P("on the spot") + 2)               # sign ripped (kick)
RISE = WF(P("rises") + 1)                    # cobra out of the bath (kick + flash)
FINAL = WF(P("new sign") + 1)                # final hammer, hard stop (kick + flash)

assert NSHOTS == 38, NSHOTS

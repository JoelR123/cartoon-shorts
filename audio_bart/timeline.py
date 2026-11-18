# Picture timeline for BLACK BART v2, derived ONLY from public/bart_words.json + src/videos/bart/story.ts + props.ts:
#  - FRAMES = round((last word t + 0.55) * 30)   (timing.ts TOTAL)
#  - shot n starts at round(30 * t(anchor word)) - 2 (shot 1 at 0); set / light / trans read per story.ts shot block
#  - BEATS = props.ts BEATS table, parsed from its w("phrase", off) calls: frame = wordFrame(P(phrase)) + off
# Every music section and SFX is (word | beat | shot) + offset, so a new take / new shot list re-times the whole soundtrack.
# Nothing here asserts a shot count: story.ts is re-read at build time.
import json
import os
import re
import wave
import math

FPS = 30
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VOICE = os.path.join(ROOT, "public", "bart_voice.wav")
WORDS_PATH = os.path.join(ROOT, "public", "bart_words.json")
STORY = os.path.join(ROOT, "src", "videos", "bart", "story.ts")
PROPS = os.path.join(ROOT, "src", "videos", "bart", "props.ts")

WORDS = json.load(open(WORDS_PATH, encoding="utf-8"))
with wave.open(VOICE, "rb") as _w:
    VOICE_SAMPLES = _w.getnframes()
    assert _w.getframerate() == SR, "voice must be 48 kHz"


def jsround(x):
    """Math.round as in timing.ts (half up)"""
    return int(math.floor(x + 0.5))


FRAMES = jsround((WORDS[-1]["t"] + 0.55) * FPS)
N = FRAMES * SR // FPS
DUR = N / SR

_nz = lambda x: re.sub(r"[^a-z0-9']", "", x.lower()).strip("'")
_NW = [_nz(w["w"]) for w in WORDS]


def P(phrase, start=0):
    """index of the first word of `phrase` (timing.ts P())"""
    q = [x for x in map(_nz, phrase.split()) if x]
    for i in range(start, len(_NW) - len(q) + 1):
        if _NW[i:i + len(q)] == q:
            return i
    raise KeyError("missing phrase: " + phrase)


def word_frame(i):
    return jsround(WORDS[max(0, min(len(WORDS) - 1, i))]["t"] * FPS)


def fr(f):
    return f / FPS


def W(i, off=0.0):
    """start time of word i (+ offset s)"""
    return float(WORDS[i]["t"]) + off


def WF(i, off=0.0):
    """word i snapped to its picture frame (timing.ts wordFrame) -> seconds"""
    return word_frame(i) / FPS + off


def word_end(i):
    return float(WORDS[i]["e"])


# ---------------------------------------------------------------- BEATS (props.ts)
_p = open(PROPS, encoding="utf-8").read()
_bm = re.search(r"export const BEATS\s*=\s*\{(.*?)\n\};", _p, re.S)
assert _bm, "props.ts: BEATS table not found"
BEATS = {}
for name, phrase, off in re.findall(r'(\w+)\s*:\s*w\(\s*"([^"]+)"\s*(?:,\s*(-?\d+(?:\.\d+)?)\s*)?\)', _bm.group(1)):
    BEATS[name] = word_frame(P(phrase)) + (float(off) if off else 0.0)


def B(name, off=0.0):
    """time (s) of props.ts BEATS[name] (+ offset s): the frame the picture lands that action"""
    return BEATS[name] / FPS + off


# ---------------------------------------------------------------- shots (story.ts)
_s = open(STORY, encoding="utf-8").read()
_blocks = [m for m in re.finditer(r'\bphrase:\s*"([^"]+)"', _s)]
_starts = [_s.rfind("{", 0, m.start()) for m in _blocks]
_DEFS = []
for k, m in enumerate(_blocks):
    body = _s[_starts[k]: _starts[k + 1] if k + 1 < len(_blocks) else len(_s)]
    g = lambda key: (re.search(key + r':\s*"([^"]+)"', body) or [None, None])[1]
    _DEFS.append(dict(phrase=m.group(1), frm=g("from"), set=g("set"), light=g("light") or "", trans=g("trans") or "cut"))

# word-keyed fallback, used only if story.ts can't be resolved against this take (it is being rewritten)
_FALLBACK = [("For eight years", "road", "golden"), ("Wells Fargo was", "city", "golden"), ("Then in 1883", "road", "golden"),
             ("On the corner", "laundry", "interior"), ("So a detective", "city", "golden"), ("Until one clerk", "laundry", "interior"),
             ("Charles Bolton.", "city", "golden"), ("And that shotgun", "road", "golden")]

STORY_OK = True
try:
    ANCHOR = [0]
    for d in _DEFS[1:]:
        ANCHOR.append(P(d["phrase"], P(d["frm"]) if d["frm"] else 0))
    assert len(_DEFS) >= 2 and all(d["set"] for d in _DEFS)
    SHOTDEFS = _DEFS
except (KeyError, AssertionError) as e:
    STORY_OK = False
    print(f"[timeline] WARNING: story.ts does not resolve against bart_words.json ({e}); using the word-keyed set fallback")
    SHOTDEFS = [dict(phrase=p, frm=None, set=s, light=l, trans="cut") for p, s, l in _FALLBACK]
    ANCHOR = [0] + [P(d["phrase"]) for d in SHOTDEFS[1:]]

SHOT_FRAMES = [0] + [word_frame(i) - 2 for i in ANCHOR[1:]]
NSHOTS = len(SHOT_FRAMES)
SETS = [d["set"] for d in SHOTDEFS]
LIGHTS = [d["light"] for d in SHOTDEFS]
TRANS = [d["trans"] for d in SHOTDEFS]
SHOTS = [(n, ANCHOR[n - 1], SETS[n - 1], TRANS[n - 1]) for n in range(1, NSHOTS + 1)]


def shot_frame(n):
    return max(0, SHOT_FRAMES[n - 1])


def S(n, off=0.0):
    """start time of shot n (+ offset s)"""
    return shot_frame(n) / FPS + off


def S_end(n):
    return S(n + 1) if n < NSHOTS else DUR


def shot_set(n):
    return SETS[n - 1]


def shot_in(n):
    return TRANS[n - 1]


def shot_at(t):
    k = 1
    for n in range(1, NSHOTS + 1):
        if S(n) <= t:
            k = n
    return k


def set_at(t):
    return SETS[shot_at(t) - 1]


def shot_key(n):
    return SETS[n - 1] + ("_" + LIGHTS[n - 1] if LIGHTS[n - 1] else "")


def words():
    return WORDS


LAST_WORD = len(WORDS) - 1

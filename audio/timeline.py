# Picture timeline for MINCEMEAT, derived ONLY from voice/words.json + the voice length (SPEC.md shot table).
# Nothing here is hard-coded seconds: shot n starts 2 frames before its anchor word (frame-rounded), music sections and
# every SFX are (word index | shot start) + offset, so a new recording of the same lines re-times the whole soundtrack.
import json
import os
import wave

FPS = 30
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VOICE = os.path.join(ROOT, "voice", "voice.wav")
WORDS_PATH = os.path.join(ROOT, "voice", "words.json")

WORDS = json.load(open(WORDS_PATH, encoding="utf-8"))
with wave.open(VOICE, "rb") as _w:
    VOICE_SAMPLES = _w.getnframes()
    assert _w.getframerate() == SR, "voice must be 48 kHz"
FRAMES = int(round(VOICE_SAMPLES / SR * FPS))       # 1980 for the scratch voice
N = FRAMES * SR // FPS                              # 3,168,000 samples
DUR = N / SR                                        # 66.000 s


def fr(f):
    return f / FPS


# (shot, anchor word index, set, transition in)   -- SPEC.md shot table
SHOTS = [
    (1, 0, "morgue", "start"), (2, 6, "morgue", "cut"), (3, 8, "sea", "cut"), (4, 13, "warroom", "dissolve"),
    (5, 24, "enemyhq", "dissolve"), (6, 32, "office", "dissolve"), (7, 39, "office", "cut"), (8, 44, "office", "dissolve"),
    (9, 52, "london", "dissolve"), (10, 62, "morgue", "dissolve"), (11, 75, "morgue", "cut"), (12, 80, "desk", "dissolve"),
    (13, 90, "desk", "cut"), (14, 93, "desk", "dissolve"), (15, 99, "desk", "cut"), (16, 102, "desk", "cut"),
    (17, 107, "desk", "cut"), (18, 119, "morgue", "dissolve"), (19, 128, "warroom", "dissolve"), (20, 139, "office", "cut"),
    (21, 147, "sea", "dissolve"), (22, 151, "sea", "dissolve"), (23, 159, "beach", "dissolve"), (24, 167, "beach", "cut"),
    (25, 170, "spainoffice", "dissolve"), (26, 180, "lab", "dissolve"), (27, 184, "lab", "cut"), (28, 191, "enemyhq", "dissolve"),
    (29, 201, "enemyhq", "cut"), (30, 205, "park", "dissolve"), (31, 215, "park", "cut"), (32, 224, "greece", "dissolve"),
    (33, 231, "sicily", "dissolve"), (34, 239, "cemetery", "dissolve"), (35, 249, "cemetery", "cut"),
]
XFADE_FRAMES = 9


def W(i, off=0.0):
    """start time of word i (+ offset s)"""
    return float(WORDS[i]["t"]) + off


def word_end(i):
    """estimated end of word i: next word start (minus a hair) or a length-based guess, whichever is earlier"""
    t = W(i)
    guess = t + 0.12 + 0.062 * len(WORDS[i]["w"].strip(".,?!:;"))
    if i + 1 < len(WORDS):
        return min(W(i + 1) - 0.02, guess)
    return guess


def shot_frame(n):
    if n == 1:
        return 0
    return max(0, int(round(W(SHOTS[n - 1][1]) * FPS)) - 2)


def S(n, off=0.0):
    """start time of shot n (+ offset s)"""
    return shot_frame(n) / FPS + off


def S_end(n):
    return S(n + 1) if n < len(SHOTS) else DUR


def shot_set(n):
    return SHOTS[n - 1][2]


def shot_in(n):
    return SHOTS[n - 1][3]


def shot_at(t):
    k = 1
    for n in range(1, len(SHOTS) + 1):
        if S(n) <= t:
            k = n
    return k


def words():
    return WORDS


LAST_WORD = len(WORDS) - 1

# sync points the picture may want to hit (sound is placed exactly here)
STAMP = W(92)            # shot 13: rubber stamp lands on "Martin."
RING_SNAP = W(106)       # shot 16: ring box snaps shut on "ring."
CUFF_CLICK = W(127)      # shot 18: handcuff click on "belt."
SPIT = S(20, 0.08)       # shot 20: coffee spit on "Wait,"

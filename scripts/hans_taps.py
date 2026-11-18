# Hoof-tap schedule for CLEVER HANS, derived only from public/hans_words.json -> public/hans_taps.json
#   {"taps": [frame, ...], "count": [[from_frame, to_frame, first_count], ...]}
# The picture (hoof animation, tap counter badge) and the sound (hoof clops) both read this file.
# Re-run after any new voice take:  python scripts/hans_taps.py
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, "public", "hans_words.json")))
FPS = 30
nz = lambda x: re.sub(r"[^a-z0-9']", "", x.lower()).strip("'")
N = [nz(w["w"]) for w in W]
def P(ph, frm=0):
    q = [x for x in map(nz, ph.split()) if x]
    for i in range(frm, len(N) - len(q) + 1):
        if N[i:i + len(q)] == q: return i
    raise SystemExit("missing: " + ph)
t = lambda i: W[i]["t"]
e = lambda i: W[i].get("e", W[i + 1]["t"] if i + 1 < len(W) else W[i]["t"] + 0.4)
taps, count = [], []
def even(a, b, n, inclusive_end=False):
    """n taps evenly from a to b (s)"""
    out = []
    for k in range(n):
        u = (k + (1 if inclusive_end else 0.5)) / n
        out.append(a + (b - a) * u)
    return out

# hook: four quick taps under "He taught his horse to do math"
taps += even(t(P("taught")), e(P("math")), 4)
# "and he taps his hoof... five times": five taps between the end of "hoof" and "times"
a, b = e(P("hoof")), t(P("times"))
five = even(a - 0.1, b, 5, inclusive_end=True)
taps += five; count.append([round(five[0] * FPS) - 1, min(round((e(P("times")) + 0.6) * FPS), round(t(P("Fractions")) * FPS) - 3), 1])
# fractions / dates / spelling: three quick taps each
for w in ("Fractions", "Dates", "Spelling"):
    i = P(w); taps += even(t(i) + 0.05, e(i) + 0.25, 3)
# THE TEST: 10 taps per number word, continuing at that rate until "You see, Hans"
s0 = t(P("starts tapping") + 1)
marks = [s0, t(P("Ten")), t(P("twenty")), t(P("thirty"))]
test = []
for a, b in zip(marks, marks[1:]): test += even(a, b, 10, inclusive_end=True)
dt = (marks[-1] - marks[-2]) / 10
x, stop = marks[-1] + dt, t(P("You see, Hans"))
while x < stop - 0.05: test.append(x); x += dt; dt = max(0.11, dt * 0.95)  # speeds up: he just keeps going
taps += test; count.append([round(test[0] * FPS) - 1, round(stop * FPS), 1])
# "Every time his hoof got close ... relaxed ... And Hans stopped": taps at 3/s, last one just before "stopped"
a, b = t(P("Every time")), t(P("stopped"))
x = a
while x < b - 0.2: taps.append(x); x += 0.33
# the loop ending: three taps under "never got an answer wrong" (last line)
i = P("never got an answer wrong", P("back on tour"))
taps += even(t(i), e(i + 4), 3)
frames = sorted({round(s * FPS) for s in taps})
json.dump({"taps": frames, "count": count}, open(os.path.join(ROOT, "public", "hans_taps.json"), "w"))
print(len(frames), "taps; counters", count)

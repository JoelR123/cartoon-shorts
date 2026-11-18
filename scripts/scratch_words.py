# Placeholder word timings for the Cobra Effect until the ElevenLabs take exists.
# Reads the script (../cobra-effect-script.md), estimates word starts at ~3.75 words/s with pauses on punctuation,
# writes public/cobra_words.json as [{t, w, line}] (same shape the real transcript will be converted to).
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, "..", sys.argv[1] if len(sys.argv) > 1 else "cobra-effect-script.md"), encoding="utf-8").read()
paras = [p.strip() for p in src.split("\n\n") if p.strip() and not p.startswith("#")]
out, t = [], 0.0
for li, p in enumerate(paras):
    for tok in p.split():
        w = tok.strip()
        out.append({"t": round(t, 3), "w": w, "line": li})
        t += 0.235 + 0.025 * max(0, len(re.sub(r"\W", "", w)) - 5)
        if w.endswith("..."): t += 0.45
        elif w[-1] in ".?!\"": t += 0.32
        elif w[-1] in ",:;": t += 0.14
    t += 0.1
k = 64.0 / t  # placeholder pace: a ~64 s read, like the reference's 3.8 words/s
for o in out: o["t"] = round(o["t"] * k, 3)
t *= k
json.dump(out, open(os.path.join(ROOT, "public", sys.argv[2] if len(sys.argv) > 2 else "cobra_words.json"), "w"), indent=0)
print(len(out), "words, ends", round(t, 2), "s")

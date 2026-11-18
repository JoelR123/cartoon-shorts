# Build public/cobra_words.json from an ElevenLabs Scribe words.json of the ORIGINAL take, mapped through the
# pause-tightening + tempo map (vo_pauses.py), using the script's own tokens (same count/order) and line numbers.
#   python scripts/vo_words.py scribe_words.json map.json
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sw = json.load(open(sys.argv[1], encoding="utf-8"))
sw = sw.get("words", sw) if isinstance(sw, dict) else sw
sw = [w for w in sw if w.get("type", "word") == "word"]
pts = json.load(open(sys.argv[2]))["pts"]

def tmap(t):
    for (a0, b0), (a1, b1) in zip(pts, pts[1:]):
        if a0 <= t <= a1:
            return b0 + (t - a0) * ((b1 - b0) / (a1 - a0) if a1 > a0 else 0)
    return pts[-1][1] if t > pts[-1][0] else pts[0][1]

src = open(os.path.join(ROOT, "..", "cobra-effect-script.md"), encoding="utf-8").read()
paras = [p.strip() for p in src.split("\n\n") if p.strip() and not p.startswith("#")]
toks = [(w, li) for li, p in enumerate(paras) for w in p.split()]
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
assert len(toks) == len(sw), f"script {len(toks)} words vs transcript {len(sw)}"
bad = [(a[0], b["text"]) for a, b in zip(toks, sw) if norm(a[0]) != norm(b["text"])]
print("token mismatches:", bad[:10])
out = [{"t": round(tmap(b["start"]), 3), "e": round(tmap(b["end"]), 3), "w": a[0], "line": a[1]} for a, b in zip(toks, sw)]
json.dump(out, open(os.path.join(ROOT, "public", "cobra_words.json"), "w"), indent=0)
print(len(out), "words; first", out[0]["t"], "last start", out[-1]["t"], "end", out[-1]["e"])

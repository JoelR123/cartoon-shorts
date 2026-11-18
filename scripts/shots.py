# Print the cobra shot table (start frame, start s, length) from story.ts phrases + public/cobra_words.json.
import json, re, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILM = sys.argv[1] if len(sys.argv) > 1 else "cobra"
W = json.load(open(os.path.join(ROOT, "public", FILM + "_words.json")))
nz = lambda x: re.sub(r"[^a-z0-9']", "", x.lower()).strip("'")
N = [nz(w["w"]) for w in W]
def P(ph, frm=0):
    q = [x for x in map(nz, ph.split()) if x]
    for i in range(frm, len(N) - len(q) + 1):
        if N[i:i + len(q)] == q: return i
    raise SystemExit("missing phrase: " + ph)
s = open(os.path.join(ROOT, "src", "videos", FILM, "story.ts"), encoding="utf-8").read()
defs = re.findall(r'\{ phrase: "([^"]+)"(?:, from: "([^"]+)")?', s)
ph = [d[0] for d in defs]
light = re.findall(r'light: "([a-z]+)"', s)
st = [0] + [round(W[P(p, P(fr) if fr else 0)]["t"] * 30) - 2 for p, fr in defs[1:]]
tot = round((W[-1]["t"] + 0.55) * 30)
d = [(b - a) / 30 for a, b in zip(st, st[1:] + [tot])]
for k, (p, a, x) in enumerate(zip(ph, st, d)):
    print(f"{k + 1:2d} f{a:5d} {a / 30:5.2f}s {x:4.2f}s {light[k] if k < len(light) else '':9s} {p}")
print("total frames", tot, "=", tot / 30, "s; median shot", sorted(d)[len(d) // 2])

# Local forced alignment without a speech model: the script text is known, so split it at punctuation to match the
# speech segments found between pauses in the audio (dynamic programming on duration fit), then place words inside each
# segment in proportion to their spoken length.
#   python scripts/vo_align.py <script.md> <voice.wav> <out_words.json>
import json, re, subprocess, sys
import numpy as np
script, wav, out = sys.argv[1:4]
SR = 16000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
hop = 160; n = len(x) // hop
e = np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12); db = 20 * np.log10(e / e.max())
q = db < -42
# speech segments between silences >= 0.12 s
segs, i = [], 0
while i < n:
    if not q[i]:
        j = i
        while j < n:
            if q[j]:
                k = j
                while k < n and q[k]: k += 1
                if (k - j) * 0.01 >= 0.12: break
                j = k
            else: j += 1
        segs.append((i * 0.01, j * 0.01)); i = j
    else: i += 1
print("raw segments:", [round(b - a, 2) for a, b in segs])
segs = [s for s in segs if s[1] - s[0] >= 0.25]  # drop breaths / clicks
src = open(script, encoding="utf-8").read()
paras = [p.strip() for p in src.split("\n\n") if p.strip() and not p.startswith("#")]
toks = [(w, li) for li, p in enumerate(paras) for w in p.split()]
NUM = {"1904": "nineteen oh four", "1942": "nineteen forty two", "1945": "nineteen forty five", "2002": "two thousand two", "2016": "twenty sixteen", "1883": "eighteen eighty three", "FOX7": "eff oh ex seven", "PO8": "poet"}
def weight(w):
    b = re.sub(r"[^A-Za-z0-9]", "", w)
    b = NUM.get(b, b)
    return len(re.sub(r"[^a-z]", "", b.lower())) + 2.5
wts = np.array([weight(w) for w, _ in toks])
cand = [k + 1 for k, (w, _) in enumerate(toks[:-1]) if re.search(r"[.,?!:;\"]$|\.\.\.$", w)]  # break AFTER token k
S = len(segs); K = len(toks)
dur = np.array([b - a for a, b in segs]); rate = dur.sum() / wts.sum()
cw = np.concatenate([[0], np.cumsum(wts)])
pts = [0] + cand + [K]
# DP: f[s][j] = best cost covering segments 0..s-1 with the token boundary at pts[j]
INF = 1e18
f = np.full((S + 1, len(pts)), INF); bk = np.zeros((S + 1, len(pts)), int); f[0][0] = 0
for s in range(1, S + 1):
    for j in range(1, len(pts)):
        for i2 in range(j):
            if f[s - 1][i2] >= INF: continue
            w = cw[pts[j]] - cw[pts[i2]]
            c = f[s - 1][i2] + np.log(dur[s - 1] / (w * rate)) ** 2
            if c < f[s][j]: f[s][j] = c; bk[s][j] = i2
assert f[S][len(pts) - 1] < INF, "alignment failed"
bounds, j = [], len(pts) - 1
for s in range(S, 0, -1): i2 = bk[s][j]; bounds.append((pts[i2], pts[j])); j = i2
bounds.reverse()
outw = []
for (a, b), (t0, t1) in zip(bounds, segs):
    tot = cw[b] - cw[a]
    for k in range(a, b):
        ts = t0 + (t1 - t0) * (cw[k] - cw[a]) / tot; te = t0 + (t1 - t0) * (cw[k + 1] - cw[a]) / tot
        outw.append({"t": round(float(ts), 3), "e": round(float(te), 3), "w": toks[k][0], "line": toks[k][1]})
json.dump(outw, open(out, "w"), indent=0)
fit = [round(float(dur[s] / ((cw[b] - cw[a]) * rate)), 2) for s, (a, b) in enumerate(bounds)]
print(len(segs), "segments,", len(outw), "words; duration fit per segment:", fit)

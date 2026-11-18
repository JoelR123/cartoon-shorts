# Pause analysis + tightening for a narration take.
#   python scripts/vo_pauses.py analyze in.mp3
#   python scripts/vo_pauses.py tighten in.mp3 out.wav maxpause tempo map.json
# tighten: every silence longer than `maxpause` s is shortened to `maxpause` (keeping a 60 ms pad of the original edges),
# then the whole thing is time-stretched by `tempo` (ffmpeg atempo, pitch kept). map.json stores the piecewise-linear
# time map original -> output so word times from a transcript of the ORIGINAL can be mapped onto the output.
import sys, json, subprocess, numpy as np

SR = 48000
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def silences(x, thr_db=-42, min_len=0.12):
    hop = int(0.01 * SR); n = len(x) // hop
    e = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(e / (e.max() + 1e-12))
    quiet = db < thr_db
    out, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            if (j - i) * 0.01 >= min_len: out.append((i * 0.01, j * 0.01))
            i = j
        else: i += 1
    return out

cmd = sys.argv[1]
x = load(sys.argv[2]); dur = len(x) / SR
S = silences(x)
if cmd == "analyze":
    tot = sum(b - a for a, b in S)
    print(f"dur {dur:.2f}s  silences {len(S)}  total {tot:.2f}s")
    print("lengths:", " ".join(f"{b-a:.2f}" for a, b in S))
    sys.exit()

out, maxp, tempo, mapf = sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
pad = 0.06
segs, cur, pts = [], 0.0, [(0.0, 0.0)]
t_out = 0.0
for a, b in S:
    if a <= 0.001 or b >= dur - 0.001:  # leading / trailing silence: trim to pad
        keep_a, keep_b = (max(0, b - pad), b) if a <= 0.001 else (a, min(dur, a + pad))
        if a <= 0.001:
            cur = keep_a; pts = [(cur, 0.0)]
            continue
        segs.append((cur, keep_b)); t_out += keep_b - cur; pts.append((keep_b, t_out)); cur = dur
        break
    if b - a <= maxp: continue
    # keep [cur, a + maxp/2] and resume at b - maxp/2
    e1 = a + maxp / 2; s2 = b - maxp / 2
    segs.append((cur, e1)); t_out += e1 - cur; pts.append((e1, t_out)); pts.append((s2, t_out)); cur = s2
if cur < dur:
    segs.append((cur, dur)); t_out += dur - cur; pts.append((dur, t_out))
y = np.concatenate([x[int(a * SR):int(b * SR)] for a, b in segs])
# short crossfade-free join is fine at silence points; write and time-stretch
tmp = out + ".tmp.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=y.astype(np.float32).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"atempo={tempo}", "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", out])
import os; os.remove(tmp)
json.dump({"pts": [(a, b / tempo) for a, b in pts], "tempo": tempo}, open(mapf, "w"))
print(f"in {dur:.2f}s -> tightened {t_out:.2f}s -> out {t_out / tempo:.2f}s")

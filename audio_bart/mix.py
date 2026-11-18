# Final mix of BLACK BART: voice (gentle leveling + compression, so a new recording lands the same) + original score
# (ducked under speech by the voice's own envelope, per-section level rides) + synthesized SFX stem.
# Master: bus glue compressor, gain to -14 LUFS integrated, own 4x-oversampled look-ahead limiter (<= -1.8 dBTP),
# exactly FRAMES/30 s , 48 kHz stereo 24-bit, hard stop at the last sample.
import os
import time
import json
import subprocess
import numpy as np
from scipy import ndimage, signal
from dsp import (SR, ns, st, dbg, read_wav, write_wav, integrated, momentary, short_term, lra, true_peak, lp, hp, bp, shelf)
import timeline as T

HERE = T.HERE
ROOT = T.ROOT
N = T.N
TARGET_LUFS = -14.0
CEIL_DBTP = -1.5
MUSIC_LU = -2.5         # music (un-ducked) integrated level relative to the voice
DUCK_DB = -9.0           # extra dip while the voice is sounding (voice clearly on top, SFX room to breathe)
SFX_LU = -6.5            # SFX stem integrated level relative to the voice stem (-> about -20..-21 LUFS at mix gain)
SHELF = (5500.0, 2.5)    # master high shelf (Hz, dB) for crispness
# per-section music rides (dB), keyed to shots
RIDES = [("For eight years", 1.5), ("Then Bart would leave", 0.5), ("Wells Fargo was", 1.0), ("Then in 1883", 0.0), ("Bart ran", 1.5),
         ("dropped his", -1.0), ("On the corner", 0.0), ("So a detective", 1.0), ("Charles Bolton.", 0.5), ("caught by", 1.0), ("And that shotgun", -0.5)]
REPORT = [("1 hook + robbery", "For eight years"), ("2 poem", "Then Bart would leave"), ("3 city fury", "Wells Fargo was"), ("4 1883 + shot", "Then in 1883"),
          ("5 chase", "Bart ran"), ("6 laundry clue", "On the corner"), ("7 detective montage", "So a detective"), ("8 clerk", "Until one clerk"),
          ("9 gentleman + caught", "Charles Bolton."), ("10 wry end", "And that shotgun")]


def log(*a):
    print(f"[{time.strftime('%H:%M:%S')}]", *a, flush=True)


def lufs(x):
    v = integrated(x)
    return v if np.isfinite(v) else -99.0


# ================================================================ voice
def load_voice():
    x, sr = read_wav(T.VOICE)
    assert sr == SR, sr
    v = x[0] if x.shape[0] == 1 else x.mean(0)
    out = np.zeros(N)
    out[: min(N, len(v))] = v[:N]
    return out


def env_db(x, win):
    p = ndimage.uniform_filter1d(x * x, max(1, ns(win)), mode="nearest")
    return 10 * np.log10(p + 1e-12)


def one_pole_asym(x_db, att, rel, ctrl=1000):
    """smooth a (downsampled) dB curve with separate attack (falling gain) / release times"""
    step = SR // ctrl
    c = x_db[::step]
    ka, kr = 1 - np.exp(-1 / (att * ctrl)), 1 - np.exp(-1 / (rel * ctrl))
    out = np.empty_like(c)
    g = c[0]
    for i in range(len(c)):
        k = ka if c[i] < g else kr
        g += (c[i] - g) * k
        out[i] = g
    return np.interp(np.arange(len(x_db)), np.arange(len(c)) * step, out)


def process_voice(v):
    """HPF, slow leveler (phrase loudness to a common level, +-2 dB), then 2:1 compression above -18 dB below peak"""
    v = hp(v, 70, 2)
    act = env_db(v, 0.05) > env_db(v, 0.05).max() - 32
    lvl = env_db(v, 1.2)
    ref = np.median(lvl[act])
    gl = np.clip(ref - lvl, -2, 2)
    gl = np.where(act, gl, 0.0)
    gl = ndimage.uniform_filter1d(gl, ns(0.4), mode="nearest")
    v = v * dbg(gl)
    e = env_db(v, 0.02)
    thr = np.percentile(e[act], 75) - 4
    gr = np.minimum(0.0, (thr - e) * (1 - 1 / 2.0))
    gr = one_pole_asym(gr, 0.008, 0.15)
    v = v * dbg(gr)
    # peak control: plosives / consonant spikes limited to ~3 dB above the 99.5th percentile peak
    ceil = 20 * np.log10(np.percentile(np.abs(v[act]), 99.5)) + 3.0
    v, _ = limiter(st(v), ceil, look=0.002, rel=0.05)
    return v[0], act


# ================================================================ ducking
def duck_curve(v):
    e = env_db(v, 0.03)
    active = (e > e.max() - 35).astype(float)
    # merge tiny gaps (< 120 ms) so the music doesn't flutter between syllables
    active = ndimage.maximum_filter1d(active, ns(0.12), mode="nearest")
    d = DUCK_DB * active
    return one_pole_asym(d, 0.05, 0.38)


def ride_curve():
    t = np.arange(N) / SR
    c = np.zeros(N)
    for ph, db in RIDES:
        c[t >= T.WF(T.P(ph), -0.07)] = db
    return ndimage.uniform_filter1d(c, ns(0.3), mode="nearest")


# ================================================================ dynamics
def glue(x, thr_rel=-6.0, ratio=2.0, att=0.02, rel=0.3):
    """stereo-linked bus compressor on a short-window RMS"""
    m = x.mean(0)
    e = env_db(m, 0.05)
    act = e > e.max() - 40
    thr = np.percentile(e[act], 60) + thr_rel + 6
    gr = np.minimum(0.0, (thr - e) * (1 - 1 / ratio))
    gr = one_pole_asym(gr, att, rel)
    return x * dbg(gr)[None, :]


def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.08):
    """4x-oversampled peak detection, look-ahead min filter, release one-pole, centred smoothing -> gain curve"""
    c = dbg(ceil_db)
    n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    La = max(1, ns(look))
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    g2 = g1.copy()
    idx = np.flatnonzero(g1 < 1.0)
    if len(idx):
        kr = 1 - np.exp(-1 / (rel * SR))
        gap = ns(rel * 8)
        brk = np.flatnonzero(np.diff(idx) > gap)
        starts = np.concatenate([[idx[0]], idx[brk + 1]])
        ends = np.concatenate([idx[brk], [idx[-1]]])
        for a, b_ in zip(starts, ends):
            e = min(n, b_ + gap)
            seg = g1[a:e]
            out = np.empty(len(seg))
            g = 1.0
            for k in range(len(seg)):
                g = min(seg[k], g + (1 - g) * kr)
                out[k] = g
            g2[a:e] = out
    g3 = ndimage.uniform_filter1d(g2, 2 * La + 1, mode="nearest")
    g3 = np.minimum(g3, 1.0)
    return x * g3[None, :], g3


# ================================================================ checks
def ffmpeg_ebur(path):
    try:
        r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                           capture_output=True, text=True, timeout=300)
        txt = r.stderr
        i = txt.rfind("Summary:")
        if i < 0:
            return txt[-1500:]
        return "\n".join(l.rstrip() for l in txt[i:].splitlines() if l.strip())
    except Exception as e:  # noqa
        return f"ffmpeg check failed: {e}"


def band_frac(x, lo=150.0, hi=4000.0):
    m = x.mean(0)
    f, P = signal.welch(m, SR, nperseg=8192)
    return float(P[(f >= lo) & (f <= hi)].sum() / P[f >= 20].sum())


def silence_check(y):
    """quietest 100 ms window (dBFS RMS) and the RMS of the last 10 ms"""
    e = env_db(y.mean(0), 0.1)
    k = ns(0.05)
    return float(e[k:-k].min()), float(e.argmin() / SR), float(10 * np.log10(np.mean(y[:, -ns(0.01):] ** 2) + 1e-12))


def onset_count(s):
    """rough count of distinct SFX hits in the SFX stem: spectral-flux style onsets in 20 ms frames, >= 120 ms apart"""
    m = s.mean(0)
    hop = ns(0.01)
    fr = m[: len(m) // hop * hop].reshape(-1, hop)
    e = 10 * np.log10((fr ** 2).mean(1) + 1e-12)
    d = np.diff(e, prepend=e[0])
    sm = ndimage.maximum_filter1d(e, 30)
    peaks = np.flatnonzero((d > 6) & (e > np.percentile(e, 50)))
    out, last = [], -1e9
    for p in peaks:
        if p - last >= 12:
            out.append(p)
            last = p
    return len(out)


def section_table(gv, gm, gs, y):
    rows = []
    for k, (name, ph) in enumerate(REPORT):
        t0 = 0.0 if k == 0 else T.WF(T.P(ph), -0.07)
        t1 = T.DUR if k == len(REPORT) - 1 else T.WF(T.P(REPORT[k + 1][1]), -0.07)
        seg = slice(ns(t0), ns(t1))
        Lv, Lm, Ls, Lmix = lufs(gv[:, seg]), lufs(gm[:, seg]), lufs(gs[:, seg]), lufs(y[:, seg])
        m = y[:, seg].mean(0)
        f, P = signal.welch(m, SR, nperseg=4096)
        tot = P[f >= 20].sum()
        bands = [10 * np.log10(P[(f >= lo) & (f < hi)].sum() / tot + 1e-12) for lo, hi in ((20, 150), (150, 600), (600, 2500), (2500, 6000), (6000, 20000))]
        rows.append((name, t0, t1, Lv, Lm, Ls, Lmix, bands))
    return rows


# ================================================================ main
def main():
    t_start = time.time()
    log(f"timeline: {T.FRAMES} frames = {T.DUR:.3f} s, {N} samples; {len(T.WORDS)} words")
    v_raw = load_voice()
    v_mono, _ = process_voice(v_raw)
    v = st(v_mono)
    v_ref = integrated(v)
    log(f"voice: raw {integrated(st(v_raw)):.2f} LUFS LRA {lra(st(v_raw)):.1f} -> processed {v_ref:.2f} LUFS LRA {lra(v):.1f}")

    import music
    b = music.build()
    m_raw, levels = music.render(b, ref=-20.0)
    log("music rendered", f"{lufs(m_raw):.2f} LUFS", levels)
    m = m_raw * dbg(v_ref + MUSIC_LU - lufs(m_raw))
    m = m * dbg(duck_curve(v_mono) + ride_curve())[None, :]

    import sfx
    s_st, C = sfx.render(v_ref)
    s_st = s_st * dbg(v_ref + SFX_LU - lufs(s_st))  # SFX stem pinned relative to the voice (clearly audible, under the voice)
    log("sfx rendered", f"{lufs(s_st):.2f} LUFS, {sum(1 for c in C if c.kind == 'event')} events")

    mix0 = shelf(glue(v + m + s_st), SHELF[0], SHELF[1])
    G = TARGET_LUFS - lufs(mix0)
    for it in range(10):
        y, g3 = limiter(mix0 * dbg(G))
        L = lufs(y)
        log(f"master iter {it}: gain {G:+.2f} dB -> {L:.2f} LUFS, TP {true_peak(y):.2f} dBTP, max GR {-20 * np.log10(g3.min()):.2f} dB")
        if abs(L - TARGET_LUFS) < 0.02:
            break
        G += TARGET_LUFS - L
    k = 48                                         # 1 ms de-click on the very last sample only (hard stop, no fade-out)
    y[:, -k:] *= np.linspace(1, 0, k + 1)[:-1][None, :] ** 0.5
    assert y.shape == (2, N)
    gv, gm, gs = v * dbg(G), m * dbg(G), s_st * dbg(G)
    hf = lambda x: float(10 * np.log10(np.sum(np.abs(np.fft.rfft(x.mean(0)[: 1 << 21]) ** 2)[int((1 << 21) * 6000 / SR):]) / np.sum(np.abs(np.fft.rfft(x.mean(0)[: 1 << 21])) ** 2)))
    write_wav(os.path.join(HERE, "mix.wav"), y)
    write_wav(os.path.join(HERE, "stem_voice.wav"), gv)
    write_wav(os.path.join(HERE, "stem_music.wav"), gm)
    write_wav(os.path.join(HERE, "stem_sfx.wav"), gs)
    import shutil
    shutil.copyfile(os.path.join(HERE, "mix.wav"), os.path.join(ROOT, "public", "bart_mix.wav"))
    log("wrote mix.wav + stems")

    I, TP, LRA = lufs(y), true_peak(y), lra(y)
    Ev, Et = float(np.sum(gv ** 2)), float(np.sum((gv + gm + gs) ** 2))
    stats = dict(I=I, TP=TP, LRA=LRA, Mmax=float(np.max(momentary(y))), Smax=float(np.max(short_term(y))),
                 G=G, voice_share=Ev / Et, band=band_frac(y), voice_I=lufs(gv), music_I=lufs(gm), sfx_I=lufs(gs),
                 dur=y.shape[1] / SR, gr_max=float(-20 * np.log10(g3.min())))
    sil = silence_check(y)
    stats["quietest_100ms_dBFS"], stats["quietest_at"], stats["last10ms_dBFS"] = sil
    n_ev = sum(1 for c in C if c.kind == "event")
    stats["events"], stats["events_per_s"], stats["onsets"] = n_ev, n_ev / T.DUR, onset_count(gs)
    stats["onsets_per_s"] = stats["onsets"] / T.DUR
    stats["mix_onsets_per_s"] = onset_count(y) / T.DUR
    stats["hf_above_6k_dB"] = hf(y)
    stats["story_ok"], stats["shots"] = T.STORY_OK, T.NSHOTS
    rows = section_table(gv, gm, gs, y)
    eb = ffmpeg_ebur(os.path.join(HERE, "mix.wav"))
    log(json.dumps({k_: (round(v_, 3) if isinstance(v_, float) else v_) for k_, v_ in stats.items()}))
    for r in rows:
        log(f"{r[0]:<30} voice {r[3]:6.1f} music {r[4]:6.1f} sfx {r[5]:6.1f} mix {r[6]:6.1f} bands " + " ".join(f"{x:5.1f}" for x in r[7]))
    print(eb)
    write_cues(C, b, stats, rows, eb)
    log(f"done in {time.time() - t_start:.0f} s")
    return stats


def write_cues(C, b, s, rows, eb):
    L = []
    w = L.append
    w("# BLACK BART - soundtrack cue sheet")
    w("")
    w("Rebuild everything with `python audio_bart/build.py` (deterministic, seeded). All music and SFX are original, synthesized in "
      "numpy/scipy (`instruments.py`, `sfx_gen.py`, `foley.py`), placed by `music.py` / `sfx.py`, mixed by `mix.py`. "
      "Every time below is derived from `public/bart_words.json + src/videos/bart/story.ts + props.ts math` (W = word start, WF = word picture frame, S = shot start = 2 frames before its story.ts anchor word) "
      "- drop in a new voice + words.json of the same script and rebuild. SFX anchors `B:name` = props.ts BEATS (picture action frames).")
    w("")
    w("## Files")
    w("| file | content |")
    w("|---|---|")
    w(f"| `mix.wav` | final mix, 48 kHz stereo 24-bit, {N:,} samples = {T.DUR:.3f} s ({T.FRAMES} frames @ 30 fps) |")
    w("| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (pre bus compressor / limiter) |")
    w("")
    w("## Loudness")
    w(f"- Own BS.1770-4 meter: integrated **{s['I']:.1f} LUFS**, true peak **{s['TP']:.1f} dBTP**, LRA **{s['LRA']:.1f} LU**, "
      f"max momentary {s['Mmax']:.1f}, max short-term {s['Smax']:.1f}; limiter max GR {s['gr_max']:.1f} dB")
    w(f"- Stems (at mix gain): voice {s['voice_I']:.1f}, music {s['music_I']:.1f}, sfx {s['sfx_I']:.1f} LUFS. "
      f"Voice share of total energy {100 * s['voice_share']:.0f} %; mix energy in 150 Hz-4 kHz {100 * s['band']:.0f} %.")
    w(f"- No silence: quietest 100 ms window {s['quietest_100ms_dBFS']:.1f} dBFS (at {s['quietest_at']:.2f} s); "
      f"last 10 ms {s['last10ms_dBFS']:.1f} dBFS (hard stop, 1 ms de-click only)")
    w(f"- SFX: {s['events']} placed events = {s['events_per_s']:.2f} / s; onset detector: SFX stem {s['onsets_per_s']:.2f} / s, full mix {s['mix_onsets_per_s']:.2f} / s; "
      f"mix energy above 6 kHz {s['hf_above_6k_dB']:.1f} dB (master high shelf {SHELF[1]:+.1f} dB @ {SHELF[0]:.0f} Hz)")
    w(f"- Shots from story.ts: {s['shots']} (resolved against this take: {s['story_ok']})")
    w("")
    w("ffmpeg ebur128:")
    w("```")
    w(eb)
    w("```")
    w("")
    w("## Per section (LUFS at mix gain; bands = share of mix energy in dB: <150 | 150-600 | 600-2.5k | 2.5-6k | >6k Hz)")
    w("| section (shots) | time s | voice | music | sfx | mix | bands |")
    w("|---|---|---|---|---|---|---|")
    for r in rows:
        w(f"| {r[0]} | {r[1]:.2f}-{r[2]:.2f} | {r[3]:.1f} | {r[4]:.1f} | {r[5]:.1f} | {r[6]:.1f} | " + " / ".join(f"{x:.0f}" for x in r[7]) + " |")
    w("")
    w("## Shot starts (frame = round(30 * word start) - 2)")
    w("| shot | word | frame | time s | set | in |")
    w("|---|---|---|---|---|---|")
    for (n, wi, sset, tin) in T.SHOTS:
        w(f"| {n} | {wi} '{T.WORDS[wi]['w']}' | {T.shot_frame(n)} | {T.S(n):.2f} | {sset} | {tin} |")
    w("")
    w("## Music map (original score: sly caper groove -> cheeky poems -> angry brass stab -> tremolo tension -> silence + gunshot -> chase -> curious laundry -> detective groove + ticks -> reveal sting -> comic triumph -> wry final sting)")
    w(f"Music sits {MUSIC_LU:+.1f} LU vs the voice, dips {DUCK_DB:+.0f} dB while the voice sounds (keyed from the voice envelope), "
      "section rides (dB from word): " + ", ".join(f"'{a}' {d:+.1f}" for a, d in RIDES) + ".")
    w("")
    w("| time s | frame | music |")
    w("|---|---|---|")
    for t, d in sorted(b.cues, key=lambda x: x[0]):
        w(f"| {t:.2f} | {int(round(t * T.FPS))} | {d} |")
    w("")
    w("## SFX events + beds")
    w("Level = LU vs the voice stem (events: max momentary; beds: integrated). Anchor = how the time is derived.")
    w("")
    w("| # | time s | frame | cue | anchor | what | level LU |")
    w("|---|---|---|---|---|---|---|")
    for i, c in enumerate(sorted(C, key=lambda c: (c.t, c.name))):
        kind = " (bed)" if c.kind == "bed" else ""
        w(f"| {i + 1} | {c.t:.3f} | {c.t * T.FPS:.1f} | {c.name}{kind} | {c.anchor} | {c.desc} | {c.level:+.0f} |")
    w("")
    open(os.path.join(HERE, "cues.md"), "w", encoding="utf-8").write("\n".join(L))


if __name__ == "__main__":
    main()






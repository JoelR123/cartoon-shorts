# Crispness study: reference GM9UKnZ6JFw vs out/doss_final_v2.mp4 (2026-11-16)

Script: numpy + ffmpeg (no OpenCV on this machine). 40 frames evenly spaced, analysed at 540x960 (area downscale) plus 6 frames at native res; motion from a 4 s mid-clip window.

| metric | reference | ours (Doss) | ratio |
|---|---|---|---|
| container | 1080x1920, 30 fps, VP9, 4.7 Mbps | 1080x1920, 30 fps, H.264, 10.8 Mbps | ours has 2.3x the bits |
| Laplacian variance @540 | 1212 | 373 | **ref 3.3x** |
| Laplacian variance @native 1080 | 996 | 177 | **ref 5.6x** |
| edge gradient p99 | 117 | 60 | **ref 2.0x** |
| high-freq FFT energy share | 0.40 | 0.32 | ref +27% |
| edge steepness (mean/p99.9 of strong edges) | 0.76 | 0.61 | ref steeper |
| ink line run width @540 | 3.0 px | 3.0 px | same |
| luma std (global contrast) | 51.6 | 39.2 | ref +32% |
| mean luma | 107 | 108 | same |
| frame-diff mean / CV | 10.1 / 0.48 | 6.4 / 1.63 | ref moves more & more evenly |
| duplicate frames | 0.8% | 0.8% | same |
| HF temporal shimmer | 6.1 | 2.1 | ref has more fine detail moving (not aliasing artefacts) |

Side-by-side crops (top = ref, bottom = ours): `crops_side.jpg` in the session scratchpad.

## What the crops show
- **Backgrounds are the gap, not characters.** The reference keeps walls, props, ground texture and sky fully in focus with bold ink outlines. Ours puts most backgrounds behind depth-of-field blur (cInf 4-10 px on most shots) and haze, so set detail turns to mush.
- Ink line *weight* matches (3 px at 540), so outline thickness is not the problem. Ours loses edge *steepness*: lines are softened by the lens pass, bloom and grain.
- The reference is more saturated and higher-contrast (deep blacks, punchy flat colour). Ours is greyed by fog/haze and the grade.
- Bitrate is not the cause. We already encode at 2.3x the bits, so the softness is baked into the render.
- Motion: the reference cuts and moves the camera more per frame, and more evenly. Our CV of 1.63 means long static holds broken by bursts.

## Ranked engine changes (cheapest and biggest first)
1. **Cut DOF hard.** In `<Film>.tsx` where `fx.lens.cInf = ...` (Doss.tsx:70), clamp to `Math.min(dofFor(id).cInf * 0.3, 2.5)`. Set per-shot `dof.cInf` to 0-2 in story.ts, and use >4 only for 1-2 deliberate close-ups. Expected to close most of the 3-5x Laplacian gap.
2. **Push fog back and reduce haze.** Raise `fogNear`/`fogFar` about 2-3x in lights.ts presets and set envs, so mid-ground sets keep full contrast.
3. **Remove or halve the film grain** (GrainEffect in lensblur.ts, about 2.5% std). It lowers edge steepness and adds noise without detail. Set the amount to about 0.01, or 0 for wides.
4. **Bloom:** in makeBloom (Doss.tsx:32), lower intensity 0.5 to 0.25 and raise luminanceThreshold to 1.2. This stops halo-softening around bright cards and windows.
5. **Contrast and saturation in grade.ts:** add about +15% contrast and +10% saturation (target luma std of about 50).
6. **Render supersampling:** render at a 1.5x internal size (or `--scale 1.5` / higher pixelRatio) and downsample with area filtering, for steeper ink edges on both sets and cards.
7. **Card textures:** confirm the Canvas2D card size is at least 2x the max on-screen height (for example 1024-2048 px tall for full-body mediums). Characters looked acceptable in the crops, so this ranks lower.
8. **Camera motion:** use shorter shots and gentler but continuous drift (less hold-then-burst) to match the reference's even frame-diff profile.
9. **Encoding:** keep H.264 at about 8-10 Mbps with `-tune animation`. Bitrate is not the bottleneck.

## Status
The fixes are **not yet applied**: the run stopped at the weekly usage cap. Apply items 1-4 in the Giant template when that film is built (see mincemeat-video/GIANT_PROGRESS.md).

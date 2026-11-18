// Look-dev stills for the Kandahar Giant sets (GiantSetLook composition, look/SetLook.tsx).
// usage: node scripts/giant_setlook.mjs <scale> <job.json> [job.json ...]
//   job.json = { "out": "out/giant_sets/valley_day_", "props": { set, light, cams: [...], ... } }  -> <out><i>.jpg per cam
// Bundles once, renders every camera of every job (frame i = cams[i]).
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [scale, ...jobs] = process.argv.slice(2);
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/videos/giant/look/setlook-entry.tsx"), publicDir: path.resolve("public") });
for (const jf of jobs) {
  const job = JSON.parse(fs.readFileSync(jf, "utf8").replace(/^﻿/, ""));
  fs.mkdirSync(path.dirname(path.resolve(job.out)), { recursive: true });
  const inputProps = job.props;
  const composition = await selectComposition({ serveUrl, id: "GiantSetLook", browserExecutable, chromiumOptions, inputProps });
  const onBrowserLog = (l) => { if (/\[look\]/.test(l.text) || ((l.type === "error" || l.type === "warning") && !/404|Failed to load resource/.test(l.text))) console.log(`[${l.type}]`, l.text.slice(0, 300)); };
  const frames = job.frames ?? inputProps.cams.map((_, i) => i);
  for (const f of frames) {
    const t0 = Date.now();
    await renderStill({ composition, serveUrl, frame: f, output: `${job.out}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale), browserExecutable, chromiumOptions, inputProps, timeoutInMilliseconds: 240000, onBrowserLog });
    console.log(jf, "still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
  }
}

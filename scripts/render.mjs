// usage: node scripts/render.mjs <entry> <CompositionId> <out.mp4> [concurrency=4]
// Full render on the GPU (ANGLE) with the system Chrome, h264 CRF 18 + AAC.
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [entry, id, out, conc = "4"] = process.argv.slice(2);
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
let last = -10;
await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, audioCodec: "aac", outputLocation: path.resolve(out),
  browserExecutable, chromiumOptions, concurrency: Number(conc), timeoutInMilliseconds: 240000,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p >= last + 10) { last = p; console.log(`${p}%`); } } });
console.log("done", out);

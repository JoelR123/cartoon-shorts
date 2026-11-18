// usage: node scripts/stills.mjs <entry.tsx|ts> <CompositionId> <outPrefix> <frame,frame,...> [scale=0.5] [inputPropsJSON]
// Bundles once, renders JPEG stills on the GPU (ANGLE). Set REMOTION_TMP to keep bundles out of the system temp.
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [entry, id, prefix, frames, scale = "0.5", props = "{}"] = process.argv.slice(2);
if (!entry || !id || !prefix || !frames) { console.error("usage: node scripts/stills.mjs <entry> <CompId> <outPrefix> <frames> [scale] [propsJSON]"); process.exit(1); }
fs.mkdirSync(path.dirname(path.resolve(prefix)), { recursive: true });
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };
const inputProps = JSON.parse(props);
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions, inputProps });
const onBrowserLog = (l) => { if ((l.type === "error" || l.type === "warning") && !/404|Failed to load resource/.test(l.text)) console.log(`[${l.type}]`, l.text.slice(0, 300)); };
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale),
    browserExecutable, chromiumOptions, inputProps, timeoutInMilliseconds: 240000, onBrowserLog });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}

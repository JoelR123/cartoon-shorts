# Build a compact "engine map" of a film folder with graphify's local AST extraction (no LLM tokens), so agents read a
# few KB of who-defines-what / who-calls-what instead of opening 1,000-line files.
#   python scripts/engine_map.py src/videos/hans out/ENGINE_MAP.md
import sys, json, collections
from pathlib import Path
from graphify.extract import collect_files, extract
from graphify.build import build

root, out = Path(sys.argv[1]), Path(sys.argv[2])
files = [p for p in collect_files(root) if p.suffix in (".ts", ".tsx")]
ext = extract(files)
G = build([ext])
by_file = collections.defaultdict(list)
for n, d in G.nodes(data=True):
    src = str(d.get("source_file") or d.get("file") or "")
    if src: by_file[Path(src).name].append((d.get("label") or n, d.get("source_location") or d.get("line") or ""))
calls = collections.defaultdict(set)
for a, b, d in G.edges(data=True):
    rel = d.get("relation", "")
    if rel in ("calls", "imports", "imports_from", "uses"):
        fa = Path(str(G.nodes[a].get("source_file", ""))).name; fb = Path(str(G.nodes[b].get("source_file", ""))).name
        if fa and fb and fa != fb: calls[fa].add(fb)
lines = [f"# Engine map: {root} (graphify AST extraction, {G.number_of_nodes()} symbols, {G.number_of_edges()} links)", "",
         "Read this instead of whole files. Open a file only at the symbol you need (grep the name).", ""]
for f in sorted(by_file):
    syms = sorted({s for s, _ in by_file[f] if s and not s.endswith((".ts", ".tsx"))})
    dep = ", ".join(sorted(calls.get(f, [])))
    lines.append(f"## {f}" + (f"  (uses: {dep})" if dep else ""))
    lines.append(", ".join(syms[:80]) + (" ..." if len(syms) > 80 else ""))
    lines.append("")
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text("\n".join(lines), encoding="utf-8")
print(out, len("\n".join(lines)), "chars,", len(by_file), "files")

# Clever Hans film sandboxes: one isolated copy of src/videos/cobra per specialist, merged back by OWNED files.
#   python scripts/cobra_look.py make  role[,role]   copy main -> src/videos/cobra_<role> + entry src/sandboxes/cobra_<role>/index.tsx
#   python scripts/cobra_look.py merge role[,role]   back up main to backup/cobra_<time>/, copy each role's OWNED files into main
#   python scripts/cobra_look.py sync  role[,role]   refresh a sandbox from main BUT keep the role's own owned files
import os, shutil, sys, time, filecmp, glob, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAIN = os.path.join(ROOT, "src", "videos", "doss")
OWN = {
    "chars": ["toon.ts", "cast.ts", "cardshade.ts", "swarm.ts"],
    "sets": ["sets/bunks.ts", "sets/camp.ts", "sets/ridge.ts", "sets/index.ts", "sets/doss_*.ts", "sets/cobra_build.ts", "sets/cobra_kit.ts", "paint.ts"],
    "look": ["lights.ts", "grade.ts", "ink.ts", "shade.ts", "world.ts", "lensblur.ts"],
    "lead": ["story.ts", "props.ts", "timing.ts", "Doss.tsx", "Captions.tsx", "Overlays.tsx", "contract.ts", "sets/_graybox.ts"],
}
ENTRY = """import React from "react";
import {{ Composition, registerRoot }} from "remotion";
import {{ Doss, DOSS_FRAMES }} from "../../videos/doss_{role}/Doss";
const Root: React.FC = () => <Composition id="Doss" component={{Doss}} durationInFrames={{DOSS_FRAMES}} fps={{30}} width={{1080}} height={{1920}} />;
registerRoot(Root);
"""


def owned(role, base):
    out = []
    for pat in OWN[role]:
        out += [os.path.relpath(p, base) for p in glob.glob(os.path.join(base, pat))]
    return out


def make(role, keep=False):
    box = MAIN + "_" + role
    saved = {}
    if keep and os.path.exists(box):
        for rel in owned(role, box):
            saved[rel] = open(os.path.join(box, rel), "rb").read()
    if os.path.exists(box):
        shutil.rmtree(box)
    shutil.copytree(MAIN, box)
    for rel, data in saved.items():
        os.makedirs(os.path.dirname(os.path.join(box, rel)), exist_ok=True)
        open(os.path.join(box, rel), "wb").write(data)
    e = os.path.join(ROOT, "src", "sandboxes", "doss_" + role)
    os.makedirs(e, exist_ok=True)
    open(os.path.join(e, "index.tsx"), "w").write(ENTRY.format(role=role))
    print(("synced" if keep else "made"), role, "->", os.path.relpath(box, ROOT), f"(kept {len(saved)} owned files)" if keep else "")


def merge(roles):
    bak = os.path.join(ROOT, "backup", time.strftime("doss_%Y%m%d_%H%M%S"))
    shutil.copytree(MAIN, bak)
    print("backup ->", os.path.relpath(bak, ROOT))
    for role in roles:
        box = MAIN + "_" + role
        for rel in owned(role, box):
            a, b = os.path.join(box, rel), os.path.join(MAIN, rel)
            if os.path.exists(b) and filecmp.cmp(a, b, shallow=False):
                continue
            os.makedirs(os.path.dirname(b), exist_ok=True)
            shutil.copy2(a, b)
            print(f"  {role}: {rel} -> main")


cmd = sys.argv[1]
roles = sys.argv[2].split(",")
if cmd == "make":
    for r in roles: make(r)
elif cmd == "sync":
    for r in roles: make(r, keep=True)
elif cmd == "merge":
    merge(roles)

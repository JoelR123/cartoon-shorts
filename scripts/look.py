# Look-pass sandboxes: one isolated copy of the film per specialist, merged back by owned files.
#   python scripts/look.py make  [role,...]   copy src/videos/mincemeat -> src/videos/mincemeat_<role> + entry src/sandboxes/<role>/index.tsx
#   python scripts/look.py merge [role,...]   back up main to backup/<time>/, copy each role's OWNED files into main
#   python scripts/look.py sync  [role,...]   refresh sandboxes from main (keeps nothing local)
import os, shutil, sys, time, filecmp, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAIN = os.path.join(ROOT, "src", "videos", "mincemeat")
OWN = {
    "lighting": ["lights.ts", "world.ts"],
    "coloring": ["sets/*.ts"],
    "chars": ["toon.ts", "cast.ts", "cardshade.ts"],
    "grade": ["grade.ts"],
    "outlines": ["ink.ts"],
    "lens": ["lensblur.ts", "Mincemeat.tsx"],
    "motion": ["story.ts", "Captions.tsx", "timing.ts"],
}
ENTRY = """import React from "react";
import {{ Composition, registerRoot }} from "remotion";
import {{ Mincemeat, MINCEMEAT_FRAMES }} from "../../videos/mincemeat_{role}/Mincemeat";
const Root: React.FC = () => <Composition id="Mincemeat" component={{Mincemeat}} durationInFrames={{MINCEMEAT_FRAMES}} fps={{30}} width={{1080}} height={{1920}} />;
registerRoot(Root);
"""


def files(role, base):
    out = []
    for pat in OWN[role]:
        out += [os.path.relpath(p, base) for p in glob.glob(os.path.join(base, pat))]
    return out


def make(role):
    box = MAIN + "_" + role
    if os.path.exists(box):
        shutil.rmtree(box)
    shutil.copytree(MAIN, box)
    e = os.path.join(ROOT, "src", "sandboxes", role)
    os.makedirs(e, exist_ok=True)
    open(os.path.join(e, "index.tsx"), "w").write(ENTRY.format(role=role))
    print("sandbox", role, "->", os.path.relpath(box, ROOT))


def merge(roles):
    bak = os.path.join(ROOT, "backup", time.strftime("mincemeat_%Y%m%d_%H%M%S"))
    shutil.copytree(MAIN, bak)
    print("backup ->", os.path.relpath(bak, ROOT))
    for role in roles:
        box = MAIN + "_" + role
        for rel in files(role, box):
            a, b = os.path.join(box, rel), os.path.join(MAIN, rel)
            if os.path.exists(b) and filecmp.cmp(a, b, shallow=False):
                continue
            os.makedirs(os.path.dirname(b), exist_ok=True)
            shutil.copy2(a, b)
            print(f"  {role}: {rel} -> main")


cmd = sys.argv[1]
roles = sys.argv[2].split(",") if len(sys.argv) > 2 else list(OWN)
if cmd in ("make", "sync"):
    for r in roles:
        make(r)
elif cmd == "merge":
    merge(roles)

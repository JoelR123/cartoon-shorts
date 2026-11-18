# One-command rebuild of the MINCEMEAT soundtrack:   python audio/build.py
# reads voice/voice.wav + voice/words.json, writes audio/mix.wav, audio/stem_{voice,music,sfx}.wav, audio/cues.md
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import mix  # noqa: E402

if __name__ == "__main__":
    mix.main()

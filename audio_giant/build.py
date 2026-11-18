# One-command rebuild of the THE MEDIC WHO REFUSED A GUN soundtrack:   python audio_doss/build.py
# reads public/doss_voice.wav + doss_words.json, writes audio_doss/mix.wav, audio_doss/stem_{voice,music,sfx}.wav, audio_doss/cues.md
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import mix  # noqa: E402

if __name__ == "__main__":
    mix.main()


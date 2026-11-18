# One-command rebuild of the CLEVER HANS soundtrack:   python audio_hans/build.py
# reads public/hans_voice.wav + hans_words.json + hans_taps.json, writes audio_hans/mix.wav, audio_hans/stem_{voice,music,sfx}.wav, audio_hans/cues.md
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import mix  # noqa: E402

if __name__ == "__main__":
    mix.main()


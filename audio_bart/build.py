# One-command rebuild of the BLACK BART soundtrack:   python audio_bart/build.py
# reads public/bart_voice.wav + bart_words.json, writes audio_bart/mix.wav, audio_bart/stem_{voice,music,sfx}.wav, audio_bart/cues.md, copies the mix to public/bart_mix.wav
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import mix  # noqa: E402

if __name__ == "__main__":
    mix.main()


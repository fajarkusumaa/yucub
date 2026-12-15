#!/usr/bin/env python3
"""
1. Slices the 1-take Gemini VO WAV into 8 natural-paced clips (vo-1.wav .. vo-8.wav)
   locked to the 60.0s (1800 frames @ 30fps) GoldMineStory timeline.
2. Trims and normalizes Synthwave Engineering Documentary Track.mp3 to 60.0s (bgm-60s.mp3)
   with generous voiceover headroom and a clean natural fade-out at 60.0s.
"""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"

RAW_VO = AUDIO_DIR / "Generated Audio December 15, 2026 - 2_19PM.wav"
RAW_BGM = AUDIO_DIR / "Synthwave Engineering Documentary Track.mp3"

# (filename, start_sec, end_sec, max_dur_sec) aligned to 1800-frame timeline:
# Scene 1:    0..150  (vo from    4, window  4.86s)
# Scene 2:  150..390  (vo from  154, window  7.86s)
# Scene 3:  390..660  (vo from  394, window  8.86s)
# Scene 4:  660..990  (vo from  664, window 10.86s)
# Scene 5:  990..1320 (vo from  994, window 10.86s)
# Scene 6: 1320..1560 (vo from 1324, window  7.86s)
# Scene 7: 1560..1680 (vo from 1564, window  3.86s)
# Scene 8: 1680..1800 (vo from 1684, window  3.80s)
VO_SLICES = [
    ("vo-1.wav", 0.00, 4.28, 4.75),
    ("vo-2.wav", 4.34, 11.50, 7.75),
    ("vo-3.wav", 11.72, 20.92, 8.85),
    ("vo-4.wav", 20.95, 30.40, 10.75),
    ("vo-5.wav", 30.62, 39.76, 10.75),
    ("vo-6.wav", 39.82, 46.86, 7.75),
    ("vo-7.wav", 46.96, 50.48, 3.80),
    ("vo-8.wav", 50.56, 54.03, 3.75),
]


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    )
    return float(out.strip())


def split_and_normalize_vo() -> None:
    print("Slicing & normalizing 8 VO clips...")
    for fname, t0, t1, max_dur in VO_SLICES:
        out_path = AUDIO_DIR / fname
        tmp_slice = AUDIO_DIR / f".tmp_{fname}"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(RAW_VO),
                "-af",
                f"atrim=start={t0:.3f}:end={t1:.3f},asetpts=PTS-STARTPTS,"
                "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-45dB,"
                "areverse,silenceremove=start_periods=1:start_silence=0.03:start_threshold=-45dB,areverse",
                "-ar",
                "24000",
                "-ac",
                "1",
                str(tmp_slice),
            ],
            check=True,
        )
        dur = ffprobe_duration(tmp_slice)
        if dur > max_dur:
            tempo = min(1.15, (dur / max_dur) * 1.015)
            af = f"atempo={tempo:.3f},loudnorm=I=-16:TP=-1.5:LRA=11"
        else:
            af = "loudnorm=I=-16:TP=-1.5:LRA=11"

        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(tmp_slice),
                "-af",
                af,
                "-ar",
                "24000",
                "-ac",
                "1",
                str(out_path),
            ],
            check=True,
        )
        tmp_slice.unlink()
        final_dur = ffprobe_duration(out_path)
        print(
            f"  -> {fname}: slice=[{t0:.2f}s..{t1:.2f}s] raw={dur:.2f}s => final={final_dur:.2f}s (max {max_dur:.2f}s)"
        )


def prepare_bgm() -> None:
    out_bgm = AUDIO_DIR / "bgm-60s.mp3"
    print(f"Preparing 60.0s BGM track -> {out_bgm.name}")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-ss",
            "0.0",
            "-t",
            "60.0",
            "-i",
            str(RAW_BGM),
            "-af",
            "afade=t=in:st=0:d=0.35,afade=t=out:st=57.8:d=2.2,loudnorm=I=-22:TP=-2:LRA=11",
            "-b:a",
            "192k",
            str(out_bgm),
        ],
        check=True,
    )
    print(f"  -> {out_bgm.name}: duration={ffprobe_duration(out_bgm):.2f}s")


def main() -> None:
    split_and_normalize_vo()
    prepare_bgm()
    print("Done! All VO clips and 60s BGM track ready.")


if __name__ == "__main__":
    main()

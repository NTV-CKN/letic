import argparse
import importlib.util
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MAP_PATH = ROOT / "scripts" / "part3_audio_map.json"
OUTPUT_DIR = ROOT / "public" / "audio"
SILENCE_PATTERN = re.compile(r"silence_start: ([0-9.]+)|silence_end: ([0-9.]+)")


def load_mapping():
    with MAP_PATH.open(encoding="utf-8") as file:
        return json.load(file)["groups"]


def resolve_ffmpeg(executable):
    located = shutil.which(executable)
    if located:
        return located

    if executable == "ffmpeg" and importlib.util.find_spec("imageio_ffmpeg"):
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()

    raise RuntimeError(
        "Không tìm thấy ffmpeg. Hãy cài ffmpeg và thêm vào PATH."
    )


def run_ffmpeg(command, ffmpeg):
    try:
        return subprocess.run(
            [ffmpeg, *command],
            check=True,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
    except FileNotFoundError as error:
        raise RuntimeError(
            "Không tìm thấy ffmpeg. Hãy cài ffmpeg và thêm vào PATH."
        ) from error
    except subprocess.CalledProcessError as error:
        detail = error.stderr.strip() or error.stdout.strip()
        raise RuntimeError(f"ffmpeg xử lý thất bại: {detail}") from error


def scan_silence(group, ffmpeg):
    source = ROOT / group["source"]
    if not source.is_file():
        raise RuntimeError(f"Không tìm thấy audio nguồn: {source}")

    result = run_ffmpeg(
        [
            "-hide_banner",
            "-i",
            str(source),
            "-af",
            "silencedetect=noise=-35dB:d=0.25",
            "-f",
            "null",
            "NUL",
        ],
        ffmpeg,
    )
    silences = []
    silence_start = None
    for match in SILENCE_PATTERN.finditer(result.stderr):
        if match.group(1) is not None:
            silence_start = float(match.group(1))
        elif match.group(2) is not None and silence_start is not None:
            end = float(match.group(2))
            if end - silence_start >= 0.4:
                silences.append(
                    {
                        "start": round(silence_start, 2),
                        "end": round(end, 2),
                        "duration": round(end - silence_start, 2),
                    }
                )
            silence_start = None
    return {
        "group_id": group["id"],
        "source": group["source"],
        "silences": silences,
    }


def write_silence_report(groups, ffmpeg):
    report = [scan_silence(group, ffmpeg) for group in groups]
    report_path = Path(tempfile.gettempdir()) / "letic-part3-silence-report.json"
    report_path.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Đã ghi danh sách khoảng lặng: {report_path}")
    print("Đối chiếu timestamp với transcript, rồi điền start/end trong scripts/part3_audio_map.json.")


def slice_groups(groups, ffmpeg):
    incomplete = [
        group["id"]
        for group in groups
        if group.get("start") is None or group.get("end") is None
    ]
    if incomplete:
        raise RuntimeError(
            "Cần điền start/end timestamp cho các cụm: " + ", ".join(incomplete)
        )

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for group in groups:
        start = float(group["start"])
        end = float(group["end"])
        if start < 0 or end <= start:
            raise RuntimeError(f"Timestamp không hợp lệ cho cụm {group['id']}.")
        source = ROOT / group["source"]
        if not source.is_file():
            raise RuntimeError(f"Không tìm thấy audio nguồn: {source}")
        destination = OUTPUT_DIR / f"part3-{group['id'].removeprefix('listening-')}.mp3"
        run_ffmpeg(
            [
                "-hide_banner",
                "-y",
                "-ss",
                str(start),
                "-i",
                str(source),
                "-t",
                str(end - start),
                "-vn",
                "-codec:a",
                "libmp3lame",
                "-q:a",
                "2",
                str(destination),
            ],
            ffmpeg,
        )
        print(f"Đã tạo audio: {destination}")


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(
        description="Dò khoảng lặng và tách audio TOEIC Part 3 thành từng cụm."
    )
    parser.add_argument(
        "action",
        choices=("scan", "slice"),
        help="scan tạo báo cáo khoảng lặng; slice tạo các MP3 theo timestamp đã điền.",
    )
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()

    try:
        groups = load_mapping()
        ffmpeg = resolve_ffmpeg(args.ffmpeg)
        if args.action == "scan":
            write_silence_report(groups, ffmpeg)
        else:
            slice_groups(groups, ffmpeg)
    except (OSError, ValueError, KeyError, RuntimeError, json.JSONDecodeError) as error:
        print(f"Lỗi: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

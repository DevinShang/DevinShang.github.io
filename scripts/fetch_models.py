"""Snapshot public all-time downloads for the six official RTLCoder checkpoints."""
import json
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import urlopen

SOURCE = "https://huggingface.co/api/models?author=ishorn5&expand[]=downloadsAllTime"
OUT = Path(__file__).resolve().parents[1] / "assets/data/models.json"
RELEASES = [
    "ishorn5/RTLCoder-Deepseek-v1.1",
    "ishorn5/RTLCoder-v1.1",
    "ishorn5/RTLCoder-v1.1-gguf-4bit",
    "ishorn5/RTLCoder-v1.1-gptq-4bit",
    "ishorn5/RTLCoder-Z-v1.0",
    "ishorn5/RTLCoder-Z-GPTQ4bit-v1.0",
]


def save(data):
    counts = {m["id"]: m["downloadsAllTime"] for m in data if m["id"] in RELEASES}
    if set(counts) != set(RELEASES) or any(type(c) is not int or c <= 0 for c in counts.values()):
        raise ValueError("missing or invalid checkpoint data")
    previous = json.loads(OUT.read_text())["models"] if OUT.exists() else {}
    if counts == previous:
        print("No change in model downloads")
        return
    if sum(counts.values()) < 0.9 * sum(previous.values()):
        raise ValueError("unexpected drop in all-time downloads")
    snapshot = {
        "source": SOURCE,
        "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "models": {name: counts[name] for name in RELEASES},
    }
    OUT.write_text(json.dumps(snapshot, indent=2) + "\n")
    print(f"RTLCoder downloads: {sum(counts.values())}")


if __name__ == "__main__":
    try:
        with urlopen(SOURCE, timeout=30) as response:
            save(json.load(response))
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print(f"Keeping previous download counts: {exc}")

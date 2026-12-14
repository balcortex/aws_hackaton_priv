"""Prepare word and viseme times for the local breakfast clips, never during play."""
import argparse
from contextlib import closing
from hashlib import sha256
import json
import re

from botocore.exceptions import BotoCoreError, ClientError

from . import polly


def parse_marks(data, text, line):
    # Verify byte offsets against the original SSML, then keep word times in
    # caption order. This avoids mixing UTF-8 byte indexes with browser strings.
    source = text.encode()
    expected = re.findall(r"[^\W\d_]+", line)
    words, visemes = [], []
    last = -1
    for raw in data.splitlines():
        row = json.loads(raw)
        if not isinstance(row, dict):
            raise ValueError("Invalid mark")
        ms, value = row.get("time"), row.get("value")
        if type(ms) is not int or not last <= ms <= 15000 or ms < 0 or not isinstance(value, str):
            raise ValueError("Invalid mark timing or value")
        last = ms
        if row.get("type") == "word":
            # Polly sometimes returns an explicit pause as a "word".
            if re.fullmatch(r'<break time="[0-9]+ms"/>', value) and value in text:
                continue
            start, end = row.get("start"), row.get("end")
            # Linked Spanish words such as "Dónde está" share a single onset.
            tokens = re.findall(r"[^\W\d_]+", value)
            if (type(start) is not int or type(end) is not int or not 0 <= start < end <= len(source)
                    or source[start:end] != value.encode() or not tokens
                    or tokens != expected[len(words):len(words) + len(tokens)]):
                raise ValueError("Word does not match the caption")
            words.extend([ms] * len(tokens))
        elif row.get("type") == "viseme" and re.fullmatch(r"[a-zA-Z@0-9]{1,3}", value):
            visemes.append([ms, value])
        else:
            raise ValueError("Unexpected speech mark")
    if not visemes or len(words) != len(expected):
        raise ValueError("Incomplete speech marks")
    return {"words": words, "visemes": visemes}


def fetch(service, params, line):
    result = service.synthesize_speech(**params)
    with closing(result["AudioStream"]) as stream:
        data = stream.read(64001)
    if result["ContentType"] != "application/x-json-stream" or len(data) > 64000:
        raise ValueError("Invalid marks response")
    return parse_marks(data, params["Text"], line), result["RequestCharacters"]


def write_timing(index, timing):
    # Keep each clip on its own line for readable diffs after a voice change.
    entries = [f"  {json.dumps(key)}: {json.dumps(timing[key], sort_keys=True)}"
               for key in sorted(timing)]
    temp = index.with_suffix(".tmp")
    temp.write_text("{\n" + ",\n".join(entries) + "\n}\n", encoding="ascii")
    temp.replace(index)


def prepare(generate=False, *, directory=None, factory=polly.client):
    folder = directory or polly.GAME / "clips"
    manifest = json.loads((folder / "manifest.json").read_text())
    index = folder / "timing.json"
    timing = json.loads(index.read_text()) if index.exists() else {}
    pending = {}
    for key, (name, line) in polly.catalog(False).items():
        params = polly.request(name, line, key=key)
        checksum = sha256((folder / f"{key}.mp3").read_bytes()).hexdigest()
        entry = manifest[key]
        if (entry["request"] != polly.digest(params) or checksum != entry["sha256"]
                or entry["line"] != line):
            raise ValueError("Prepare the current MP3 files first")
        del params["SampleRate"]
        params.update(OutputFormat="json", SpeechMarkTypes=["word", "viseme"])
        identity = dict(sha256=checksum, mood=polly.mood(key), request=polly.digest(params))
        existing = timing.get(key, {})
        if (all(existing.get(k) == v for k, v in identity.items())
                and existing.get("words") and existing.get("visemes")
                and existing.get("digest") == polly.digest([existing["words"], existing["visemes"]])):
            continue
        pending[key] = (params, line, identity)

    count = sum(len(line.encode()) for _, line, _ in pending.values())
    print(f"{len(pending)} pending timelines, up to {count} characters (USD {count * 4e-6:.6f}).")
    if count > polly.MAX_CHARACTERS:
        raise ValueError("Batch exceeds local character allowance")
    if not generate or not pending:
        return
    service = factory()
    total = 0
    for key, (params, line, identity) in pending.items():
        print(f"Preparing {key}", flush=True)
        marks, billed = fetch(service, params, line)
        total += billed
        timing[key] = dict(**identity, **marks, digest=polly.digest([marks["words"], marks["visemes"]]))
        write_timing(index, timing)
    print(f"Polly reported {total} characters (estimated USD {total * 4e-6:.6f}).")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generate", action="store_true", help="Enable billable calls for missing marks")
    try:
        prepare(parser.parse_args().generate)
    except ClientError as exc:
        raise SystemExit(f"Polly stopped ({exc.response['Error']['Code']}).") from None
    except (BotoCoreError, OSError, ValueError, KeyError) as exc:
        raise SystemExit(f"Timing preparation stopped ({type(exc).__name__}). Check audio and marks.") from None

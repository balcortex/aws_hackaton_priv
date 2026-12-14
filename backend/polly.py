"""Prepare prototype narration locally. Never imported by the web API."""
import argparse
from contextlib import closing
from hashlib import sha256
import json
from pathlib import Path
import re
from xml.sax.saxutils import escape

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "apps" / "game"
SCRIPT_V1 = "c15168d4e113dc47487bf4cc03afcfdbaac6933476ace591f9e1cca7e2dc7f7a"
VOICES = {
    "Pipo": ("Mia", "95%", "+37%"),
    "Luna": ("Lupe", "90%", "+5%"),
    "Momo": ("Enrique", "88%", "-5%"),
}
MAX_CHARACTERS = 3000
# Pitch relative to Mia and rate relative to her normal speaking speed.
PIPO_PROFILES = {
    "normal": (VOICES["Pipo"][2], VOICES["Pipo"][1]),
    "happy": ("+40%", "105%"),
    "surprised": ("+45%", "110%"),
    "curious": ("+39%", "90%"),
    "sleepy": ("+30%", "75%"),
    "mysterious": ("+37%", "85%"),
    "teaching": ("+37%", "90%"),
    "encouraging": ("+35%", "85%"),
}


def mood(key):
    if key in {"success", "gift", "finish"}:
        return "happy"
    if key == "wake":
        return "surprised"
    if key.startswith(("find-", "feed-", "en-find-", "en-feed-")):
        return "curious"
    if key == "rest":
        return "sleepy"
    if key == "branch":
        return "mysterious"
    if key.startswith(("discover-", "room-")) and key not in {"room-hello", "room-fruit", "room-colors", "room-numbers", "room-pets"} or key in {"repeat", "model"}:
        return "teaching"
    if key.startswith(("clue-", "show-")) or key in {"pause", "retry", "help"}:
        return "encouraging"
    return "normal"


def digest(data):
    return sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()


def room_catalog():
    data = json.loads((GAME / "room-questions.json").read_text(encoding="utf-8"))
    cap = lambda s: s[0].upper() + s[1:]
    clips = {
        "room-hello": ("Pipo", "¡Hola! Soy Pipo. Tócame o usa el micrófono para jugar."),
    }
    for group in ("animals", "fruits"):
        for item_id, (_, single, _, _) in data[group].items():
            clips[f"room-{item_id}"] = ("Pipo", f"{cap(single)} en inglés se dice [{item_id}].")
    for color_id, (label, *_) in data["colors"].items():
        clips[f"room-color-{color_id}"] = ("Pipo", f"{cap(label)} en inglés se dice [{color_id}].")
    for idx, (es, en) in enumerate(
        [("Uno", "one"), ("Dos", "two"), ("Tres", "three"), ("Cuatro", "four"), ("Cinco", "five")],
        start=1,
    ):
        clips[f"room-num-{idx}"] = ("Pipo", f"{es} en inglés se dice [{en}].")
    return clips


def catalog(samples, room=False):
    if room:
        return room_catalog()
    if samples:
        return {
            name.lower(): (name, f"¡Hola! Soy {name}. ¿Jugamos? "
                           "Manzana en inglés se dice [apple]. "
                           "Repite conmigo… [Apple]. [Banana]. [Milk].")
            for name in VOICES
        }
    lines = json.loads((GAME / "breakfast.json").read_text(encoding="utf-8"))
    if digest(lines) != SCRIPT_V1:
        raise ValueError("Script changed. Review the new catalog before generation.")
    combined = {key: ("Pipo", line) for key, line in lines.items()}
    if (GAME / "room-questions.json").is_file():
        combined.update(room_catalog())
    return combined


def request(name, line, *, key):
    voice, rate, pitch = VOICES[name]
    state = mood(key) if name == "Pipo" else "normal"
    if name == "Pipo":
        pitch, rate = PIPO_PROFILES[state]
    body = re.sub(r"\[([^][]+)\]", r'<lang xml:lang="en-US">\1</lang>', escape(line))

    def speak(text, speed=rate):
        return f'<prosody rate="{speed}" pitch="{pitch}">{text}</prosody>'

    if state == "teaching":
        # Sibling prosody tags keep the English rate absolute.
        before, word, after = re.split(r"(<lang [^>]+>.*?</lang>)", body)
        speech = speak(before) + '<break time="220ms"/>' if before else ""
        has_followup = bool(after.strip(".!?"))
        speech += speak(word if has_followup else word + after, "75%")
        if has_followup:
            speech += speak(after)
    elif state in {"happy", "surprised", "mysterious"}:
        first, separator, rest = body.partition("!")
        first += separator
        if state == "happy":
            speech = speak(f'<emphasis level="moderate">{first}</emphasis>{rest}')
        elif state == "surprised":
            speech = speak(f'{first}<break time="320ms"/>{rest}')
        else:
            speech = speak(f'<amazon:effect name="whispered">{first}</amazon:effect>{rest}')
    elif state in {"sleepy", "encouraging"}:
        speech = speak(f'<amazon:effect phonation="soft">{body}</amazon:effect>')
    elif state == "curious":
        pause = '<break time="140ms"/>'
        if body.startswith("<lang "):
            speech = speak(body.replace(" the ", f" the {pause}", 1))
        else:
            speech = speak(body.replace("<lang ", f"{pause}<lang ", 1))
    else:
        speech = speak(body)
    if name == "Pipo":
        speech = f'<amazon:effect vocal-tract-length="-10%">{speech}</amazon:effect>'
    ssml = f"<speak>{speech}</speak>"
    return dict(VoiceId=voice, Engine="standard", TextType="ssml", Text=ssml,
                OutputFormat="mp3", SampleRate="22050")


def client():
    session = boto3.Session(profile_name="pipalo", region_name="us-east-2")
    return session.client("polly", config=Config(
        connect_timeout=4, read_timeout=12, retries={"total_max_attempts": 1}
    ))


def synthesize(polly, params):
    result = polly.synthesize_speech(**params)
    with closing(result["AudioStream"]) as stream:
        data = stream.read(500_001)
    offset = 0
    if data.startswith(b"ID3"):
        # An ID3v2 header stores its payload size in four seven-bit bytes.
        for byte in data[6:10]:
            offset = (offset << 7) | byte
        offset += 10
    if (result["ContentType"] != "audio/mpeg" or not 512 <= len(data) <= 500_000
            or offset + 4 > len(data) or data[offset] != 255
            or data[offset + 1] & 0xFE not in (0xF2, 0xFA)):
        raise ValueError("Invalid Polly audio")
    return data, result["RequestCharacters"]


def prepare(samples=False, generate=False, *, room=False, directory=None, factory=client):
    folder = directory or (ROOT / "samples" if samples else GAME / "clips")
    index = folder / "manifest.json"
    manifest = json.loads(index.read_text()) if index.exists() else {}
    pending = {}
    for key, (name, line) in catalog(samples, room=room).items():
        params = request(name, line, key=key)
        path = folder / f"{key}.mp3"
        entry = manifest.get(key, {})
        if (entry.get("request") == digest(params) and path.is_file()
                and entry.get("sha256") == sha256(path.read_bytes()).hexdigest()):
            continue
        pending[key] = (params, path, line)

    # Conservative UTF-8 bound including bracket markers, excluding SSML tags.
    count = sum(len(line.encode()) for _, _, line in pending.values())
    print(f"{len(pending)} pending clips, up to {count} characters (USD {count * 4e-6:.6f}).")
    if count > MAX_CHARACTERS:
        raise ValueError("Batch exceeds local character allowance")
    if not generate or not pending:
        return
    folder.mkdir(parents=True, exist_ok=True)
    polly = factory()
    total = 0
    for key, (params, path, line) in pending.items():
        data, billed = synthesize(polly, params)
        total += billed
        path.write_bytes(data)
        manifest[key] = dict(request=digest(params), sha256=sha256(data).hexdigest(), line=line)
        temp = index.with_suffix(".tmp")
        temp.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n", encoding="ascii")
        temp.replace(index)
        print(f"{key} ({params['VoiceId']}): {billed} characters")
    print(f"Polly reported {total} characters (estimated USD {total * 4e-6:.6f}).")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--samples", action="store_true", help="Select the three voice auditions")
    parser.add_argument("--room", action="store_true", help="Select the room vocabulary clips")
    parser.add_argument("--generate", action="store_true", help="Enable billable calls for missing clips")
    args = parser.parse_args()
    try:
        prepare(args.samples, args.generate, room=args.room)
    except ClientError as exc:
        raise SystemExit(f"Polly stopped ({exc.response['Error']['Code']}).") from None
    except (BotoCoreError, OSError, ValueError, KeyError) as exc:
        raise SystemExit(f"Preparation stopped ({type(exc).__name__}). Check profile, script and allowance.") from None

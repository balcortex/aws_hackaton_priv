"""Constrained Amazon Polly synthesis for room prompts. Never accepts free text."""
from contextlib import closing
from functools import lru_cache
import json
import os
from pathlib import Path
import re
from threading import Lock
from typing import Annotated, Literal
from xml.sax.saxutils import escape

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field, model_validator

router = APIRouter()
ROOM = json.loads(
    (Path(__file__).resolve().parents[1] / "apps/game/room-questions.json").read_text(
        encoding="utf-8"
    )
)
NOUNS: dict[str, list[str]] = {**ROOM["animals"], **ROOM["fruits"]}
COLORS: dict[str, list[str]] = ROOM["colors"]
FEMININE = {"turtle", "frog", "whale", "butterfly"}
COUNTS_EN = ("one", "two", "three", "four", "five")
COUNTS_ES = ("Uno", "Dos", "Tres", "Cuatro", "Cinco")
APPROVED_EN = (
    set(NOUNS)
    | {v[3] for v in NOUNS.values()}
    | set(COLORS)
    | set(COUNTS_EN)
    | {"yes"}
)

PRAISES = {
    "playful": "¡Bravo! ",
    "curious": "¡Exacto! ",
    "gentle": "¡Sí, muy bien! ",
}
INTROS = {
    "animal": {
        "playful": "¡Mira quién vino a jugar! ¿Cuál es tu animal favorito?",
        "curious": "Tengo una pregunta. ¿Cuál es tu animal favorito?",
        "gentle": "Qué bonito jugar juntos. ¿Cuál es tu animal favorito?",
    },
    "fruit": {
        "playful": "¡Hora de frutas! ¿Cuál es tu fruta favorita?",
        "curious": "Cuéntame algo rico. ¿Cuál es tu fruta favorita?",
        "gentle": "Vamos a escoger una fruta. ¿Cuál es tu fruta favorita?",
    },
    "paint": {
        "playful": "¡Saquemos las pinturas! ",
        "curious": "¡Qué divertido! Vamos a pintar: ",
        "gentle": "¡Vamos a pintar! ",
    },
    "count": {
        "playful": "¡Mira cuántos aparecieron! ",
        "curious": "¡Adivina cuántos hay! ",
        "gentle": "¡Vamos a contar juntos! ",
    },
    "like": {
        "playful": "¡Qué rico! ¿A ti te gustan ",
        "curious": "Dime una cosa. ¿Te gustan ",
        "gentle": "¿Te gustan ",
    },
    "wonder": {
        "playful": "¡Imagina esto! ¿Has visto ",
        "curious": "¡Qué sorpresa! ¿Alguna vez viste ",
        "gentle": "¿Has visto ",
    },
}

MAX_POLLY_CALLS = 160
_polly_calls = 0
_lock = Lock()


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class RoomSpeechRequest(Strict):
    template: Literal[
        "favorite", "paint", "count", "like", "wonder", "retry", "finish"
    ]
    item: str | None = None
    color: str | None = None
    count: Annotated[int, Field(ge=1, le=5)] | None = None
    style: Literal["playful", "curious", "gentle"] = "playful"
    animal: bool = True
    excluded: bool = False
    from_step: Literal[
        "intro", "item", "color", "count", "yes", "no", "spoken"
    ] = "intro"
    en_word: str | None = None

    @model_validator(mode="after")
    def validate_ids(self):
        if self.item is not None and self.item not in NOUNS:
            raise ValueError("Unknown item")
        if self.color is not None and self.color not in COLORS:
            raise ValueError("Unknown color")
        if self.en_word is not None and self.en_word not in APPROVED_EN:
            raise ValueError("Unknown English word")
        return self


def _cap(s: str) -> str:
    return s[0].upper() + s[1:]


def _in_en(es: str, en: str) -> str:
    return f"{_cap(es)} en inglés se dice [{en}.]"


def _praised(en_word: str) -> str:
    return f"¡Súper! ¡Dijiste [{en_word}] en inglés!"


def _is_fem(item_id: str) -> bool:
    return item_id in FEMININE or NOUNS[item_id][2].startswith("las ")


def build_line(req: RoomSpeechRequest) -> str:
    style = req.style
    if req.template == "favorite":
        lead = "¡Probemos otra! " if req.excluded else ""
        base = INTROS["animal" if req.animal else "fruit"][style]
        return f"{lead}{base} Toca o di cuál te gusta."

    if not req.item:
        raise ValueError("item required")
    _, name, plural, en_plural = NOUNS[req.item]
    ask_count = "¿Cuántas hay?" if _is_fem(req.item) else "¿Cuántos hay?"

    if req.template == "retry":
        return f"Casi. Contemos juntos. {ask_count} Toca o di el número."

    if req.template == "like":
        return f"{INTROS['like'][style]}{plural}? Toca o di Sí o No."

    if req.template == "wonder":
        if not req.color:
            raise ValueError("color required")
        shade = COLORS[req.color][3 if req.item in FEMININE else 2]
        return f"{INTROS['wonder'][style]}{plural} {shade}? Toca o di Sí o No."

    if req.template == "paint":
        if req.from_step == "count" and req.count:
            lead = (
                _praised(req.en_word)
                if req.en_word
                else PRAISES[style] + _in_en(COUNTS_ES[req.count - 1], COUNTS_EN[req.count - 1])
            )
            noun_en = req.item if req.count == 1 else en_plural
            intro = f"{lead} [{COUNTS_EN[req.count - 1]} {noun_en}.]"
        elif req.from_step == "yes":
            lead = f"{_praised(req.en_word)} " if req.en_word else "¡Qué rico! "
            intro = lead + _in_en(name, req.item)
        elif req.from_step == "spoken":
            intro = _praised(req.en_word) if req.en_word else _in_en(name, req.item)
        elif req.from_step == "item":
            intro = _praised(req.en_word) if req.en_word else _in_en(name, req.item)
        else:
            intro = INTROS["paint"][style] + _in_en(name, req.item)
        return f"{intro} ¿Qué color te gusta? Toca o di un color."

    if req.template == "count":
        if req.from_step == "color" and req.color:
            lead = (
                _praised(req.en_word)
                if req.en_word
                else _in_en(COLORS[req.color][0], req.color)
            )
            intro = f"{lead} [{req.color} {req.item}.]"
        elif req.from_step == "yes" and req.color:
            lead = f"{_praised(req.en_word)} " if req.en_word else "¡Qué sorpresa! "
            intro = f"{lead}[{req.color} {en_plural}.]"
        elif req.from_step == "no" and req.color:
            intro = f"¡Usemos la imaginación! [{req.color} {en_plural}.]"
        elif req.from_step == "item":
            intro = _praised(req.en_word) if req.en_word else _in_en(name, req.item)
        else:
            intro = INTROS["count"][style] + _in_en(name, req.item)
        return f"{intro} {ask_count} Toca o di el número."

    # finish
    if not req.count or not req.color:
        raise ValueError("count and color required")
    noun_en = req.item if req.count == 1 else en_plural
    words = f"{COUNTS_EN[req.count - 1]} {req.color} {noun_en}"
    if req.en_word:
        teach = _praised(req.en_word)
    elif req.from_step == "count":
        teach = PRAISES[style] + _in_en(COUNTS_ES[req.count - 1], COUNTS_EN[req.count - 1])
    else:
        teach = _in_en(COLORS[req.color][0], req.color)
    return f"{teach} [{words}.] Tócame o di un animal o fruta para seguir jugando."


def to_ssml(line: str) -> str:
    parts = re.split(r"(\[[^][]+])", line)
    chunks = []
    for part in parts:
        if not part:
            continue
        if part.startswith("[") and part.endswith("]"):
            text = escape(part[1:-1].strip())
            chunks.append(
                f'<break time="110ms"/><prosody rate="85%" pitch="+14%">'
                f'<lang xml:lang="en-US">{text}</lang></prosody>'
            )
        else:
            chunks.append(f'<prosody rate="96%" pitch="+14%">{escape(part)}</prosody>')
    return "<speak>" + "".join(chunks) + "</speak>"


@lru_cache(maxsize=1)
def polly_client():
    region = os.getenv("AWS_REGION", "us-east-2")
    session = (
        boto3.Session(region_name=region)
        if os.getenv("AWS_EXECUTION_ENV")
        else boto3.Session(profile_name="pipalo", region_name=region)
    )
    return session.client(
        "polly",
        config=Config(
            connect_timeout=3, read_timeout=6, retries={"total_max_attempts": 1}
        ),
    )


def _reserve_polly() -> bool:
    global _polly_calls
    with _lock:
        if _polly_calls >= MAX_POLLY_CALLS:
            return False
        _polly_calls += 1
        return True


@router.post("/v1/room/speech")
def room_speech(req: RoomSpeechRequest):
    try:
        line = build_line(req)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from None
    if os.getenv("PIPALO_POLLY", os.getenv("PIPALO_BEDROCK")) != "1" or not _reserve_polly():
        raise HTTPException(status_code=503, detail="Polly unavailable")
    try:
        result = polly_client().synthesize_speech(
            VoiceId="Mia",
            Engine="standard",
            TextType="ssml",
            Text=to_ssml(line),
            OutputFormat="mp3",
            SampleRate="22050",
        )
        with closing(result["AudioStream"]) as stream:
            audio = stream.read(500_000)
    except (BotoCoreError, ClientError):
        raise HTTPException(status_code=503, detail="Polly error") from None
    return Response(
        content=audio,
        media_type="audio/mpeg",
        headers={"Cache-Control": "public, max-age=3600"},
    )

"""Constrained Bedrock planner for breakfast listening activities."""
import json
import os
from functools import lru_cache
from threading import Lock
from typing import Annotated, Literal

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import APIRouter
from pydantic import BaseModel, ConfigDict, Field, TypeAdapter

router = APIRouter()
WORDS = ("apple", "banana", "milk")
MODEL = "amazon.nova-lite-v1:0"
PROMPT = (
    "Choose which approved food to practice first in a preschool listening game. "
    "Select from eligible only. Prefer higher support among eligible words. "
    'Return only {"first":"<eligible food>"} or {"action":"fallback"}. '
    "Never write dialogue, advice, or additional fields."
)
FEED_PROMPT = (
    "Choose a practice difficulty for each food in a preschool listening game. "
    "Use only the levels permitted for that food. Use two for a learner needing "
    "support, three for steady practice, and english for confident listening. "
    'Return only an object like {"apple":"two","banana":"three","milk":"english"} '
    'or {"action":"fallback"}. Never write dialogue or additional fields.'
)
MEMORY_PROMPT = (
    "Output a single JSON object with no explanation. "
    "Use only a number from allowed. If 3 is allowed and every support count "
    "is zero, choose 3. With support needs, choose 2 when the learner would "
    "benefit from a smaller board, or 3 when their independent evidence is strong. "
    'Your whole response must be {"pairs":2}, {"pairs":3}, or {"action":"fallback"}.'
)
MAX_CALLS = 30
_calls = 0
_lock = Lock()


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


Band = Annotated[int, Field(ge=0, le=3)]


class Progress(Strict):
    independent: Band
    support: Band


class PracticeRequest(Strict):
    apple: Progress
    banana: Progress
    milk: Progress


class Selection(Strict):
    first: Literal["apple", "banana", "milk"]


Difficulty = Literal["two", "three", "english"]


class FeedSelection(Strict):
    apple: Difficulty
    banana: Difficulty
    milk: Difficulty


class MemorySelection(Strict):
    pairs: Annotated[int, Field(ge=2, le=3)]


class Fallback(Strict):
    action: Literal["fallback"]


FALLBACK = Fallback(action="fallback")


Plan = Selection | Fallback
PLAN = TypeAdapter(Plan)
FeedPlan = FeedSelection | Fallback
FEED_PLAN = TypeAdapter(FeedPlan)
MemoryPlan = MemorySelection | Fallback
MEMORY_PLAN = TypeAdapter(MemoryPlan)
LEVELS = ("two", "three", "english")


@lru_cache(maxsize=1)
def runtime():
    return boto3.Session(profile_name="pipalo", region_name="us-east-2").client(
        "bedrock-runtime",
        config=Config(connect_timeout=1, read_timeout=2, retries={"total_max_attempts": 1}),
    )


def reserve() -> bool:
    global _calls
    with _lock:
        if _calls >= MAX_CALLS:
            return False
        _calls += 1
        return True


def ask(client, prompt, payload, schema, max_tokens):
    response = client.converse(
        modelId=MODEL,
        system=[{"text": prompt}],
        messages=[{"role": "user", "content": [{"text": json.dumps(
            payload, separators=(",", ":")
        )}]}],
        inferenceConfig={"maxTokens": max_tokens, "temperature": 0},
    )
    if response.get("stopReason") != "end_turn":
        return FALLBACK
    content = response["output"]["message"]["content"]
    if len(content) != 1 or set(content[0]) != {"text"}:
        return FALLBACK
    raw = content[0]["text"]
    if not isinstance(raw, str) or len(raw) > 160:
        return FALLBACK
    raw = raw.strip()
    if raw.startswith("```json\n") and raw.endswith("\n```"):
        raw = raw[8:-4]
    return schema.validate_json(raw)


def select(client, progress: PracticeRequest) -> Plan:
    bands = progress.model_dump()
    floor = min(bands[word]["independent"] for word in WORDS)
    eligible = [word for word in WORDS if bands[word]["independent"] == floor]
    parsed = ask(client, PROMPT, {"eligible": eligible, "progress": bands}, PLAN, 32)
    if isinstance(parsed, Selection) and parsed.first in eligible:
        return parsed
    return FALLBACK


def select_feed(client, progress: PracticeRequest) -> FeedPlan:
    bands = progress.model_dump()
    allowed = {}
    for word, band in bands.items():
        independent = band["independent"]
        ceiling = 1 if independent == 0 else 3 if independent == 3 else 2
        allowed[word] = LEVELS[:ceiling]
    parsed = ask(client, FEED_PROMPT, {"allowed": allowed, "progress": bands}, FEED_PLAN, 64)
    if isinstance(parsed, FeedSelection) and all(
        level in allowed[word] for word, level in parsed.model_dump().items()
    ):
        return parsed
    return FALLBACK


@router.post("/v1/episodes/plan", response_model=Plan)
def plan(progress: PracticeRequest) -> Plan:
    return guarded_plan(select, progress)


@router.post("/v1/episodes/feed-plan", response_model=FeedPlan)
def feed_plan(progress: PracticeRequest) -> FeedPlan:
    return guarded_plan(select_feed, progress)


def select_memory(client, progress: PracticeRequest) -> MemoryPlan:
    bands = progress.model_dump()
    allowed = [2, 3] if sum(band["independent"] > 0 for band in bands.values()) >= 2 else [2]
    if allowed == [2]:
        return MemorySelection(pairs=2)
    parsed = ask(client, MEMORY_PROMPT, {"allowed": allowed, "progress": bands}, MEMORY_PLAN, 64)
    if isinstance(parsed, MemorySelection) and parsed.pairs in allowed:
        return parsed
    return FALLBACK


@router.post("/v1/episodes/memory-plan", response_model=MemoryPlan)
def memory_plan(progress: PracticeRequest) -> MemoryPlan:
    if sum(getattr(progress, word).independent > 0 for word in WORDS) < 2:
        return MemorySelection(pairs=2)
    return guarded_plan(select_memory, progress)


def guarded_plan(selector, progress: PracticeRequest):
    # One budget shared by every guest of this private, single-process preview.
    # Reserve before attempting inference and count failures against the budget.
    if os.getenv("PIPALO_BEDROCK") != "1" or not reserve():
        return FALLBACK
    try:
        return selector(runtime(), progress)
    except (BotoCoreError, ClientError, ValueError, KeyError, TypeError):
        return FALLBACK

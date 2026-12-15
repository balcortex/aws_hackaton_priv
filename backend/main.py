"""Stateless breakfast API. Guest state is held by the browser."""
from datetime import date, timedelta
from typing import Literal
from uuid import UUID

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum
from pydantic import BaseModel, ConfigDict, Field
from .planner import router as planner_router
from .room_speech import router as speech_router

app = FastAPI(title="Pipalo breakfast", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https://([a-z0-9-]+\.)?amplify\.app$",
    allow_origins=["https://d356rwb102czda.cloudfront.net"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)
app.include_router(planner_router)
app.include_router(speech_router)
handler = Mangum(app, lifespan="off")

Word = Literal["apple", "banana", "milk"]
Activity = Literal["find", "feed"]
INTERVALS = (1, 3, 7, 14, 30)


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Evidence(StrictModel):
    independent: int = Field(default=0, ge=0)
    assisted: int = Field(default=0, ge=0)
    misses: int = Field(default=0, ge=0)
    activities: list[Activity] = Field(default_factory=list, max_length=2)
    sessions: list[UUID] = Field(default_factory=list, max_length=3)
    days: list[date] = Field(default_factory=list, max_length=2)
    due: date | None = None
    interval: int = Field(default=0, ge=0, lt=len(INTERVALS))
    last_trial: UUID | None = None


class Trial(StrictModel):
    trial: UUID
    session: UUID
    day: date
    activity: Activity
    target: Word
    choice: Word
    helped: bool
    previous: Evidence


class Result(StrictModel):
    evidence: Evidence
    state: Literal["introduced", "recognized", "understood", "mastered"]


def summarize(e: Evidence) -> Result:
    state = "introduced"
    if e.independent + e.assisted >= 2:
        state = "recognized"
    if e.independent >= 3 and len(set(e.activities)) >= 2:
        state = "understood"
        if e.independent >= 5 and len(set(e.sessions)) >= 3 and len(set(e.days)) >= 2:
            state = "mastered"
    return Result(evidence=e, state=state)


@app.post("/v1/attempts")
def evaluate(turn: Trial) -> Result:
    """One terminal observation per trial. The browser serializes profile writes."""
    e = turn.previous.model_copy(deep=True)
    if turn.trial == e.last_trial:
        return summarize(e)
    e.last_trial = turn.trial
    correct = turn.choice == turn.target
    independent = correct and not turn.helped
    if independent:
        e.independent += 1
        for values, value, limit in (
            (e.activities, turn.activity, 2),
            (e.sessions, turn.session, 3),
            (e.days, turn.day, 2),
        ):
            if len(values) < limit and value not in values:
                values.append(value)
    elif correct:
        e.assisted += 1
    else:
        e.misses += 1

    if summarize(e).state == "mastered":
        if not independent or e.due is None:
            e.interval = 0
            e.due = turn.day + timedelta(days=1)
        elif turn.day >= e.due:
            e.interval = min(len(INTERVALS) - 1, e.interval + 1)
            e.due = turn.day + timedelta(days=INTERVALS[e.interval])
    return summarize(e)


@app.get("/v1/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

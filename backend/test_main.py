from datetime import date
from uuid import uuid4

from fastapi.testclient import TestClient

from .main import app

client = TestClient(app)


def turn(**changes):
    payload = dict(trial=str(uuid4()), session=str(uuid4()), day="2026-12-12",
                   activity="find", target="apple", choice="apple", helped=False, previous={})
    return payload | changes


def submit(payload):
    response = client.post("/v1/attempts", json=payload)
    assert response.status_code == 200, response.text
    return response.json()


def test_help_retries_and_wrong_choices():
    first = turn(helped=True)
    result = submit(first)
    assert submit(first | dict(previous=result["evidence"])) == result
    result = submit(turn(helped=True, previous=result["evidence"]))
    assert result["state"] == "recognized"
    result = submit(turn(choice="milk", previous=result["evidence"]))
    assert result["evidence"]["independent"] == 0
    assert result["evidence"]["misses"] == 1


def test_require_distinct_activities_sessions_days_and_schedule_reviews():
    result = {"evidence": {}}
    same_session = str(uuid4())
    for _ in range(5):
        result = submit(turn(session=same_session, previous=result["evidence"]))
    assert result["state"] == "recognized"
    result = submit(turn(activity="feed", previous=result["evidence"]))
    assert result["state"] == "understood"
    result = submit(turn(previous=result["evidence"]))
    assert result["state"] == "understood"
    result = submit(turn(day="2026-12-13", previous=result["evidence"]))
    assert result["state"] == "mastered"
    assert result["evidence"]["due"] == "2026-12-14"
    for delta in (3, 7, 14, 30, 30):
        before = result["evidence"]["due"]
        result = submit(turn(day=before, previous=result["evidence"]))
        assert (date.fromisoformat(result["evidence"]["due"]) - date.fromisoformat(before)).days == delta
    result = submit(turn(helped=True, day=result["evidence"]["due"], previous=result["evidence"]))
    assert result["state"] == "mastered"
    assert result["evidence"]["interval"] == 0


def test_refuse_arbitrary_content():
    for extra in ({"target": "unsupported"}, {"prompt": "unexpected"}, {"previous": {"audio": "x"}}):
        assert client.post("/v1/attempts", json=turn(**extra)).status_code == 422

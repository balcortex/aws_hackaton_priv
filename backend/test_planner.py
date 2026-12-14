import json
from unittest.mock import Mock

import pytest
from botocore.exceptions import ReadTimeoutError
from fastapi.testclient import TestClient

from backend import planner
from backend.main import app


PROGRESS = {
    "apple": {"independent": 3, "support": 0},
    "banana": {"independent": 0, "support": 2},
    "milk": {"independent": 0, "support": 0},
}


@pytest.fixture
def model(monkeypatch):
    service = Mock()
    monkeypatch.setenv("PIPALO_BEDROCK", "1")
    monkeypatch.setattr(planner, "_calls", 0)
    monkeypatch.setattr(planner, "runtime", lambda: service)
    return service


@pytest.mark.parametrize(("raw", "expected"), [
    ('```json\n{"first":"banana"}\n```', {"first": "banana"}),
    ('{"first":"apple"}', {"action": "fallback"}),
    ('{"first":"banana","dialogue":"arbitrary text"}', {"action": "fallback"}),
    ("unstructured output", {"action": "fallback"}),
])
def test_model_selection_contract(model, raw, expected):
    model.converse.return_value = {
        "stopReason": "end_turn", "output": {"message": {"content": [{"text": raw}]}},
    }
    response = TestClient(app).post("/v1/episodes/plan", json=PROGRESS)
    assert response.json() == expected
    payload = model.converse.call_args.kwargs["messages"][0]["content"][0]["text"]
    assert '"eligible":["banana","milk"]' in payload
    assert set(json.loads(payload)) == {"eligible", "progress"}


def test_planner_timeout_budget_and_private_input(model, monkeypatch):
    monkeypatch.setattr(planner, "MAX_CALLS", 1)
    model.converse.side_effect = ReadTimeoutError(endpoint_url="fixture")
    with TestClient(app) as client:
        response = client.post("/v1/episodes/plan", json={**PROGRESS, "name": "synthetic fixture"})
        assert response.status_code == 422
        for _ in range(2):
            assert client.post("/v1/episodes/plan", json=PROGRESS).json() == {"action": "fallback"}
    model.converse.assert_called_once()


@pytest.mark.parametrize(("milk_level", "expected"), [
    ("two", {"apple": "english", "banana": "two", "milk": "two"}),
    ("english", {"action": "fallback"}),
])
def test_feed_difficulty_is_checked_per_word(model, milk_level, expected):
    model.converse.return_value = {
        "stopReason": "end_turn",
        "output": {"message": {"content": [{"text": json.dumps(
            {"apple": "english", "banana": "two", "milk": milk_level}
        )}]}},
    }
    response = TestClient(app).post("/v1/episodes/feed-plan", json=PROGRESS)
    assert response.json() == expected
    payload = json.loads(model.converse.call_args.kwargs["messages"][0]["content"][0]["text"])
    assert payload["allowed"]["milk"] == ["two"]
    assert model.converse.call_args.kwargs["inferenceConfig"]["maxTokens"] == 64


def test_memory_pair_cap_and_strict_selection(model):
    client = TestClient(app)
    url = "/v1/episodes/memory-plan"
    assert client.post(url, json=PROGRESS).json() == {"pairs": 2}
    model.converse.assert_not_called()
    eligible = {**PROGRESS, "milk": {"independent": 1, "support": 0}}
    for raw, result in [
        ('{"pairs":3}', {"pairs": 3}),
        ('{"pairs":6}', {"action": "fallback"}),
        ('{"pairs":3,"phrase":"unapproved"}', {"action": "fallback"}),
    ]:
        model.converse.return_value = {
            "stopReason": "end_turn",
            "output": {"message": {"content": [{"text": raw}]}},
        }
        assert client.post(url, json=eligible).json() == result


def test_room_generation(model, monkeypatch):
    client = TestClient(app)
    path = "/v1/room/question"
    request = {"kinds": ["animal", "wonder"], "animals": ["dog", "cat", "elephant"],
               "fruits": ["apple", "banana", "grape"], "colors": ["pink", "blue", "red"]}
    fallback = {"action": "fallback"}
    for invalid in [{"name": "fixture"}, {"animals": ["cat","dog","private"]},
                    {"colors": ["pink","pink","pink"]}]:
        assert client.post(path, json={**request, **invalid}).status_code == 422
    model.converse.assert_not_called()
    valid = {
        "kind": "wonder", "item": "elephant", "color": "pink", "count": 4,
        "motion": "hop", "mood": "surprised", "style": "playful",
    }
    for raw, expected in [
        (valid, valid),
        ({**valid, "item": "apple"}, fallback),
        ({**valid, "item": "rabbit"}, fallback),
        ({**valid, "kind": "like"}, fallback),
        ({**valid, "color": "green"}, fallback),
        ({**valid, "count": 6}, fallback),
        ({**valid, "mood": "angry"}, fallback),
        ({**valid, "style": "sarcastic"}, fallback),
        ({**valid, "line": "Untrusted text"}, fallback),
    ]:
        model.converse.return_value = {
            "stopReason": "end_turn",
            "output": {"message": {"content": [{"text": json.dumps(raw)}]}},
        }
        assert client.post(path, json=request).json() == expected
    payload = json.loads(model.converse.call_args.kwargs["messages"][0]["content"][0]["text"])
    assert payload == request
    model.converse.side_effect = ReadTimeoutError(endpoint_url="fixture")
    assert client.post(path, json=request).json() == fallback
    monkeypatch.setattr(planner, "MAX_CALLS", 10)
    assert client.post(path, json=request).json() == fallback
    assert model.converse.call_count == 10

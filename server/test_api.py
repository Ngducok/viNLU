import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import app
from nlu import spans

CASES = json.loads((Path(__file__).resolve().parent.parent / "tests" / "fixture.json").read_text(encoding="utf-8"))
client = TestClient(app)


def ask(text, **extra):
    return client.post("/predict", json={"text": text, **extra})


@pytest.mark.parametrize("case", CASES, ids=lambda c: c["text"])
def test_matches_reference(case):
    res = ask(case["text"])
    body = res.json()

    assert res.status_code == 200
    assert body["intent"] == case["intent"]
    assert body["confidence"] == pytest.approx(case["prob"], abs=5e-4)
    assert body["tags"] == case["tags"]


def test_returns_slots_and_top():
    body = ask("Đặt báo thức lúc 6 giờ sáng mai", top=5).json()

    assert body["words"][0] == "Đặt"
    assert [t["intent"] for t in body["top"]][0] == body["intent"]
    assert len(body["top"]) == 5
    assert body["slots"] == [
        {"type": "time", "text": "6 giờ sáng", "start": 4, "end": 7},
        {"type": "date", "text": "mai", "start": 7, "end": 8},
    ]


def test_marks_unknown_words():
    assert ask("xyz qwe").json()["unknown"] == ["xyz", "qwe"]


def test_spans_start_new_group_on_stray_inside_tag():
    words = ["a", "b", "c", "d"]
    tags = ["I-date", "I-time", "O", "I-time"]

    assert [s["type"] for s in spans(words, tags)] == ["date", "time", "time"]


@pytest.mark.parametrize("payload", [{"text": ""}, {"text": "   "}, {"text": "a" * 501}, {"text": "ok", "top": 0}, {}])
def test_rejects_bad_input(payload):
    assert client.post("/predict", json=payload).status_code == 422


def test_declares_utf8():
    assert ask("bật đèn").headers["content-type"] == "application/json; charset=utf-8"


def test_info_and_health():
    assert client.get("/health").json() == {"ok": True}
    assert client.get("/info").json()["intents"] == 60

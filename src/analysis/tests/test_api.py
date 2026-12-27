"""TC-07 (contract), TC-04 (reliability), TC-09 (secret)."""
import json

import pytest
from fastapi.testclient import TestClient

from scirevia_analysis import api

BODY = {"jobId": "j_812", "citations": [{"id": "c1", "text": "Links no longer opened.", "refIndex": 1},
                                         {"id": "c2", "text": "Another claim.", "refIndex": 2}],
        "sources": {"1": "After five years the links no longer opened."}}


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("INTERNAL_SECRET", "test-only")
    sent = []
    monkeypatch.setattr(api, "send_result", lambda job, payload: sent.append((job, payload)))
    c = TestClient(api.app)
    c.sent = sent
    return c


def post(client, body=BODY, secret="test-only"):
    return client.post("/analyze/citations", json=body, headers={"X-Internal-Secret": secret})


def test_accepts_job_and_calls_back(client):
    assert post(client).status_code == 202
    job, payload = client.sent[0]
    assert job == "j_812" and payload["status"] == "done"
    assert [r["label"] for r in payload["results"]] == ["supported", "source_unavailable"]
    json.dumps(payload)


@pytest.mark.parametrize("secret", ["", "wrong"])
def test_wrong_secret(client, secret):
    assert post(client, secret=secret).status_code == 401 and client.sent == []


def test_job_id_cannot_change_the_callback_path(client):
    assert post(client, {**BODY, "jobId": "../../auth/login"}).status_code == 422


def test_failed_check_is_reported(client, monkeypatch):
    monkeypatch.setattr(api, "verify", lambda *a: 1 / 0)
    assert post(client).status_code == 202
    assert client.sent[0][1]["status"] == "failed"

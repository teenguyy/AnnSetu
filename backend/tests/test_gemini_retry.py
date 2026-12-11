"""Retry behaviour of the Gemini client: backoff between attempts and one shared time budget
that keeps every call inside the 60 s Vercel function limit."""
import asyncio

import httpx
import pytest

from app import gemini as g
from app.config import Settings


def client_with(statuses: list[int]):
    seen: list[dict] = []

    def handler(req: httpx.Request) -> httpx.Response:
        status = statuses[min(len(seen), len(statuses) - 1)]
        seen.append({"timeout": req.extensions.get("timeout", {}).get("read"), "body": req.content})
        if status != 200:
            return httpx.Response(status, json={"error": "x"})
        return httpx.Response(200, json={"choices": [{"message": {"content": "ok"}}]})

    s = Settings(supabase_url="https://sb.test", supabase_anon_key="anon", gemini_api_key="k",
                 gemini_base_url="https://ai.test")
    return g.Gemini(s, httpx.AsyncClient(transport=httpx.MockTransport(handler))), seen


@pytest.fixture
def sleeps(monkeypatch):
    slept: list[float] = []

    async def fake_sleep(d):
        slept.append(d)

    monkeypatch.setattr(g.asyncio, "sleep", fake_sleep)
    return slept


def test_rate_limited_then_ok_backs_off_once(sleeps):
    ai, seen = client_with([429, 200])
    assert asyncio.run(ai.chat([{"role": "user", "content": "hi"}])) == "ok"
    assert len(seen) == 2
    assert len(sleeps) == 1 and 0 < sleeps[0] <= g.BACKOFF_BASE_S


def test_backoff_grows_and_falls_back_to_second_model(sleeps):
    ai, seen = client_with([500, 500, 200])
    assert asyncio.run(ai.chat([{"role": "user", "content": "hi"}])) == "ok"
    assert len(seen) == 3
    assert sleeps[1] >= sleeps[0]  # 2nd pause is drawn from [0.5, 1.0] s, the 1st from [0.25, 0.5] s
    assert b"gemini-flash-latest" in seen[2]["body"]  # last attempt uses the fallback model


def test_every_attempt_fits_the_time_budget(sleeps):
    ai, seen = client_with([503])
    with pytest.raises(g.AIUnavailable):
        asyncio.run(ai.chat([{"role": "user", "content": "hi"}]))
    assert len(seen) == 3
    assert all(s["timeout"] <= g.ATTEMPT_TIMEOUT_S for s in seen)
    assert g.TOTAL_BUDGET_S < 60  # Vercel maxDuration for api/index.py


def test_no_retry_when_budget_is_spent(sleeps, monkeypatch):
    ai, seen = client_with([503])
    monkeypatch.setattr(g, "TOTAL_BUDGET_S", g.MIN_ATTEMPT_S + 0.1)  # room for one attempt only
    with pytest.raises(g.AIUnavailable):
        asyncio.run(ai.chat([{"role": "user", "content": "hi"}]))
    assert len(seen) == 1 and sleeps == []


def test_client_errors_are_not_retried(sleeps):
    ai, seen = client_with([400])
    with pytest.raises(g.AIUnavailable, match="rejected"):
        asyncio.run(ai.chat([{"role": "user", "content": "hi"}]))
    assert len(seen) == 1

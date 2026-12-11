---
name: backend-reliability
description: Production backend concepts that vibe-coded apps usually skip (timeouts, retries with exponential backoff, idempotency, race conditions and locking, indexing, N+1 queries, connection pooling, caching, cron jobs, webhooks with signing, message queues, CI/CD and more), mapped to AnnSetu's real stack with what's already handled and what to do next. Use when building or reviewing anything in backend/, sql/, api/ or data-fetching code, when preparing for more users, or when asked about scale, reliability, "will it break", or 10k users.
---

# Backend reliability (AnnSetu)

Source: a "who's gonna tell vibe coders about…" list: caching, load balancing, reverse proxies, API
gateways, CI/CD, Docker, Kubernetes, service discovery, circuit breakers, timeouts, retries, exponential
backoff, idempotency, message queues, pub/sub, event-driven architecture, distributed transactions, saga
pattern, dead letter queues, cron jobs, WebSockets, server-sent events, database indexing, query
optimisation, N+1 queries, connection pooling, read replicas, sharding, partitioning, replication, leader
election, CAP theorem, eventual consistency, optimistic and pessimistic locking, distributed locks, race
conditions, webhooks, HMAC signing, WhatsApp templates, Meta Graph API, QStash, Postgres and Redis.

Not all of these apply. AnnSetu is a static React site on Vercel, Supabase (Postgres, Auth, Realtime,
Storage, pg_cron) and a small FastAPI function. Use the right tool for this size, not the whole list.

## Applies now: status and rule
| Concept | AnnSetu status | Rule |
|---|---|---|
| Timeouts | httpx client 30 s; FCM 15 s; Gemini calls share a 50 s budget (`backend/app/gemini.py`) because the Vercel function is capped at 60 s (`vercel.json`). | Every outbound call has a timeout shorter than the caller's own limit. |
| Retries + exponential backoff | Gemini retries 429/5xx with jittered backoff (0.25–4 s), primary model twice then fallback; 4xx is not retried. Tested in `backend/tests/test_gemini_retry.py`. | Retry only transient errors, back off with jitter, cap attempts by a time budget. |
| Idempotency (double submit) | `AsyncForm` and `Btn` (src/ui.jsx) block re-entry synchronously; covered by the "DOUBLE SUBMIT" UI test. | Every action that creates something must be safe to trigger twice. For the API, add an idempotency key if a client can retry a POST. |
| Race conditions / pessimistic locking | `create_request`, `respond_request`, `confirm_pickup` and `_release_request` lock rows with `SELECT … FOR UPDATE` and change quantities with atomic `qty = qty ± n` updates. | Quantity and status changes happen only inside security-definer SQL functions that lock the row. Never read-modify-write from the client. |
| Database indexing | All FKs are indexed after `sql/annsetu_schema_part14_fk_indexes.sql` (written, **apply with owner approval**). | Index every FK and every column used in `where`/`order by` on growing tables. Check with the FK-without-index query below. |
| N+1 queries | None found in the frontend (only `discover.jsx` loops create_request per tray item, which is intentional, small and per-item). | Fetch lists with one query plus joins or `in (...)`, never one query per row in a loop. |
| Connection pooling | The browser and the API go through Supabase's REST/PostgREST (pooled by Supabase). If anything connects to Postgres directly (DATABASE_URL), use the Supavisor pooler URL (transaction mode). | No direct Postgres connections from serverless functions without the pooler. |
| Cron jobs | pg_cron expires listings and refreshes landing snapshots. | Jobs are idempotent and safe to run late or twice. |
| Realtime (WebSockets) | Supabase Realtime channels plus a 45 s polling fallback for notifications, requests and tracking. | Unsubscribe on unmount; always keep a fallback. |
| Webhooks + HMAC/secret signing | `/push/send` checks a shared secret against its SHA-256 with `hmac.compare_digest`; AI review writes need `ai_review_secret`. | Every inbound webhook verifies a signature or secret in constant time and rejects replays where possible. |
| CI/CD | `.github/workflows/checks.yml` runs build, UI tests, launch audit, ruff and pytest on every push and PR. Deploys stay manual (Vercel). | Nothing merges red. Never auto-deploy to production. |
| Caching | Static assets are cached by Vercel's CDN; public data reads are small. | Add caching only for a measured hotspot (for example a landing snapshot table), and always with an expiry. |

## Not needed at AnnSetu's size (say so, don't build it)
Kubernetes, service discovery, sharding, read replicas, leader election, distributed transactions, sagas,
and distributed locks: Supabase plus serverless covers this scale. Postgres row locks are enough. Revisit
only with measured load (k6 test against 10k users) showing a real bottleneck.

## Worth adding later when the feature appears
- **Message queue / dead letter queue** (for example QStash or a Postgres `jobs` table) when emails, SMS or WhatsApp
  messages are sent: retry failures, park repeated failures for an admin, never lose a notification.
- **WhatsApp templates (Meta Graph API)**: pickup alerts must use pre-approved templates, need user opt-in,
  and webhooks from Meta must be verified with the app-secret HMAC (`X-Hub-Signature-256`).
- **Circuit breaker** around Gemini if it starts failing often: skip AI review for a few minutes and
  let admins review manually, instead of every upload waiting for timeouts.
- **Redis** only for rate limiting across serverless instances or a measured caching need.

## Useful checks
- FKs without an index (read-only, run via the Supabase SQL editor or MCP):
  `select c.conrelid::regclass, a.attname from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum=c.conkey[1] where c.contype='f' and c.connamespace='public'::regnamespace and not exists (select 1 from pg_index i where i.indrelid=c.conrelid and i.indkey[0]=c.conkey[1]);`
- Functions that change quantities must contain `for update`: check with `pg_get_functiondef`.
- Before claiming "handles 10k users", run a load test and report the real p95 latency and error rate.

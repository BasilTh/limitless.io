# ADR-002: Redis-Backed Leaky Bucket for LLM Rate Limiting

## Status
Accepted

## Context
AI Interview and Quest Generation make expensive LLM API calls. In a serverless environment (Vercel), multiple function instances may serve the same user concurrently. We need:
- Burst protection: a user spamming interview answers shouldn't exhaust provider rate limits
- Shared state: rate limit counters must be consistent across serverless instances
- Atomicity: no race conditions between concurrent requests checking the same bucket

## Decision
Implement a **Leaky Bucket** algorithm backed by **Upstash Redis** with an **atomic Lua script**.

- **Upstash Redis**: REST-based Redis, compatible with serverless (no persistent TCP connections)
- **Leaky Bucket**: smooths bursts into a steady drip rate, more natural than fixed window
- **Lua Script**: single atomic operation — read bucket state, calculate leak, check capacity, update — no race conditions

Three separate buckets per user:
- `interview_probe`: 8 capacity, 2/sec leak, 1 token/call
- `quest_generate`: 10 capacity, 1/sec leak, 6 tokens/batch
- `ai_general`: 20 capacity, 5/sec leak, 1 token/call

## Alternatives Considered

**Fixed Window Counter**
- Rejected: allows burst at window boundaries (2x rate for 1 second)
- Considered: simpler implementation

**Sliding Window Log**
- Rejected: stores every request timestamp, higher memory per user
- Considered: more precise than fixed window

**Token Bucket**
- Rejected: similar to leaky bucket but allows larger bursts — we want smooth pacing
- Considered: more common in cloud provider documentation

**In-memory rate limiting (no Redis)**
- Rejected: doesn't share state across serverless instances
- Considered: zero infrastructure cost

## Consequences

### Positive
- Smooth, predictable pacing of LLM calls
- Race-condition-free via atomic Lua execution
- Works across all Vercel serverless instances
- Cheap: Upstash free tier supports 10K commands/day

### Negative
- External dependency (Upstash Redis) — mitigated by fail-open policy
- Lua script requires Redis EVAL support (Upstash supports it)
- Adds ~5-10ms latency per rate limit check

### Neutral
- Fail-open on Redis outage means rate limiting degrades gracefully (no user-facing impact)

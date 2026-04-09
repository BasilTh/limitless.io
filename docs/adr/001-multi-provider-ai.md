# ADR-001: Multi-Provider AI via Vercel AI SDK

## Status
Accepted

## Context
Limitless.io v2.0 uses AI for interview probing, quest flavor generation, and the AI Warden chat. Different AI tasks have different characteristics:
- Quest flavor: high-throughput, needs fast responses, tolerates lower creativity
- Interview probing / creative writing: needs nuance, personality, deeper reasoning
- Warden chat: conversational, needs consistent persona

No single LLM provider excels at all three. Additionally, provider outages would block core features.

## Decision
Use **Vercel AI SDK** (`ai` package) as the abstraction layer with a task-type-based provider router:

| Task Type | Primary Provider | Fallback |
|-----------|-----------------|----------|
| Quest flavor generation | Gemini (fast, high-context) | Claude |
| Interview probing | Claude (nuanced, creative) | Gemini |
| Warden chat | Claude (persona consistency) | Gemini |

The router is implemented in `src/lib/ai/provider-router.ts` and selects the model before each call. Fallback triggers on 5xx errors or 3-second timeout.

## Alternatives Considered

**Single provider (Gemini only)**
- Rejected: vendor lock-in, single point of failure, weaker creative output
- Considered: simpler implementation, lower cost complexity

**OpenAI GPT-4**
- Rejected: higher cost per token, no significant advantage for this use case
- Considered: widest ecosystem support

**Self-hosted (Ollama/vLLM)**
- Rejected: operational complexity incompatible with serverless deployment on Vercel
- Considered: zero API costs, full control

## Consequences

### Positive
- No vendor lock-in — can swap providers with a config change
- Automatic failover maintains feature availability
- Each task uses the best-fit model

### Negative
- Two provider API keys to manage
- Slightly more complex prompt tuning (different models have different prompt sensitivities)
- Cost tracking requires per-provider monitoring

### Neutral
- Vercel AI SDK already supports both providers with identical streaming interface

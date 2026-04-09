# ADR-004: Rolling Context Window for Persistent AI Memory

## Status
Accepted

## Context
The AI Warden needs to "remember" the user across sessions — their personality, quest history patterns, interview answers, and ongoing conversation. LLM context windows are finite and expensive. We need a system that:
- Persists memory across browser sessions (not just conversation turns)
- Stays within a fixed token budget per AI call (~8K tokens for memory)
- Supports multiple memory streams (warden chat, interview data, quest patterns)
- Compresses old context without losing important information

## Decision
Implement a **rolling context window** stored in the `ai_memory` Postgres table with application-layer summarization.

**Three context streams per user:**
| Stream | `context_key` | Token Budget | Summarize At |
|--------|--------------|--------------|--------------|
| Warden conversation | `warden` | 4,000 tokens | 3,500 tokens |
| Interview answers | `interview` | 2,000 tokens | Rarely (one-time data) |
| Quest completion patterns | `quest_log` | 1,500 tokens | Weekly |

**Lifecycle:**
1. Each AI interaction appends rows (`role: user/assistant`)
2. When a stream's total `token_count` exceeds its summarize threshold, the app:
   a. Reads all rows for that stream
   b. Sends them to the AI with prompt: "Summarize this context, preserving key personality traits, decisions, and patterns"
   c. Deletes old rows
   d. Inserts a single `role: summary` row with the compressed content
3. On each AI call, context is assembled: `[system prompt] + [summary rows] + [recent messages]`

## Alternatives Considered

**Full chat log in DB, truncate on read**
- Rejected: unbounded storage growth, expensive reads, no intelligent compression
- Considered: simplest implementation

**Vector database (embeddings)**
- Rejected: over-engineered for single-user context retrieval, adds infrastructure dependency
- Considered: better semantic search for large memory stores

**Client-side localStorage**
- Rejected: lost on device change, no cross-session guarantee, size limits
- Considered: zero server cost

**Redis for memory**
- Rejected: memory is persistent data, not cache — wrong tool
- Considered: fast reads, but Upstash Redis is already used for rate limiting

## Consequences

### Positive
- Fixed token budget per AI call — predictable costs
- AI "remembers" across sessions with compressed, high-signal context
- Multiple streams keep concerns separated (chat memory doesn't crowd out quest patterns)
- Summarization preserves personality insights while discarding low-value turns

### Negative
- Summarization itself costs an AI call (mitigated: only triggers when budget exceeded)
- Lossy compression — some details lost in summary (acceptable: AI persona consistency matters more than exact recall)
- Token counting is estimated (tiktoken or character-based heuristic), not exact

### Neutral
- Summary quality depends on the AI model used for compression — using the same model for summary as for conversation ensures consistency

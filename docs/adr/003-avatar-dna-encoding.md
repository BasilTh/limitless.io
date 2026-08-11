# ADR-003: Avatar DNA String Encoding for Modular SVG System

## Status
Accepted

## Context
The avatar system uses 6 independently-selectable SVG layers (Environment, Clothes, Head, Eyes, Mouth, Weapons) plus a color palette and sigil choice. We need a canonical representation that:
- Uniquely identifies any avatar configuration
- Is stored efficiently in the database
- Can be parsed client-side for rendering without a database lookup
- Is human-readable for debugging
- Can be shared (e.g., in URLs or profile links)

## Decision
Encode the avatar as a colon-delimited string called **Avatar DNA**:

```
{env}:{clo}:{head}:{eye}:{mou}:{wpn}:{palette}:{sigil}
```

Example: `env_frost:clo_armor:head_hood:eye_visor:mou_mask:wpn_blade:cy:wolf`

- Stored in `profiles.avatar_dna` as `VARCHAR(100)`
- Parsed by `src/lib/avatar/dna.ts` into a typed object
- Each segment maps to a file in `public/avatar/{layer_type}/{variant_id}.svg`
- The `palette` segment maps to CSS custom properties on the avatar container

## Alternatives Considered

**JSONB column**
- Rejected: overkill for 8 fixed fields, slower to query/index, larger storage
- Considered: more extensible for future fields

**Numeric encoding (bitmask)**
- Rejected: not human-readable, fragile if variant count changes
- Considered: compact storage (single integer)

**Relational (separate columns per layer)**
- Rejected: 8 columns for one concept, awkward to pass around, no single canonical form
- Considered: type-safe at DB level, easier per-field queries

## Consequences

### Positive
- Single string = single source of truth, trivially copyable/shareable
- Human-readable for debugging: `env_frost:clo_armor:...` is self-documenting
- Fits in VARCHAR(100) — tiny storage footprint
- Client can render avatar from DNA alone (no extra DB query needed)

### Negative
- Schema changes (adding a 7th layer) require migration of all existing DNA strings
- No DB-level validation of individual segments (validated at application layer)

### Neutral
- Colon delimiter chosen over slash (URL-safe) and pipe (regex-safe)

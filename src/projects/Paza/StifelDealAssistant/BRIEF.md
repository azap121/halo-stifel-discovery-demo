# Stifel Deal Assistant — Tom & Jaime Discovery

## Intent

Adapt the William Blair Robbin agentic prototype (Datasite AI chat + right context canvas) into the Stifel discovery scaffold: one prototype both Tom Koula (Associate, process owner) and Jaime Bergaz (Analyst, room operator) can interact with, on the synthetic Project Aldgate sell-side software mandate with four parallel bidder groups (Falcon, Kestrel, Harrier, Osprey).

## Status: scaffold

Structure is final; content is placeholder pending Snowflake Cortex ("Quartet") telemetry. Every value to replace is marked — search the folder for `QUARTET(`:

- `P1` room profile (owner-side share, project shapes) → `rightCanvasFileData.ts`, evidence chips
- `P2` feature footprint → prompt cards in `state/copy.ts`
- `P3` night-shift/staging patterns → "Stage the client drop" prompt
- `P4` Q&A volumes, duplicate rates, response times → `qaTriageData.ts`, proposal copy
- `P6` Tom/Jaime named division of labor → `state/persona.ts`, Q&A owners, seat-flavored prompts

## Seat model

Top-bar toggle switches the signed-in persona (Tom ↔ Jaime) and resets the workspace so seats never share a mid-flight conversation. All assistant copy is seat-neutral ("you", "the deal team"). See `state/persona.ts`.

## Design question (carried from the prep pack)

Would a Stifel deal team let an agent run governed Q&A triage — and stage the room — if nothing went live until they approved every step? Which seat trusts it first?

## Scripted flow

Unchanged from the Robbin prototype: featured prompt → plan proposal (editable, approval-gated) → animated execution → Q&A triage readout with citations → Q&A table review → save batch. The "State of the room" (Tom) and "Stage the client drop" (Jaime) cards are freeform placeholders for future scripted flows.

## Lineage

Forked from `azap121/halo-william-blair-robbin-demo`, `src/projects/Paza/WilliamBlairQaSearch` (kept in-repo, unregistered, as reference). Session prep: Notion "Stifel Discovery — Tom Koula & Jaime Bergaz"; prompt pack and static exhibits in `manda-aOS/discovery/stifel-tom-koula-jaime-bergaz/`.

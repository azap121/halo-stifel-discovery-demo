# Stifel Deal Assistant — Tom & Jaime Discovery

## Intent

Adapt the William Blair Robbin agentic prototype (Datasite AI chat + right context canvas) into the Stifel discovery scaffold: one prototype both Tom Koula (Associate, process owner) and Jaime Bergaz (Analyst, room operator) can interact with, on the synthetic Project Aldgate sell-side software mandate with four parallel bidder groups (Falcon, Kestrel, Harrier, Osprey).

## Status: telemetry-calibrated (pre-session pass, 2026-07-16)

The 2026-07-16 Snowflake telemetry inverted the original seat hypothesis (the Associate seat does the raw operator work; the Analyst seat never touches the platform — Q&A runs over email in 11 of 12 multi-bidder rooms). The pre-session quick wins from `manda-aOS/discovery/stifel-tom-koula-jaime-bergaz/03-prototype-shaping-plan.md` are applied:

- Evidence chips show real firm-level aggregates (`qaTriageData.ts`) — aggregate-only; named-user numbers never appear.
- Seats relabeled: Tom = "Associate · runs the room" (in-room operator), Jaime = "Analyst · works ahead of the room" (outside-the-room bridge).
- The scripted flow is reframed as the email bridge: forwarded bidder Q&A thread → cited, governed batch, approval-gated.
- Headline bets: Tom = "State of the room" (the supervision layer he skips); Jaime = email Q&A ingestion.

Post-session iterations (bidder-group scaffolding flow, explicit email-parse step, MD-brief artifact, outside-the-room canvas concepts) are queued in the shaping plan §7. A few `rightCanvasFileData.ts` fixture markers remain — the synthetic Aldgate index was kept deliberately (plausible; telemetry doesn't contradict it).

## Seat model

Top-bar toggle switches the signed-in persona (Tom ↔ Jaime) and resets the workspace so seats never share a mid-flight conversation. The switcher toggles where the work lives relative to the room, not seniority. All assistant copy is seat-neutral ("you", "the deal team"). See `state/persona.ts`.

## Design question (carried from the prep pack)

Would a Stifel deal team let an agent run governed Q&A triage — and stage the room — if nothing went live until they approved every step? Which seat trusts it first?

## Scripted flow

Unchanged from the Robbin prototype: featured prompt → plan proposal (editable, approval-gated) → animated execution → Q&A triage readout with citations → Q&A table review → save batch. The "State of the room" (Tom) and "Stage the client drop" (Jaime) cards are freeform placeholders for future scripted flows.

## Lineage

Forked from `azap121/halo-william-blair-robbin-demo`, `src/projects/Paza/WilliamBlairQaSearch` (kept in-repo, unregistered, as reference). Session prep: Notion "Stifel Discovery — Tom Koula & Jaime Bergaz"; prompt pack and static exhibits in `manda-aOS/discovery/stifel-tom-koula-jaime-bergaz/`.

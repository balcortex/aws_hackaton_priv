# System architecture

This is a proposed design. [Release priorities](ROADMAP.md) determine when to add each component. The first live path is Pipo's Breakfast with a stateless Python API, validated Bedrock choices and reviewed Polly narration. Guest progress stays on the device.

## Runtime boundaries

```mermaid
flowchart TD
    H[Amplify Hosting] --> UI[Game and parent dashboard]
    UI <--> IDB[(Guest IndexedDB)]
    UI -->|Approved assets| A[S3 through controlled delivery]
    UI -->|HTTPS| G[API Gateway]
    UI -->|Parent sign-in| C[Cognito]
    G --> F[FastAPI via Mangum on Lambda]
    F --> E[Python learning rules]
    F -->|Bounded planning| B[Bedrock with Guardrails]
    F -->|Short authorized turn| T[Transcribe]
    F -->|Authenticated family only| D[(DynamoDB family records)]
    F -->|Editorial or authorized work| Q[SQS]
    Q --> W[Worker Lambdas]
    W --> B
    W -->|Approved scripts| P[Polly]
    P -->|Reviewed clips| A
```

Use CloudWatch for content-free counters, latency, throttling and failure alerts. Control AWS access through scoped roles. Keep credentials and signing material out of the browser. The diagram shows logical flows. A worker handles the handoff from generated speech to reviewed assets.

## Proposed repository layout

| Path | Responsibility |
| --- | --- |
| `apps/game/` | Vite and TypeScript shell, accessible controls, PixiJS scenes, GSAP timelines and Howler.js playback |
| `apps/dashboard/` | React and TypeScript parent views, charts, controls and optional registration |
| `packages/` | Shared browser types generated from OpenAPI, local profile adapter, UI components and asset loaders |
| `backend/` | Python FastAPI routes, Pydantic schemas, learning rules, safety checks, provider adapters, workers and pytest tests |
| `infrastructure/` | Python CDK stacks, scoped roles, operational limits and deployment outputs |
| `content/` | Versioned vocabulary, reviewed templates, branches, manifests, fixtures and locale strings |
| `assets/` | Original artwork, approved audio and attribution records |

Serve the game and dashboard under one origin so the parent view can read the same guest IndexedDB store. Keep the API base URL configurable. Set interface and native locale to `es-MX`, target to `en-US`. Keep user-facing strings out of logic. Generate TypeScript types from reviewed API schemas, with contract tests for version drift.

## One playthrough

The private breakfast preview implements a bounded version of the planner. As a returning learner starts discovery, the browser sends independent and support counts for apple, banana and milk, each capped at three. The server allows Nova Lite to choose the first Find It target from the least independently practiced words. The browser checks the selection against the same eligibility rule and retains the remaining foods. It starts with its local choice if the response has not arrived by the transition. Audio, pictures, difficulty thresholds and scoring still resolve through the breakfast catalog and learning rules.

1. On the first gesture load the approved episode manifest and a short fallback scene. Open the local profile or validate a registered family session.
2. Request the next scene with the active branch, eligible concepts and compact evidence bands. The server intersects these with its trusted catalog and policy. The planner may select only a compatible plan. Validate before returning IDs.
3. Load illustration and narration assets by manifest ID. Preload the next likely branches. Keep taps and feedback independent of model latency. A timeout or rejected plan uses an approved default.
4. For a guest, submit just the target's relevant counters, trial and session evidence to the stateless Python evaluator. The browser applies the returned update and checkpoint atomically in IndexedDB, keyed by event ID. Never persist the guest state in AWS. Treat guest scores as untrusted for authorization and spending.
5. For a registered profile, derive family scope from verified identity and check child ownership. Apply the same rules against server state. Commit the event, versioned progress and any reward exactly once. Reject stale writes and reconcile before retrying.
6. Restore the last completed checkpoint on interruption. If an in-flight request fails, retain the pending event ID and retry safely when connected. The dashboard reads the relevant adapter and reports only confirmed results.

## Proposed API contracts

Feed Me prefetches a separate plan after Find It updates the learner's progress. Both sides validate a difficulty for each of the three foods. Zero independent successes permit two pictures, one or two permit up to three with Spanish framing, and three or more also permit the approved English question. The learner chooses the serving order. The browser checkpoints the selected difficulties with that branch, using a local plan if inference is unavailable or late. Both planning endpoints share the private preview's call allowance.

Memorama uses `POST /v1/episodes/memory-plan` with the same capped word evidence. An independent success on at least two foods permits a three-pair board. The response contains only the pair count or fallback. A two-pair board is available immediately, and any later selection is ignored once a card has been flipped. The round stays in memory, respects the family timer, and leaves the breakfast checkpoint and listening scores intact. All three planners share the call allowance.

| Operation | Minimum request | Response and constraints |
| --- | --- | --- |
| `GET /v1/catalog` | Locale pair and catalog version | Approved IDs, compatibility, asset references and version |
| `POST /v1/episodes/plan` | Episode, scene, branch, interest IDs and evidence bands | Validated plan IDs or approved fallback |
| `POST /v1/attempts` | Event and trial IDs, target evidence, answer and assistance | Deterministic update, review date and next checkpoint |
| `POST /v1/voice/intent` | Authorized short audio turn and expected intent set | Allowed intent or uncertainty. No raw transcript in the response |
| `POST /v1/reports` | Parent access and minimal aggregate statistics | Validated Spanish report or template |
| `POST /v1/family/import` | Authenticated parent, explicit selection, import ID and validated local snapshot | Confirmed counts and idempotent receipt |
| `DELETE /v1/family/profiles/{id}` | Verified parent and authorized child scope | Deletion status and invalidation of pending jobs |

Endpoints are design targets. Local guest settings and deletion need no family API. Do not accept arbitrary prompts, raw speech markup, storage paths or client-supplied AWS resource identifiers.

## Persistence and asynchronous work

- **Guest.** Keep preferences, progress, review dates, time totals, choices, rewards and reports on the current browser. No automatic expiry. Use short-lived in-memory processing for personalized requests. Never place guest history in shared caches, job payloads or logs.
- **Registered.** Use Cognito for parent identity. Scope DynamoDB records by family and profile, with distinct records for evidence, deduplication, checkpoints and rewards. Keep account identity separate. On import, validate against the catalog, create a new destination profile, verify the receipt, then offer local cleanup. Failed import leaves the local copy intact.
- **Demo.** Use a separate fixture namespace and a reset action. No real child data, registration dependency or merging into families.
- **Workers.** Use SQS for approved content preparation, reusable branch planning, and authorized registered reports. Carry IDs and versions, recheck permissions, handle duplicate delivery, cap retries, and isolate failed jobs. Cache only reusable approved content by version, language, voice and phrase. Personalization for guests stays request-scoped.

## Environments and failures

| Mode | Intended dependencies |
| --- | --- |
| Local | Vite, local FastAPI, mock auth and planner, reviewed sample audio, IndexedDB and optional DynamoDB Local for family tests |
| Standalone demo | Serve a self-contained demo build with fictional fixtures, scripted branches and prepared audio. No AWS credentials or registration. Label simulated integrations. |
| Live | Amplify and deployed API using configured AWS providers. Demo selector and regular guest play remain distinct. |

The product is online-only. A self-contained demonstration is a separate presentation aid. With a failed AI call, keep playing approved content. With a lost connection to the evaluator, pause at a safe checkpoint and offer retry. With denied voice access, offer touch. With a budget block, skip paid requests. Never enable mock authentication in a deployed family API.

Use Vitest for scene transitions, profile isolation, duplicate events, timers and audio lifecycle. Use pytest for scoring, schema rejection, provider failures, budget gates and family authorization. Test the deployed browser path with synthetic data and a live service request before making a demo claim.

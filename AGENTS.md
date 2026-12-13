# Working on Pipalo

This is the private development repository. Read [the roadmap](ROADMAP.md) and the relevant design document before changing behavior. Treat unchecked roadmap entries as planned work. Start with [Pipo's Breakfast](GAME_DESIGN.md#pipos-breakfast) and keep it playable while adding features.

## Language and scope

- Write source, identifiers, comments, prompts, technical documentation and commit messages in English. Preserve the supplied Spanish wording of [reglas.md](reglas.md) and [reto.md](reto.md).
- Use Spanish for the game interface, parent dashboard and onboarding. Keep English learning inserts explicit and localizable. Default to `es-MX` for guidance and `en-US` for learning.
- Use original flat cartoon artwork, portrait layouts and touch-first controls. Keep a complete path without reading, dragging or microphone access. See the [design system](DESIGN_SYSTEM.md).
- Follow [product requirements](PRD.md) for feature parity. Guest profiles stay in IndexedDB. Registration adds synchronization and recovery. Do not introduce offline installation or background sync.

## Engineering boundaries

- Follow the [architecture](ARCHITECTURE.md). Use TypeScript for the browser, Python for backend rules, FastAPI and CDK. Keep provider adapters replaceable with deterministic fixtures.
- Keep the [learning rules](LEARNING_ENGINE.md) versioned and testable. Prevent duplicate scoring and grants. Track speaking separately. Preserve earned levels.
- Follow [AI safety](AI_SAFETY.md). Restrict child-facing content to reviewed templates and combinations. Reject invalid plans before rendering. Never synthesize untrusted prose or retain child audio or transcripts.
- Keep credentials, tokens, personal data and private deployment outputs out of the repository, browser bundle, analytics and logs. Use synthetic fixtures. Follow the [AWS setup guide](AWS_SETUP.md) for budget controls.

## Verification and release

Use the repository's actual scripts and environment once they exist. Document reproducible setup and test commands when scaffolding the first app. Use Vitest for browser behavior and pytest for Python. For changes to gameplay, check a portrait phone and desktop, microphone denial, an assisted answer, resume and the parent summary. For provider changes, exercise malformed output, timeout, budget fallback and sensitive-data handling.

Keep this repository private. Publish only a reviewed snapshot with fresh history to a separate public repository for submission. Distinguish working features, simulated behavior and planned work in documentation and demo materials.

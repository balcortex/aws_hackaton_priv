# Playable-first roadmap

**Submission closes December 14, 2026 at 23:59 UTC−6.** Protect time for a public release, a working demo and one video of at most five minutes. The [official rules](reglas.md) and [challenge](reto.md) govern submission. This plan is in English for development.

## P0 · A playable breakfast

Start account preparation alongside the browser work. Keep every completed milestone demonstrable. Stabilize the submission candidate before adding optional scope.

- [x] Set up Vite, the TypeScript game, Python FastAPI, tests and shared API types with a fixed breakfast script.
- [x] Build the portrait home, Pipo and one episode with a real branch. Implement Find It, Feed Me and Repeat After Me with narration and a silent continue route.
- [x] Generate prototype Polly clips for Pipo's Breakfast, prepare three voice auditions and support browser speech fallback.
- [x] Connect [Pipo's eight voice profiles](VOICE.md) and Polly speech marks to mouth shapes, gestures, captions and teaching cues.
- [x] Add Pipo's [physical reactions](VOICE.md#pipos-movement) to home play, answers, eating, drinking and gifts. Verify that interrupting motion leaves scoring intact.
- [x] Add Spanish guidance, English vocabulary, progressive assistance, replay, checkpoints and a reward that survives refresh. Implement the [evidence rules](LEARNING_ENGINE.md) with boundary tests.
- [x] Store guest progress on the device. Provide a protected Spanish parent summary, default time controls and local deletion. Keep microphone capture off until the authorized speech path is ready.
- [ ] Review the full script, word pronunciations, same-voice clips and activity timing before a child-facing release.
- [x] Integrate live Bedrock selection for the first Find It target in the private preview. Validate the response and resolve it through the existing art and Polly catalog. Verify a genuine model decision with synthetic progress and exercise the fallback in tests.
- [x] Adapt Feed Me difficulty with Bedrock and approved voice clips, using a local plan when needed.
- [ ] Add shared rate and spending controls before enabling live planning in a public deployment. Follow the [AWS setup guide](AWS_SETUP.md).
- [ ] Deploy an HTTPS build. Test with a clean browser, desktop mouse and a portrait phone. Keep an independent fixture-based demo available for presentation failures.
- [ ] Prepare the separate public source snapshot, English README, online link and timed video. Update them if later features ship.

**Exit test.** Start as a guest without credentials. Hear Pipo, make a wrong choice, get help, take either branch, skip speaking, earn a gift and reload. The parent summary distinguishes assisted and independent trials. Resume without duplicating the gift. Repeat with the planner unavailable. Confirm a normal live run uses AWS and that no guest profile appears in cloud storage.

## P1 · Target experience

- [ ] Add Luna, Momo, their themes and three episodes per animal. Verify a word introduced by one pet appears at the right difficulty with another.
- [x] Add Memorama for the three breakfast foods, with bilingual picture pairs and an adaptive board of two or three pairs.
- [ ] Expand Memorama to six pairs as approved vocabulary grows. Add Color Magic and Where Does It Go? Publish reviewed vocabulary toward the 50–100 word target, matching art and audio across all six activities.
- [ ] Introduce the growing tree, souvenirs, selectable rewards, interactive toys, pet care and customization.
- [ ] Enable short Transcribe interactions after [voice and consent checks](AI_SAFETY.md). Verify guest and family parity, revocation, silence and recognition errors. Never require a spoken answer.
- [ ] Add fictional Panda, Zorro and Tigre profiles, visibly labeled. Compare the same episode at different levels. Isolate reset and history from real profiles.
- [ ] Generate parent recommendations from structured statistics. Limit spoken companion material to approved content.

**Exit test.** Play each branch and activity without a microphone. Compare beginner and advanced prompts under the same story objective. Verify profile isolation, earned levels, daily time limits and the reset of fictional data.

## P2 · Extended experience

- [ ] Add Cognito parent sign-in, multiple family profiles, DynamoDB persistence, explicit migration, cross-device recovery and deletion. Preserve guest feature access.
- [ ] Expand dashboard views, add optional cooperative activities and detailed trends, and test against real event totals.
- [ ] Complete bespoke animations and richer home interactions. Expand the reviewed curriculum and advanced competency tests toward 200 mastered words.
- [ ] Exercise import retries, deletion during background jobs, account isolation, full review cycles and provider failures.

## Submission checklist

| Judging criterion | Evidence to show |
| --- | --- |
| AWS services · 35% | Trace a real request, validated response and clip reuse. Show the deployed architecture and only services actually used. |
| Technological impact · 25% | Demonstrate play without reading or speaking, plus a parent seeing what needs reinforcement. |
| Innovation · 25% | Show the same target with different assistance and explain how evidence changes the next interaction. Distinguish demo fixtures from observed events. |
| Functional software and deliverables · 15% | Provide a working browser link, public code with a reproducible README and a focused video. |

- [ ] Confirm original team work during the official period, participant eligibility, attribution, asset permissions, team roster and the organizer's latest written requirements.
- [ ] Keep `aws_hackaton_priv` private. Export reviewed files to a fresh, separate public repository. Exclude private notes, event copies unless cleared, credentials, environment files, generated infrastructure state, personal data and private Git history. Check the exported files and history for secrets.
- [ ] Test the public README instructions from a clean checkout. Open the public repository, live game and video links signed out. Confirm the README explains the game, local setup, real AWS integrations, demo controls, limitations and asset credits.
- [ ] Record one team video. Aim for 4 minutes 30 seconds. Use 30 seconds for the goal, 2 minutes for gameplay, 1 minute for AWS and safety, 45 seconds for the dashboard and 15 seconds to close. Show no sensitive information. Verify the final runtime does not exceed five minutes.
- [ ] Submit the links through the official event channel before the deadline and retain confirmation. Keep the demo available during judging and monitor charges.

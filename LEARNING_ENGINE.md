# Learning engine

Python owns the versioned rules for practice, mastery, review and progression. Bedrock may choose among eligible content IDs. It cannot grade attempts, set scores, create rewards or change review dates.

## Evidence per child and concept

Track a stable concept ID, locale pair, exposure count, assisted and independent successes, unique activity types, session IDs, local practice dates, last attempt, next review, review interval index and highest demonstrated state. Track spoken practice separately. A concept can represent a noun, a combination, an instruction or story comprehension.

Process each event once using an event ID and trial ID. Attach the activity, target, available choices, prompt language, outcome, hints, timestamp and session. Retrying the same request must return the same result. A refresh resumes the session. Time zones and the definition of a local day must be consistent for one profile.

| Evidence | What counts |
| --- | --- |
| Exposure | Completed introduction or replay. No correct answer implied. |
| Assisted success | Correct choice after a translation, demonstration, picture match, answer-revealing cue, elimination or earlier mistake in that trial. Muting reveals the picture and marks the current trial as assisted even if sound is restored. |
| Independent success | First correct choice on a fresh prompt among plausible alternatives, without assistance. The target is spoken in English. Spanish framing is fine if it gives away no answer. |
| Miss | Wrong first choice. Schedule support. Never subtract a reward. |
| Other | Skip, inactivity, speech, free play and story choices cannot contribute independent successes. |

Positions vary across trials. An English adjective and noun heard together do not prove that the child knows both. Use controlled alternatives to test the intended concept.

## Mastery thresholds

Use the highest state whose cumulative requirements are satisfied. The initial thresholds below are configurable product assumptions.

| State | Minimum evidence |
| --- | --- |
| Unknown | No exposure |
| Introduced | Heard the word with a matching illustration |
| Recognized | Two correct selections, assisted or independent |
| Understood | Three independent successes across at least two activity types |
| Mastered | Five independent successes across at least three sessions on at least two local dates, retaining the two-activity requirement |

Use only independent evidence for the session, activity and date requirements of mastery. Keep the historical milestone and current review need separate. Speech is optional even at the highest level.

**Worked example.** On Monday morning, two independent Find It trials establish recognition. Monday afternoon, a Feed Me success establishes understanding. A fourth success that afternoon still leaves the word understood. Tuesday morning, success in the third session earns mastery. Five successes during breakfast alone cannot do so.

## Review and adaptation

Use intervals of **1, 3, 7, 14 and 30 days**. Proposed initial behavior is to schedule the first review one day after mastery. A successful independent review moves to the next interval, capped at 30 days. After a failed or assisted review, return to one day and offer practice sooner in a different context. Replaying a clip never postpones a review.

Select due words first, mix in a familiar success and introduce around three new words when appropriate. Draw from curated core vocabulary and approved interests. Apply prior evidence across companions. Keep any unapproved suggestions out of live play.

| Evidence for the target | Prompt selection |
| --- | --- |
| New | Picture, Spanish explanation, English model |
| Familiar | Spanish request with an English target |
| Independently understood | English target plus a familiar modifier or action |
| Consistent comprehension | Short English instructions, then short story sequences with Spanish help available |

Reduce choices toward two after repeated difficulty. Simplify language, reduce memory pairs and show more hints. Restore difficulty gradually after independent success, up to six choices or six pairs. These changes never lower earned levels.

## Permanent milestones

| Level | Display name in Spanish | Achievement |
| --- | --- | --- |
| 1 | Semillita | New profile |
| 2 | Explorador | 10 mastered words |
| 3 | Descubridor | 25 mastered words across three or more categories |
| 4 | Aventurero | 50 mastered words plus demonstrated simple combinations |
| 5 | Viajero | 100 mastered words plus demonstrated short instructions |
| 6 | Maestro de aventuras | 200 mastered words plus demonstrated comprehension of short English stories |

Award sequentially. Keep the maximum level ever earned. Require separate evidence for each advanced competency. A proposed starting rule is the understood threshold on a dedicated concept for each skill. Validate that rule in playtesting. Do not unlock advanced levels on word counts alone.

## Dashboard calculations

- Core completion equals unique mastered core words divided by published core words in the assigned curriculum version. With no published core, show an empty state. Interest words appear separately and never dilute the denominator.
- Next-level progress shows the mastered-word count against its target plus any unmet categories or skills. Count each approved mastered word once. Label a completed word requirement separately from a completed level.
- Count introduced, recognized and understood words as learning. Show due reviews alongside mastery and report speaking attempts separately. No inferred fluency or medical conclusions.
- Start with 50–100 approved words across the planned release, covering food, animals, colors, numbers, family, body, actions, emotions, objects and social expressions. P0 needs the breakfast set first. A small catalog cannot support every level. Keep later levels as future milestones. Fictional demo proficiency must be labeled.

## Acceptance cases

| Input | Expected result |
| --- | --- |
| Two correct choices after hints | Recognized, zero independent successes |
| Three independent successes in one activity type | Recognized until evidence spans a second activity type |
| Five independent successes across three sessions all on one date | Understood at most |
| Replay an event after a network retry | Identical counts, dates and reward state |
| Miss a due word after reaching level 3 | Earlier review, level 3 retained |
| Add ten interest words to a profile with 24 of 50 core words mastered | Core completion remains 48% |
| Decline every speech turn | All comprehension milestones remain attainable |

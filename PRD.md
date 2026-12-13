# Pipalo product requirements

## Who the first episode serves

A Spanish-speaking child aged three or older can help a pet finish a short story without reading, typing, speaking, creating an account, or knowing any English. An adult can see which words the child recognized without help and decide what to practice together.

The first test is concrete. After hearing Pipo introduce an apple, can a child pick it from a different arrangement when Pipo asks for it in English? A single lucky tap should never appear as mastery.

## First visit

1. A tap starts the welcome animation and enables audio. Give immediate play the largest visual target. Family registration and sign-in are secondary adult actions once available.
2. The child chooses a pictured avatar and a nickname from a fixed list. Use the avatar to switch profiles. Never ask a child to type a name or provide a birthday.
3. Open the shared home. Pipo waves to suggest breakfast. All available animals are selectable from day one. No mandatory sequence or entry quiz.
4. Play a narrated 3–5 minute episode with two or three activities. Offer optional speech and a touch alternative at every step. Save after each completed step.
5. Choose a reward, return home, and stop naturally. A parent can review progress or choose to transfer it to a family account. Never auto-start the next episode.

## Profiles and access

| Capability | Guest | Registered family |
| --- | --- | --- |
| Stories, all released activities, pets, rewards, adaptive AI and reports | Full | Full |
| Voice features when authorized by a parent | Available | Available |
| Multiple separate child profiles and parental controls | On this browser | On the family account |
| Progress, preferences, history and collectibles | IndexedDB on this device | DynamoDB with authenticated access |
| Recovery and use on another device | No automatic recovery | Parent sign-in |

Guest play is the default. Clearing site data can erase local progress. Explain this to adults before deletion or migration. No guest cloud profile, forced registration, automatic guest expiration, or guest-only feature quotas. All modes share budget and safety limits. Online requests may process a minimal selection of learning data. Explain this distinction before enabling those features.

Keep demonstration profiles separate from real profiles. A clearly labeled selector offers fictional Panda, Zorro and Tigre histories at beginner, intermediate and advanced stages. Run the same breakfast scene with different guidance. Reset fixtures independently. No migration of fictional history.

## Parent area

Start with an arithmetic challenge against accidental entry. Allow a parent to set a four-digit PIN instead. Protect settings, analytics, registration, migration, deletion and microphone authorization. The gate is separate from account security and consent. See [safety requirements](AI_SAFETY.md).

| Area | What an adult can inspect or change |
| --- | --- |
| Overview | Permanent level, progress toward the next level, core completion, mastered and learning counts, recent milestones and active play time |
| Vocabulary | Search or filter by category and state, view translations, replay pronunciation, see assisted versus independent practice and words due for review |
| Progress | Weekly trends, comprehension by category, optional speaking attempts shown separately, and activity over time |
| Adventures | Completed episodes, favorite companions, supported interests and rewards |
| Settings | Profiles, sound channels, captions, time limits, microphone, privacy, deletion and account controls |

Generate a weekly summary on request from structured statistics. Suggest a specific household activity using a recent word. Avoid diagnoses and ranking children. In the optional cooperative mode, an adult can start a short shared activity from a suggestion. Completion requires no photo, recording, or other proof.

## Time and well-being

- Default to 15 minutes per session and 30 minutes per local day per child. Enable break reminders. Keep automatic continuation off.
- Count active foreground play, excluding pauses and parent screens. Carry daily totals across reloads. A new session cannot reset the daily allowance.
- At a limit, save the current step, stop capture and timers, and offer an approved off-screen activity. A parent can override, change or disable limits per child. A day change resets the daily counter.
- No streaks, ads, payment prompts, guilt, punishment for absence, leaderboard, or care debt. A pet is always happy to see the child.

## Scope and evidence

Start with Mexican Spanish guidance and US English learning. Keep interface, native and target locales independent. The parent area is Spanish too. The game requires connectivity. Asset caching and a scripted fallback for service failures support that experience. Skip PWA installation and offline synchronization.

For the first release, verify an entire episode with a muted microphone, a reload, a wrong choice and a repeated reward request. The parent view must explain the resulting evidence without inflating the score. Later releases add the rest of the experience in [priority order](ROADMAP.md). These are product milestones, not clinical or standardized proficiency measures.

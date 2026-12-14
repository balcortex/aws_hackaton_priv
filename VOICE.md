# Character voices and animation

Pipo teaches the word *apple* twice in the first minute of play. First he names it while the picture lights up. Later he asks the child to find it. His ears still lift on the English word, but both pictures stay equally visible until a learning hint is due.

| [Breakfast invitation](apps/game/clips/wake.mp3) | [Teaching](apps/game/clips/discover-apple.mp3) | [Find It](apps/game/clips/find-apple.mp3) |
| --- | --- | --- |
| ![Pipo shows a breakfast tray and invites the child to tap it](docs/voice/surprised.png) | ![Pipo names the apple while its picture lights up](docs/voice/teaching.png) | ![A magnifying glass appears over two equally presented options](docs/voice/curious.png) |
| Surprise, then a pause | A short pause before the English model | A question with no visual answer cue |

These are captures from the playable prototype at 390 × 844 CSS pixels. Select a column heading to hear that scene. To reproduce it, [run the game](README.md#run-locally), tap the background to reveal the covered tray on the rug, tap the tray, then select the tray in the kitchen and tap the apple, banana and milk in turn.

## Playing before reading

Only Pipo and the room are visible on arrival. He hops and attempts to say “¡Hola! ¿Te gustan los animales? Tócame para jugar.” Browsers can block speech until a gesture. Tap Pipo for the first favorite-animal question. Tap the background or press Escape for the activity menu, sound toggle and Family gate. No microphone is used.

### Live room prompts in the private preview

Every tap on Pipo replaces the current dialogue. The [room catalog](apps/game/room-questions.json) supplies 12 animals, 11 fruits, 8 colors and six conversation types. For example, Pipo can ask “¿Has visto elefantes rosas?” and respond to either thumb before counting. Declining a fruit brings up two alternatives. Picture choices are temporary. Tap the featured image to replay its line. The final result clears after ten seconds.

The browser rotates candidate IDs in memory, starting a fresh rotation on reload. Nova Lite selects a question type, subject, color and movement from those candidates. The server and browser validate the selection independently. Neither answers nor speech leave the device for Bedrock. The browser composes Spanish guidance and explicit English words from local templates. New lines rely on the device's speech voices. A few existing prompts and nouns have recorded fallbacks. Without speech, picture choices still work. The expanded vocabulary and combinations need human review before public release.

One planning request runs per tap on Pipo, even with sound muted. The local chooser takes over for offline planning, invalid output, exhausted allowance or a 1.8-second timeout. A new conversation cancels the previous one. Try the [private preview](README.md#run-locally) with sound or motion off.

The [Canvas renderer](apps/emoji.ts) samples the device emoji and recolors similar pixels while retaining shading. Appearance and detail preservation vary by platform. Each copy hops for 480 ms or sways for 550 ms, staggered by 140 ms. Reduced motion keeps the copies still. Pipo's existing voice settings, mouth animation and recordings are unchanged.

Memorama pairs the same illustration across a Spanish column and an English column. Tap a covered card to see the picture and hear its word. Spanish uses the approved food-name recording. English plays the final vocabulary word from the matching discovery recording, using its Polly timing track. The browser can speak the approved word if that recording fails. The illustrations, checkmarks and replay icon also support a full silent round.

The Find It planner can change which of the three approved foods Pipo asks for first. It returns a food ID. The game selects the corresponding prerecorded line and illustration and keeps the same replay and picture-match controls. Later prompts still follow the episode's existing language and assistance rules.

In Feed Me, the child's picture choice determines the first food. The planner can choose two or three pictures with Spanish guidance and an English food word, or three pictures with the prerecorded English question. The English question requires three independent successes on that food. Hints still use the approved Spanish clips. A child who mutes the game sees the matching food picture and earns assisted practice.

![Pipo shows an apple to match in a silent practice round](docs/voice/picture-match.png)

The [picture prompts](apps/game/cues.ts) let children follow each activity without reading. Pipo points the child toward the breakfast tray with a direct spoken instruction. A hand demonstrates how to tap the tray, the new food or the next action. The two breakfast paths and three gifts are open choices. The arrow skips spoken practice, and the house takes the child and the new toy home.

During independent listening, a magnifying glass means “find” and a plate means “feed.” Muting or reaching the first timed hint shows the matching picture. The trial stays assisted even after unmuting. The replay button repeats the illustration when muted. The existing voice and word timing remain available. Adults can opt into visible captions under **Familia → Mostrar subtítulos**. The preference stays on the device.

## Companion register

| Companion | Role and visual identity | Recorded voice | Current scope |
| --- | --- | --- | --- |
| [Pipo](samples/pipo.mp3) | Puppy in a teal scarf who explores food, household objects and toys. | Mia, Mexican Spanish. Base pitch +37%, rate 95%, vocal tract length −10%. | Playable in the room, Breakfast and Memorama. Layered SVG, eight profiles and 57 timed clips. |
| [Luna](samples/luna.mp3) | Bunny with a folded ear and yellow overalls. The Missing Rainbow will introduce colors, shapes and plants. | Lupe, US Spanish. Pitch +5%, rate 90%, default timbre. | Bilingual audition only. Ear flick, nose twitch, hop and marimba theme are planned. |
| [Momo](samples/momo.mp3) | Bear in The Forest Picnic. Planned vocabulary covers animals, nature and emotions. | Enrique, Spanish from Spain. Pitch −5%, rate 88%, default timbre. | Bilingual audition only. Belly rub, stretch, soft clap and acoustic guitar theme are planned. |

All three auditions use the same food words. Each companion keeps one voice across languages. The current build has no character music, microphone capture or speech assessment. See the [adventure map](GAME_DESIGN.md#adventure-map) and [art direction](DESIGN_SYSTEM.md#art-direction).

### Decisions recorded on 2026-12-13

- **Voice selection.** Mia gives Pipo a Mexican Spanish base. Lupe and Enrique remain candidates. In the Momo audition, Enrique made *banana* easier to distinguish than Miguel. Review the regional accent and English pronunciation before release.
- **Pipo's sound.** The first pass used +10% pitch at 92% speed. The second used +25% at 95%, with faster praise and slower support. The selected audition raised pitch to +37% and shortened the simulated vocal tract by 10%. This is the reference voice for the eight profiles.
- **Delivery.** Adult-authored clip IDs select expressions. The character's behavior never depends on inferring a child's emotional state. Praise and the next question are queued separately, so a celebration cannot speed up a teaching example.
- **Physical acting.** Reserve the raised paw for greetings and goodbyes. During breakfast Pipo rests both paws, looks toward a tapped choice and reacts even with sound muted. He sips through a straw and chews the fruit. A missed choice gets a small, curious tilt.

## Pipo's movement

| Playing with the ball | Taking a sip | Receiving a gift |
| --- | --- | --- |
| ![Pipo looks at the bouncing ball](docs/voice/toy.png) | ![Pipo sips from the carton with his eyes closed](docs/voice/sip.png) | ![Pipo hops beside the toy train with a burst of stars](docs/voice/celebration.png) |

| Moment | Action | What drives it |
| --- | --- | --- |
| Arrival | Pipo bends, hops, lands and settles. Ears and scarf follow the movement. | A [GSAP timeline](apps/game/motion.ts) scales around the feet at (180, 314) in the 360 × 330 drawing. The hop rises 25 drawing units on arrival and 33 after a gift. |
| Waiting | Pipo breathes, blinks and occasionally wags his tail. | The scarf and belly share a 3.4-second cycle. Two quick wags lead into a rest. On the home screen the head follows the waving paw. |
| Toy | On each tap the toy bounces, wiggles, or spins. Pipo follows it and smiles. | Choose locally from the two gestures that differ from the previous tap. Scale the lift to the toy's width and keep its hit area in place. |
| Teaching | English speech lifts Pipo's ears. He glances down at the single picture. | Only discovery and repetition have a downward gaze cue. All answers enter together in scored trials. |
| Choosing | Pipo looks toward the tapped object. A match produces a nod, a smile and six colorful shapes. | Pupil and neck motion start after a tap. A miss gets a smaller lift without confetti. |
| Feeding | Fruit arcs to the muzzle, shrinks and disappears as Pipo chews twice. A milk carton pivots around the end of its striped straw. | Screen coordinates come from the SVG head matrix and the selected picture. The straw mirrors when the milk starts on the left. |
| Gift | A larger hop, happy eyes, a wave and 18 pieces of confetti celebrate the new toy. | Only the transition from gift selection to completion triggers this burst. Reloading the final screen does not replay it. |

The [SVG drawing](apps/game/pipo.ts) separates the outer hop from the neck nod and both from the talking head. Each ear has its own follow-through layer. The eyes switch between movable pupils and curved happy lids. A drawn round mouth handles rounded speech sounds and sipping. The [carton and straw](apps/game/items.ts) share the same drawing coordinates.

Only one gesture timeline runs at a time. Navigation, a new gesture, replay, resizing, hiding the page or changing the motion preference clears it. Cleanup releases any pending feedback promise so scoring can finish once. Reduced motion keeps the illustrations and text still. The [motion tests](tests/motion.spec.ts) check the straw alignment, rapid taps, gift celebration and interrupted scoring.

## Pipo's eight profiles

The links play actual game assets. Pitch is a relative adjustment to Mia. Rate is a percentage of her default speed. All eight profiles keep the selected timbre. The names describe our delivery choices in [the generator](backend/polly.py).

| Profile and example | Pitch | Rate | Clip selection and voice direction | Visible response |
| --- | ---: | ---: | --- | --- |
| [Normal](apps/game/clips/hello.mp3) | +37% | 95% | Greetings and object names. Base delivery. | Resting head tilt, blink and tail wag. |
| [Happy](apps/game/clips/finish.mp3) | +40% | 105% | `success`, `gift`, `finish`. Moderate emphasis on the opening exclamation. | Head lifts, tail wags faster, ears lift on the first word. |
| [Surprised](apps/game/clips/wake.mp3) | +45% | 110% | `wake`. A 320 ms break separates the breakfast invitation from the tap instruction. | Raised brows and both ears lifted. |
| [Curious](apps/game/clips/find-banana.mp3) | +39% | 90% | Find and Feed questions in both language modes. A 140 ms break precedes the noun. | Tilted head and one raised ear. Both respond to English. |
| [Sleepy](apps/game/clips/rest.mp3) | +30% | 75% | `rest`. Soft delivery when a play limit is reached. | Lowered head, sleepy eyes and a slower tail. |
| [Mysterious](apps/game/clips/branch.mp3) | +37% | 85% | `branch`. Only the opening exclamation is whispered. The choice is spoken clearly. | A small lean toward the child and lowered brows. |
| [Teaching](apps/game/clips/discover-apple.mp3) | +37% | 90% / 75% | Discovery, [repeat](apps/game/clips/repeat.mp3) and [isolated word](apps/game/clips/model.mp3). Spanish runs at 90%. A 220 ms break follows a lead-in. The English model runs at 75%. | Head straightens. The ears and picture respond to the English word. |
| [Encouraging](apps/game/clips/help.mp3) | +35% | 85% | Clues, guided answers, help, retry and pause. Soft delivery. | Gentle tilt and slightly raised brows. |

## How playback works

1. **Select a line.** [Scene rules](apps/game/lines.ts) choose IDs from the [fixed catalog](apps/game/breakfast.json). Square brackets mark English spans. The [game controller](apps/game/main.ts) may prepend a feedback ID. Replay uses those IDs even if the displayed text changes.
2. **Prepare the MP3.** The [Python generator](backend/polly.py) checks the script digest, escapes the text and builds SSML from trusted templates. Polly Standard synthesizes one mono MP3 at 22,050 Hz per clip in `us-east-2`. The [audio manifest](apps/game/clips/manifest.json) stores the source line, request digest and audio checksum.
3. **Prepare the timing.** [Speech mark preparation](backend/speech_marks.py) checks the MP3 and calls Polly separately with the same voice, engine and SSML. It requests word and viseme marks together. A viseme is a mouth shape associated with a sound. [Polly reports times in milliseconds and text offsets in bytes](https://docs.aws.amazon.com/polly/latest/dg/output.html). Python checks UTF-8 byte ranges before matching the caption. Joined words such as “Dónde está” share an onset. Explicit SSML pauses do not count as caption words.
4. **Follow playback.** [Howler](apps/game/audio.ts) starts one clip at a time. [The animator](apps/game/performance.ts) reads the playback position each frame and looks up the active word and mouth shape in [the timeline](apps/game/clips/timing.json). A slow frame skips directly to the current pose. No timer chain accumulates drift.
5. **Animate the character.** [Pipo's original SVG](apps/game/pipo.ts) separates the head, ears, brows, eyes, mouth, paw and tail. [CSS](apps/game/style.css) sets the expression, moves each ear around its base and eases mouth changes over 45 ms. The open smile supplies the open pose. The normal blink waits during an accent. GSAP handles scene entrances, object bounces and the food moving to Pipo's mouth.
6. **Protect the learning task.** Only discovery and repetition can light up an object in time with speech. Find and Feed keep the existing [hint and scoring rules](LEARNING_ENGINE.md). English words use teal highlighting and Spanish words use gold. The caption is assembled once per prompt with language tags. Only styling changes as the audio plays.

### Mouth poses

| SVG pose | Polly visemes in this episode |
| --- | --- |
| Closed | `sil`, `p`, `B` |
| Open | `a` |
| Rounded | `o`, `u`, `r` |
| Wide | `e`, `i`, `J` |
| Narrow | `f`, `s`, `S`, `T` |
| Small opening | `t`, `k`, `@` and other accepted codes |

In [the apple example](apps/game/clips/discover-apple.mp3), Pipo closes his mouth for a pause at 1,837 ms. At 2,252 ms the English caption and apple light up. The mouth opens, closes at 2,386 ms for the lip sound and returns to silence at 2,842 ms. These are measured timestamps for this recording. Regeneration can move them.

### Interruption, privacy and fallback

- Muting, navigation, replay, opening the family panel and hiding the tab stop playback and clear the pose, caption highlight and object cue. Reduced motion leaves the caption and controls available without these moving cues.
- Missing or stale timing falls back to a simple mouth loop. A missing or failed MP3, a script mismatch or a 3.5-second startup timeout invokes browser speech for the fixed line. Browser voices vary by device and have no Polly timing. If speech is unavailable, the child can continue by touch.
- The browser receives prepared assets only. No Polly request is made during a session. No text from a model, player, profile or DOM is sent for synthesis. Keep credentials and provider output logs outside the repository. See [AI safety](AI_SAFETY.md).

## Preparing and reviewing a change

Run these checks from the repository root after completing [local setup](README.md#run-locally). They use the local cache and require no AWS session.

```powershell
.\.venv\Scripts\python.exe -m backend.polly
.\.venv\Scripts\python.exe -m backend.speech_marks
.\.venv\Scripts\python.exe -m backend.polly --samples
```

For a changed script, review every revised combination before updating the catalog digest. For changed delivery, update the profile and its tests. Rebuild stale MP3s first. The timing tool intentionally stops if the files do not match the current audio request.

After reviewing the [AWS budget](AWS_SETUP.md#4-limit-spending-before-public-traffic), append `--generate` to the applicable commands above in order. Audio and speech marks are separately billable. Each pass checks a 1,600-character allowance using a conservative UTF-8 estimate. A cached rerun skips AWS. The limit applies per pass. At the [standard rate](https://aws.amazon.com/polly/pricing/) of US$4 per million characters, 927 reported characters for audio plus 927 for marks cost about US$0.0074 before credits for a full breakfast rebuild, excluding auditions and retries.

### Checklist for every companion

- Update the register with the role, locale, base voice, pitch, speed, timbre, audition link and approval status. Distinguish playable interactions from proposed art, episodes and music.
- Document the clip IDs, SSML choices, gesture triggers, SVG layers and fallback for each new expression. Check that crucial instructions remain audible and that picture cues preserve independent trials.
- Listen to the bilingual line, isolated word and joined feedback prompt. Have a fluent speaker check accent, meaning, timing and age suitability. This review is still pending for the prototype.
- Keep the corresponding MP3, manifest and timing changes together. Run the [build and test commands](README.md#check-the-build). Check phone and desktop layouts, reduced motion, mute, replay, failed audio, assisted answers, resume, the parent summary and a complete silent path.
- Refresh the speech screenshots from the Playwright narration test when the visible performance changes. Capture the toy bounce, milk sip and gift celebration with sound muted to check independent physical gestures. Use a synthetic session. Record the reason for each voice or interaction change here.

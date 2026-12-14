# Design system

## Art direction

Use the selected **A · flat vector cartoon** direction. Build original layered SVG characters with rounded shapes, expressive eyes, thick cocoa outlines, flat color and restrained shadows. Keep faces and playable objects readable at phone size. The comparison images were visual studies. Create production artwork separately and record its origin and license.

The home has a round window, mint curtains and an oval rug. Pipo wears a teal neckerchief. Luna has a folded ear and yellow overalls. A bright red ball with a cream star sits on the rug. Give each interactive object room for a tap without overlapping a pet. Add the learning tree as a reachable part of the home.

Proposed starting colors for the first playable screen, subject to contrast and device testing.

| Role | Color | Use |
| --- | --- | --- |
| Cocoa | `#41261D` | Outlines, captions and adult text |
| Cream | `#FFF5DE` | Light surfaces and caption backgrounds |
| Seafoam | `#99E1C1` | Calm play area |
| Teal | `#08736E` | Primary controls and Pipo's scarf |
| Marigold | `#FFBE36` | Luna's overalls and warm highlights |
| Tomato | `#E63F38` | Ball and key objects |

Use shape, motion or a symbol alongside color. Set readable dark text on light surfaces. Choose a rounded typeface with Spanish accents and punctuation. Text is optional help for children. Adult screens use clear labels, units and chart explanations.

## Portrait composition

Design for a three-year-old who cannot read. Use illustrated prompts and spoken Spanish by default. Keep child actions recognizable by their pictures, position and tap demonstrations. Use a stationary hand when motion is reduced. Preserve Spanish accessible names and the live region. Families may turn synchronized captions on from the parent panel.

In a listening trial, show a neutral magnifying glass or plate while Pipo asks. A picture of the target is an answer-revealing hint. Show it immediately in silent play and record assisted practice, including when sound is restored before the answer.

Design around 9:16. Fit to available height and width, respect safe areas and keep controls within reach. On desktop, center the stage with quiet margins. Avoid letterboxing the parent dashboard. Never require rotation.

| Screen | Composition |
| --- | --- |
| Welcome | Large illustrated play action and secondary parent access. Start narration after the first gesture. |
| Home | Full room. Animals, tree and toys are directly selectable. |
| Story | Large companion in the environment. Present two illustrated paths at a time. |
| Activity | Companion near the top, primary objects across the lower play area with generous gaps. |
| Speech | Close-up face, distinct listening indicator, replay, stop and continue. |
| Celebration | Three large reward choices followed by a clear return home. |

Anchor home and audio controls consistently. Keep replay accessible. Show the microphone only where it is usable. Give every drag action a tap alternative and every spoken request a visible interaction. Use real accessible buttons for controls with Spanish labels, keyboard activation, focus states and matching touch regions. Start with 56 CSS pixel targets or larger. Test actual hit areas at narrow widths.

## Motion and audio

| Companion | Movement | Voice direction | Musical theme |
| --- | --- | --- | --- |
| Pipo | Tail wag, playful jump, floppy ears | Bright and energetic | Ukulele and light percussion |
| Luna | Ear flick, nose twitch, hop | Curious and expressive | Marimba and bells |
| Momo | Belly rub, stretch, soft clap | Warm and reassuring | Acoustic guitar and nature sounds |

Provide idle, speaking, listening, thinking, excited, celebrating, encouraging, sleeping and surprised states. Name SVG parts consistently for eyes, eyelids, mouth shapes, ears, paws, tail and accessories. Animate with GSAP timelines coordinated by the PixiJS scene. Stop timelines and audio on scene exit. Favor a blink or a gesture over constant movement. Support reduced motion and avoid flashing.

Keep one voice identity per companion across both languages. The prototype uses standard Polly voices with [English language tags](https://docs.aws.amazon.com/polly/latest/dg/lang-tag.html). Audition [Mia for Pipo](samples/pipo.mp3), [Lupe for Luna](samples/luna.mp3) and [Enrique for Momo](samples/momo.mp3). Review accent, bilingual phrases and isolated English words with a fluent speaker before release. Momo's current voice uses Spanish from Spain.

Pipo's base voice uses Mia at +37% pitch, 95% speed and a [vocal tract length adjustment](https://docs.aws.amazon.com/polly/latest/dg/vocaltractlength-tag.html) of −10% in both languages. Follow the [eight performance profiles](VOICE.md#pipos-eight-profiles) for scene-specific delivery. Keep praise and the next prompt in separate clips. Use [word and mouth timing](VOICE.md#how-playback-works) to reinforce learning without revealing answers in a trial.

Use separate Howler.js channels for narration, vocabulary models, music and effects. Lower music during speech and silence it during pronunciation and capture. Pause other playback before recording. Avoid simultaneous instructions. Match mouth motion to clip timing, return to idle on interruption and replay the current prompt on demand. Respect parent settings for captions, narration, effects and music.

## Design review

Test at 320 × 568, 390 × 844, tablet portrait and a wide desktop with touch or mouse. Verify that a child can find the requested object without reading. Check captions, muted playback, keyboard focus, large text on the dashboard, reduced motion, audio interruptions and safe areas. Test the home again after rewards accumulate.

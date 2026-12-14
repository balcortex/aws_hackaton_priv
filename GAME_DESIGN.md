# Game design

## The shared home

A child taps an animal to enter a story or taps a familiar object to play. The animals share one home and one vocabulary history per child. Each pet has a different personality, setting and theme. The home remembers gifts, clothing and story souvenirs.

Pipo greets the child in an uncluttered room. Tap him to begin, skip or change conversations. He asks about favorite animals and fruits, offers yes/no picture questions about food and imaginary animals, and invites painting and counting. Each opening type gets a turn before cycling. The child can tap a featured picture to replay its line. Preference taps do not create learning evidence. Tap the background or press Escape to show or hide sound, Familia, breakfast, the toy and Memorama.

Pet care is voluntary. Feed a pet, play with a toy, try on an accessory, or help a friend settle down for a nap. A pet never becomes distressed because a child left. Let children revisit any completed episode.

## Pipo's Breakfast

Preparing a snack with Pipo introduces **apple**, **banana** and **milk**. Prioritize one interaction at a time. Store the Spanish lines and English inserts as reviewed content with matching recorded or synthesized clips.

| Beat | What the child sees and does | What the engine records |
| --- | --- | --- |
| Wake up | Pipo stretches, waves and invites the child into the kitchen. Tap the pictured breakfast tray to help. | Episode start and checkpoint |
| Discover | Pipo names each pictured item in Spanish and models the English word. Tap an item to hear it again. | Exposure only |
| Find It | Pick the apple from two pictures. Shuffle locations for later prompts. Offer another round with a familiar word when appropriate. | Target, choices and help used |
| Choose a path | Point to a fruit bowl or a cup. The bowl leads to banana first. The cup leads to milk first. Both routes rejoin at the table. | Choice and next scene, no correctness score |
| Feed Me | Pipo asks for the selected food or drink. Offer a fresh arrangement. Tap to serve it or drag it to Pipo. Let the child try the other item too. | Independent or supported selection |
| Repeat After Me | Model “milk” with a close-up of Pipo. Offer replay and a picture button to continue. When authorized speech is available, offer one brief turn. | Optional practice separately from comprehension |
| Celebrate | Choose a balloon, teddy bear or toy train. Pipo celebrates and the gift appears at home. | Completion, one reward grant and updated dashboard |

For P0, model-and-repeat works aloud without recording. A child can continue in silence. Add recognition at P1. Treat the reward as one grant per episode completion ID, including on retries. Resume the saved path after refresh. A replay is a new playthrough, not a retry of the last grant.

**Example of adaptation.** A beginner hears the Spanish name before the English word. A returning learner hears the English noun in a Spanish request. A confident listener can receive the full request in English. Only add a modifier such as “red” if the child has seen it and the available choices make color meaningful.

## Adventure map

The first column identifies the planned story collection. Episode titles after breakfast are working ideas. Each episode runs for 3–5 minutes with two or three activities.

| Companion and adventure | Episode 1 | Episode 2 | Episode 3 |
| --- | --- | --- | --- |
| Pipo the puppy · At Home | Pipo's Breakfast | Help in the Kitchen | Play with Toys |
| Luna the bunny · The Missing Rainbow | Find the Colors | Sort the Garden | Paint the Rainbow |
| Momo the bear · The Forest Picnic | Pack the Basket | Follow the Footprints | Share the Picnic |

Use Pipo for household objects, food and toys, Luna for colors, shapes and plants, and Momo for animals, nature and emotions. Reuse words across settings. An apple learned in the kitchen can reappear in a tree or picnic basket.

## Activity rules

Every activity accepts approved target IDs, compatible artwork and audio, available hints, a difficulty setting and a completion route. A story choice, replay or dismissal never becomes a scored attempt.

| Activity | Player action | Guard against false evidence |
| --- | --- | --- |
| Find It | Hear an instruction and touch a matching object. | Shuffle positions and avoid highlighting the answer before an independent attempt. |
| Feed Me | Select a requested item and offer it to the pet. | Support tap as well as drag. Count the choice once. |
| Memory Match | Tap the paired-cards icon at home. Flip cards in opposite columns to match pictures. The star column speaks Spanish and the speaker column speaks English. Start with two pairs. The breakfast catalog supports three pairs after independent practice on at least two foods. Six pairs remains a goal for the expanded catalog. | Allow unlimited replay within family play limits. Matches count as practice without changing word mastery. |
| Color Magic | Pick a spoken color to paint part of a picture. | Distinguish free painting from a request. Offer accessible alternatives to color-only cues. |
| Repeat After Me | Listen, imitate, replay, or move on. | Never change comprehension or progression based on speech recognition. |
| Where Does It Go? | Pick an object and tap its destination, or drag it there. | Score only the target the spoken prompt actually tests. Support easy correction. |

## Assistance and recovery

1. A wrong choice receives a friendly acknowledgment and a repeat of the request.
2. On the next miss, supply the Spanish meaning and a distinguishing feature.
3. Then gently animate the target. If needed, demonstrate the action and move the story forward.
4. After repeated difficulty, offer fewer choices, familiar words and shorter instructions. Restore one challenge at a time after independent successes.

After narration finishes, offer a visual hint at 5 seconds of inactivity, repeat at 10 and demonstrate at 20. Pause after continued inactivity. Cancel pending hints on input, navigation, tab hiding or a microphone turn. Avoid overlapping narration. Any hint that reveals the answer changes the evidence for that trial. See [learning rules](LEARNING_ENGINE.md).

## Rewards and the learning tree

Give a choice of illustrated rewards at milestones and a guaranteed souvenir at the end of each adventure. Other options remain obtainable. Tapping a reward replays its approved vocabulary. No shop, scarcity or random paid drops.

The tree starts as a seed. First recognition creates a sprout, mastered words add leaves, categories add branches, milestones add flowers, levels add height, and adventures add ornaments. Group leaves as the collection grows so touch targets remain usable. Tapping an object reviews a word. The tree never withers, including when review is due.

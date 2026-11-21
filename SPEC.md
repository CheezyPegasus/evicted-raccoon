# Evicted Raccoon — App Specification

## Concept

A clean, comedic stealth-action mobile game about a raccoon completing tasks and stealing supplies around campus before getting evicted. The idea comes from feeling displaced when the places you want to live or study are occupied. The audience is people who enjoy a cute, sneaky raccoon getting into increasingly frantic situations.

The gameplay reference is [Code Brown by CreaTeam](https://createam.itch.io/code-brown): find an opportunity, perform an action under pressure, and stop before someone catches you. Use original characters, environments, and clean humor.

A session consists of choosing a location, moving through its areas, collecting required supplies while avoiding people, and receiving a success or eviction result. Each level lasts up to 5–8 minutes. The final reward is an animated raccoon asleep in its dumpster, hugging a croissant.

## Screens, Levels & Flow

Two main screens:

- **Dumpster Home:** raccoon and acquired furnishings, level selection, completion records, and best remaining time for each level.
- **Task Scene:** movement, collection, NPC patrols, inventory pouch, timer, objective checklist, and result overlay.

Start with the dorm unlocked. Success unlocks the next location. Completed locations remain replayable. The result overlay offers Retry and Home, plus Next Level when applicable.

Every location contains an outside area and two interior floors. Doors connect outside to the first floor; stairs connect the floors. These are areas within Task Scene. Supplies and patrols are distributed across both floors. Provide clear exits, stairs, hiding spots, and reachable routes.

| Order | Location | Required collection | Limit | Outcome |
| --- | --- | --- | --- | --- |
| 1 | Dorm lounge | 3 cushions | 5 minutes | Success furnishes the dumpster and unlocks the library. Failure shows screaming students and “WASTED.” |
| 2 | Library | 5 crates, 4 cardboard pieces, 6 paper bundles | 8 minutes | Success adds bedding supplies and unlocks the dining hall. Failure shows capture, a brief non-graphic cartoon spanking gag, and escape. |
| 3 | Dining hall / kitchen | 1 apple, 1 strawberry pack, 1 mixed-nut pack, 1 chocolate bar, 1 fruit basket, 1 vegetable bag, 1 croissant | 7 minutes | Success adds food and unlocks the sleeping-croissant ending. Failure shows panicked dining staff chasing the raccoon away. |

Library is longest because it has the most objects. Dining is the final difficulty peak, with more frequent patrol pressure. Dorm teaches the controls.

## Controls

Landscape orientation, with a movement pad on the left and clearly labeled action buttons on the right. Touch controls support the complete game.

| Action | Keyboard | Touch | Behavior |
| --- | --- | --- | --- |
| Move | WASD | Direction pad / joystick | Move around the current area; walls and furniture block passage. |
| Collect / work | Hold Space | Hold Collect | Work on the nearest highlighted required object within reach. |
| Hide / dodge | R | Hide / Dodge | Toggle hiding at a marked hiding spot; otherwise dash in the movement direction. |
| Look innocent | Hold E | Hold Innocent | Stop moving and collecting; hold a harmless pose that prevents detection while stationary. |
| Open pouch | I | Pouch | Show current supplies and edible food. |
| Pause | Escape | Pause | Pause the run and offer Resume or Home. |

Movement or collection ends the innocent pose. Hiding stops movement and collection until the player exits the hiding spot. Dodging provides a short movement burst, not invisibility.

## Gameplay Rules

### Collection & energy

Each required object has a unique identity and can be collected once per run. Start its work only while nearby and stationary. Cushions and cardboard take 2 seconds, crates 3 seconds, paper 1 second, and food 1.5 seconds of work. Releasing the control pauses the current object's progress; movement pauses it too. Partial work is retained during that run.

Completed objects disappear into the pouch and update a visible checklist, such as “Crates: 3/5.” An overall progress bar reflects the fraction of required objects collected. Full collection immediately completes the level; no return trip is required.

Energy starts at 100. Working costs 5 energy per second; dodging costs 20. Standing still without working restores 5 per second, including while hiding or looking innocent. Energy stays between 0 and 100. At zero, collection pauses until energy recovers; movement remains available.

Collected food except the croissant can be eaten from the pouch to restore 30 energy, capped at 100. Eating does not undo its collection objective. The croissant is kept for the ending. The pouch has no capacity limit in this version.

### People, warnings & eviction

NPCs follow visible patrol routes. Their forward-facing detection areas are readable, and walls or solid cover block their sight. Use one NPC per interior floor in the dorm, two in the library, and three in the dining hall. Outside areas are safe.

Entering a person's unobstructed view starts a three-second warning with a pulsing red screen edge. Three continuous seconds of exposed visibility cause eviction. Breaking sight, hiding, or holding the stationary innocent pose clears the warning. Moving or collecting removes innocence protection.

The level timer starts after the player dismisses the instructions and presses Start. It continues across floors and outside areas. An unfinished task at zero causes eviction. There are no arbitrary penalties for imperfect button presses.

If detection or the deadline and completion occur in the same update, eviction takes priority. Once success or eviction occurs, movement, collection, timers, and reward processing stop.

### Results & replay

Success saves the level completion, its rewards, and the best remaining time. Rewards are permanent unlocks, awarded once. There is no separate points system.

Eviction discards the current run's collection but preserves rewards from earlier successful runs. Retry resets that level's timer, objects, energy, patrols, and temporary inventory. Replaying a completed location can improve its record without duplicating rewards.

## Animation & Presentation

Use a scruffy cartoon raccoon with a large expressive head, active little paws, and a striped tail. The character's motion is central to the game.

| State | Required movement |
| --- | --- |
| Idle | Gentle breathing, occasional ear twitch and glance. |
| Moving | Walk cycle; faster scramble during a dodge. |
| Working | Repeated paw motions directed at the object, with a pickup reaction on completion. |
| Hidden / innocent | Tucked hiding pose or exaggerated harmless expression. |
| Panicking | Wide eyes, trembling, sweat droplets when detected or below 30 seconds. |
| Evicted | Freeze in surprise, followed by the location's failure gag and escape. |
| Successful home | Sleep breathing while hugging the croissant after the dining hall is completed. |

Panic overlays the current action; terminal result animations override gameplay. Failure scenes last approximately three seconds before showing result buttons, with a Skip option. Home otherwise shows the raccoon resting among unlocked furnishings.

Use the existing sleeping-raccoon illustration as a visual reference; its animation still needs to be implemented. Favor muted dumpster greens, nighttime blues, warm pastry gold, readable light text, and red warning accents. Keep labels large and touch controls clear. Every important cue must work without audio; sound and haptics are optional polish.

## Saving & Interruptions

Use local persistent storage for completed levels, earned rewards, and best remaining times. Save after successful completion and load before displaying level unlocks. A first launch starts with an empty dumpster and only the dorm unlocked.

Active runs are not saved across a force-close. After reopening, return Home with permanent progress intact.

Pause the simulation and countdown when the app backgrounds, the device locks, or a pause, pouch, or abandonment-confirmation overlay opens. Resume from the same state when the overlay is dismissed or the player explicitly resumes after returning to the app. Resuming clears held input so collection or movement cannot get stuck.

Choosing Home during a run asks whether to abandon it. Abandoning loses temporary progress only. Rapid taps, simultaneous controls, or repeated result input must not duplicate pickups or rewards.

For unreadable saved data, show a recovery message and offer a fresh local game. A failed write shows “Progress could not be saved” and a Retry Save action; keep the result in memory and leave older saved data intact where possible.

## Technical Scope

Build with React Native and Expo, using the generated project's actual SDK version. Use Expo Router for the two main screens and AsyncStorage or equivalent local storage. Share the movement, collection, patrol, timer, and animation systems across levels.

Target iOS and Android through Expo Go. Keyboard controls mirror touch controls wherever physical keyboard input is supported; touch is sufficient for the required phone or simulator demo. Record the actual SDK and demo device in README after setup.

All gameplay works offline with bundled assets. No login, backend, AI API, multiplayer, notifications, analytics, or background jobs. Use simple original cartoon maps and readable 2D animation. Detailed environmental decoration and optional audio can be reduced before cutting required gameplay, locations, or raccoon reactions.

## Acceptance Criteria

1. A fresh launch shows Home, an empty dumpster, and the dorm as the only unlocked location.
2. The player can enter Task Scene and return Home using the specified abandonment flow.
3. Every location has an outside area, two connected interior floors, reachable objectives, and working touch movement.
4. Holding Collect near a required object performs its work animation, advances its progress, and adds it to the checklist exactly once.
5. Energy changes according to the specified work, dodge, rest, and food rules, staying within 0–100.
6. After Start, each level uses its specified timer; area transitions preserve the countdown and collected objects.
7. NPC visibility triggers the three-second warning; hiding, innocence, and breaking sight clear it; remaining exposed causes eviction.
8. Gathering every required object before failure triggers success, unlocks the next level, and saves rewards without requiring an exit.
9. A timeout or capture shows the location-specific failure; Retry resets only the active run.
10. Idle, movement, working, panic, and eviction have visible animation; completing dining unlocks the sleeping croissant-hugging animation.
11. After fully closing and reopening the app, completed levels, rewards, and best times remain visible; an unfinished run restarts from Home.
12. Pause, pouch, and background behavior stop the simulation as specified and resume without stuck input or extra progress.
13. Replays, rapid inputs, and repeated result taps cannot duplicate objects or rewards.
14. Save failures produce the defined recovery message and retry action; gameplay needs no network connection.

## References

- [Code Brown by CreaTeam](https://createam.itch.io/code-brown) — gameplay inspiration.
- [HW10: Building Mobile Apps](https://www.cs.cmu.edu/~113/hw10.html) — assignment requirements.

# Rebuild prompts

Tool: ChatGPT / Codex in this conversation. These are the user's actual prompts for this rebuild, copied verbatim. The separate Copilot build/review prompts and learning exchanges should remain in the user's existing prompt log.

```text
bro this is slop, can you just build me one?
```

Attached reference: screenshot of the prior running implementation.

```text
make the raccoon smth like this, and for innocent, do the sparkly eyes like 🥺
```

Attached reference: the user's trash-panda illustration.

```text
bro stop, the 3 terrains are so AI generated slops bro, look at CMU sorrells internals, and CMU Schatz dining hall, and like a dorm lounge
```

Intervention: abandoned the generated interior images, researched CMU/architect photos, and drew original flat vector rooms from the campus references.


```text
and each terrain gets two innocent tokens, you can use them only twice per game, and each time gets you out of a compromising situation, the third time you're fucked
```

Implementation: two tokens per terrain attempt, shared across areas; each clears suspicion and grants three seconds to escape. A third bluff while spotted causes immediate eviction.


```text
ok it's decent but the raccoon is still a little bit chopped, the innocent one is good though
also another bug patch: you cannot use up a "who, me?" when danger isn't present
this time: 1. fix the bug patch first and 2. generate the raccoon sprites/characters, but don't activate them until I said yes; and yes, make all states that would appear in the game, from the neutral, moving, hiding, innocent, and beaten up one
```

Implementation order: fix danger-only activation and verify it first. Character art is for review only; the running game retains its current artwork until explicit approval.


```text
more reference, the generated sprites/chars are very good actually, just push them in for now, but before you do I want you to make the 🥺 face again, make sure it's pleading and sad and not smiling at all like the current one; like literally follow the facial features of that emoji, now go
```

Image generation: a replacement full-body innocence pose preserving the approved atlas identity, with raised inner brows, huge watery eyes, and a closed downturned frown. No smiling mouth.

```text
this is good, immediately push all sprites into game, and tell me how to recompile it once it's done
```

Implementation: activated the approved PNG frames in gameplay, home and result screens; added two-frame walk/collection cycles, mirrored facing, breathing/bobbing, dedicated dodge/capture/celebration/sleep states, and full-silhouette padding. The danger-only token patch remains in place.


## v5 follow-up requirements (summary)

- Move “Small paws. Big plans.” to the top-left and replace the poor font/size/spacing choices.
- Improve the cushion, replace the placeholder people, add more identifiable students with activities beyond walking, and make the rooms less flat/plain.
- Open all three levels without progression locks for testing.
- Keep the students/books; remove the plant-pot and coffee props in favor of trash, newspapers and battered cardboard.
- Add five new library student designs; reuse students in a different dining order with eating and occasional food-serving trips.
- Add an older woman librarian and a younger woman librarian. Retire the specified student design.
- Final chef requirement (verbatim):

```text
no we need 5-6 chefs, 1:2 gender ratio (2 males)
```

Implemented six chefs: two men and four women, in the requested white, Hispanic and Black/African cast, all medium height with white toques. Generated new student/staff/prop atlases and integrated their isolated PNG poses. Technical sprite preparation removed transparent export speckles, isolated full silhouettes and corrected an adjacent-row sprite fragment before delivery.


## v6 user requests (verbatim)

```text
bro, right now the structures are still slop, like go take a look at Code Brown, how they did the landscape, the crossfading, and how they changed transparency between scenes, spaces and rooms, if you don't get it go play it; also the style of the game design and layout is so AI, change the font to something ornate, not Google docs default
```

```text
also something worse: the wean hall is experiencing an earthquake before the poor raccoon entered it or moved, like the game itself is literally glitching
```

Implementation: repaired the SVG self-measurement loop first; added fixed world origins, smooth camera travel, room/actor crossfades, dim context rooms, distance-based side-wall reveals, an architectural cutaway shell, drawn circulation and distinct exteriors. Replaced system type with bundled Berkshire Swash/Alegreya and removed the large gameplay sidebar. Inspected the publisher's Steam footage rather than claiming to have played through the age-gated itch build. Added nine regression checks (54 total) and reran native/web bundle exports. Live Mac Simulator confirmation remains outstanding.


## v7 user follow-up

Charlie confirmed v6 works and requested automatic x-threshold room changes in about 0.2 seconds, more room/screens, removal of walk-pose twitching while stationary, and NPC density between the supplied West Wing and Sorrells references. Schatz was substantially overcrowded in the supplied screenshot.

Clarification (verbatim):

```text
6-7 rooms/screens, adjust the NPC spacing and visibility accordingly, just use your reasoning and try to think that the ideal concetration is between West wing (4 people) and Sorrells (like 8)
```

Implemented four spaces for West Wing, four for Sorrells, seven for Schatz (entrances included), four/five/five visible NPCs per interior, bidirectional automatic crossings and 0.2-second fades. Strides now follow displacement/route distance, stationary poses are still, routes round corners and ease starts/stops, and at most one diner leaves their seat per room. Full cast identities, approved sprites, fonts, shared two-token budgets, records and testing unlocks remain in place. The revised map separates objectives and passes collision reachability checks. Updated tests and exports are recorded in TEST_RESULTS.md.


## v8 preview and documentation

The latest exact user requests are reproduced in prompt_log.md, entries 36–37. Start/Retry now begin a five-second safe indoor preview with a frozen round timer, blocked controls/detection and continuous NPC demonstration routes. The package includes completed README.md and REVIEW.md, an actual-key-prompts prompt_log.md and a push helper. The original SPEC.md is preserved. Review/README provenance and unperformed native/GitHub checks are explicitly identified rather than fabricated.


## v9 touch-control patch

The exact bug report appears in prompt_log.md entry 38. The control patch replaces combined-finger pan tracking with an owned touch, uses stable page coordinates, stops on that touch's release/cancellation, keeps decorative knob views out of hit testing and prevents held movement from competing with tap targets. Gameplay swipe-back is disabled and phone safe-area padding keeps the control away from edge/home gestures. Eight regressions extend the suite to 79. The installer includes a phone-launch flag; no new art or game scope was added.

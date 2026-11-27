# Evicted Raccoon — prompt log

Tools used: ChatGPT/Codex for specification development, source changes, asset generation/integration, research and debugging in this conversation; an earlier VS Code Copilot build was reported by Charlie. Its separate editor chat was not provided, so no Copilot build/review prompt is invented here.

The entries below are actual key user messages copied from the available project conversation, in order. They are a selected prompt log, not a claim to be a full export of every assistant/tool message. Setup errors are quoted as supplied. Images accompanied several requests: the initial placeholder game, trash-panda and croissant references, Expo/Xcode screenshots, and the three density comparisons. Image descriptions here identify context without inventing text from an image.

## 1. Initial reference

```text
https://www.cs.cmu.edu/~113/hw10.html
```

## 2. Game feel

```text
not fun enough
```

## 3. Game premise

```text
🦝 **Evicted Raccoon Is very good**
```

## 4. Clean pressure reference

```text
there is this one shitting game, like this and I want smth like this
but like clean, I want something nervous and pacing like this
```

## 5. Work loop

```text
It's like you go to a location, press like stuff on your keyboard to do work before you get evicted, and you have like a time limit you have to follow to get work done
```

## 6. Animation priority

```text
dude we have to get animations like "🦝💦S"
```

## 7. Ending

```text
raccoon hugging croissant asleep in a dumpster
```

## 8. Specification

```text
reference Code Brown, give me like a half-filled out spec.md I can edit and ship in here, in semantics and everything
```

## 9. Editable specification

```text
make it in an editable text box
```

## 10. Complete the specification

```text
bro, at this point I think I filled out way too much space for a bunch of TODOs that aren't my responsibility anymore, it's long and very repetitive, what I filled out already in it above is enough to completely fill out the whole thing rn, so go do it
```

## 11. Repository setup

```text
ok next step: push it to a blank repo on github from a blank terminal
```

## 12. Local file

```text
I downloaded SPEC.md to desktop
```

## 13. Local development

```text
I want to do this on my computer because my mac has parallel iPhone
```

## 14. Missing project file

```text
ConfigError: The expected package.json path: /Users/charliechen/Documents/evicted-raccoon/package.json does not exist
```

## 15. Missing iOS simulator

```text
Logs for your project will appear below. Press Ctrl+C to exit.

› Opening on iOS...

CommandError: No iOS devices available in Simulator.app
```

## 16. Simulator diagnostics

```text
xcrun simctl list devices available

Xcode 26.2

Build version 17C52

== Devices ==
```

## 17. Editor agent mode

```text
VSCode opened, how do I switch to Agent mode?
```

## 18. Replace the first implementation

```text
bro this is slop, can you just build me one?
```

## 19. Raccoon design

```text
make the raccoon smth like this, and for innocent, do the sparkly eyes like 🥺
```

## 20. Campus interiors

```text
bro stop, the 3 terrains are so AI generated slops bro, look at CMU sorrells internals, and CMU Schatz dining hall, and like a dorm lounge
```

## 21. Innocence budget

```text
and each terrain gets two innocent tokens, you can use them only twice per game, and each time gets you out of a compromising situation, the third time you're fucked
```

## 22. Bug priority and sprite approval

```text
ok it's decent but the raccoon is still a little bit chopped, the innocent one is good though
also another bug patch: you cannot use up a "who, me?" when danger isn't present
this time: 1. fix the bug patch first and 2. generate the raccoon sprites/characters, but don't activate them until I said yes; and yes, make all states that would appear in the game, from the neutral, moving, hiding, innocent, and beaten up one
```

## 23. Pleading expression and approval

```text
more reference, the generated sprites/chars are very good actually, just push them in for now, but before you do I want you to make the 🥺 face again, make sure it's pleading and sad and not smiling at all like the current one; like literally follow the facial features of that emoji, now go
```

## 24. Activate approved art

```text
this is good, immediately push all sprites into game, and tell me how to recompile it once it's done
```

## 25. Home layout

```text
move "small paws, big plans" to top left corner where there is no interference
also the text format, size font and style is just garbage
```

## 26. Crowd and terrain quality

```text
also before you fix that this is def a step up but the cushiion looks horrible, the person looks like a 伪人, and there should be more numbered, quality-looking students doing more than just walking around, the terrain is way to flat right now, too plain and AI generated
```

## 27. Testing access

```text
lastly, for testing purposes, make me able to go to either one of the three levels with no locking
```

## 28. Discarded props

```text
why is the red student literally me? 😭
the sprites are fine, the books are fine, ditch the plant pot and the coffee cup, we need like trash, newspapers, crumpled cardboard boxes, etc.
```

## 29. Library and dining students

```text
now what we need to make are like 4-5 new, different students for the library level, and reuse some students in a different order for dining, but they are sitting down and eating, some of them occasionally standing up to serve more food
```

## 30. Final chef count

```text
no we need 5-6 chefs, 1:2 gender ratio (2 males)
```

## 31. Architecture and reference game

```text
bro, right now the structures are still slop, like go take a look at Code Brown, how they did the landscape, the crossfading, and how they changed transparency between scenes, spaces and rooms, if you don't get it go play it; also the style of the game design and layout is so AI, change the font to something ornate, not Google docs default
```

## 32. Idle camera bug

```text
also something worse: the wean hall is experiencing an earthquake before the poor raccoon entered it or moved, like the game itself is literally glitching
```

## 33. Automatic transitions, twitching and density

```text
ok so good news: it works fine for now but still two issues: just watching sorrells can see that the transition between scenes is not automatic when it should be, and at least 3-4 terrains; like players don't have to click a button and when it's not far-left and like the x-position is a certain value it shifts within 0.2 seconds; 
also a serious issue in most terrains is that the sprites are twitching when they walk when they actually are not walking
and the ultimate issue is still to look at population density and not overwhelm players with like 7-8 concentrated NPCs clustered up on the screen, which is still happening rn, like this is not good
like west wing's population density (pic 1) is considered "good," while Schatz is like like really a mess right now, we want like 6-7 and max 8 frames for schatz, and sorrells (last pic) is okay but the movement is too unnatural

again, the ideal density is somewhere between the west wing picture and sorrells picture (1 and 3)
```

## 34. Continuation

```text
Continue this chat
```

## 35. Density clarification

```text
6-7 rooms/screens, adjust the NPC spacing and visibility accordingly, just use your reasoning and try to think that the ideal concetration is between West wing (4 people) and Sorrells (like 8)
```

## 36. Safe preview and physical iPhone

```text
ok convincing, the last step is to just remove the user walking in every time for every arena, like I don't really want to do the walking that wastes 5 seconds every time I restart a game, I hope it's just like press start, and then 5 seconds of grade period/preview before each round that the NPCs cannot interfere with, and then directly snap into the game
fix that, and tell me how do I run it on my iPhone 16 PM, and I will screen record something and send it in
```

## 37. Complete the repository documents and package

```text
Does your Github repo include your code, SPEC.md, REVIEW.md, README, and prompt log?
this is basic, just make everything based on this chat history (both REVIEW and README, I've done enough debugging in this one to do it without my involvement) and obviously prompt logs, fix that patch, package it, and let me push it up to Github in a fresh terminal.
```

## Human interventions and outcomes

Charlie downloaded the specification, worked in the Mac project directory, installed/configured an iOS Simulator after missing-runtime errors, ran the Copilot build, and sent screenshots and direct observations from the running game. They rejected the first placeholder implementation and generated-looking terrain, requested recognizable campus interiors and ornate fonts, approved character sprites after the sad-eye revision, established danger-only token use, opened all levels for testing, and repeatedly corrected cast, density and movement behavior. These interventions drove the accepted changes in DESIGN_CHANGES.md.

The builder inspected publisher footage for Code Brown framing; it did not claim to play the age-gated itch build. Approved generated character/prop sprites were bundled locally; terrain remains original code drawing. Unit tests, static renders, lint, typecheck and bundle exports are recorded in TEST_RESULTS.md. The physical iPhone recording and any resulting findings are not fabricated.

## Review provenance

The final request explicitly asks this build conversation to create REVIEW.md and README. REVIEW.md is therefore labeled as a contextual build/debugging review. No separate fresh-agent review prompt or output is supplied or invented. Likewise, this log does not manufacture React Native explanation questions that were never asked. REBUILD_PROMPT_LOG.md contains the earlier annotated implementation history.


## 38. Lower-left swipe and joystick conflict (verbatim)

```text
some feedback: not sure how to repackage it, but the swiping and the lower left controls are really at war with each other, so please fix that
```

Response: scoped the patch to touch ownership, route gestures, safe-area placement and update installation. No character, terrain, crowd or round-rule redesign was added.

## 39. Caption placement and GitHub publication

> now push it up, and just side note: move the caption to top instead of bottom so it doesn't block what items are on the floor

Charlie supplied the target repository: https://github.com/CheezyPegasus/evicted-raccoon . The caption and preview move above the playfield; the push helper uses this target when no origin exists.

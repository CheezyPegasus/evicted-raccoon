# Evicted Raccoon — rebuild

This is a complete Expo SDK 58 React Native source project. It uses Expo Router, native React Native controls, react-native-svg rooms and approved PNG character sprites, and AsyncStorage. The rooms are drawn in code. The approved character art is bundled as twelve transparent PNG frames, with a revised sad pleading expression for innocence. There are no generated terrain images or remotely loaded assets.

## Put it into the existing project

Stop the old Expo server with Control+C. Extract the archive, then run `bash install-raccoon.sh` from its folder. The default target is `~/Documents/evicted-raccoon`; an alternate target can be passed as the first argument. It moves the old app source and configs into a sibling backup, copies the replacement, and preserves Git history and the original SPEC.md. It backs up and updates README.md, REVIEW.md and prompt_log.md.

Then, in the target folder:

```sh
npm install
npx expo start --clear --ios
```

Use the same simulator already installed on the Mac. Expo Go receives the JavaScript bundle; no paid developer account or custom development build is needed for the bundled native modules used here.

## Sprite update and reload

The v10 build moves captions into a reserved top row and retains repaired touch ownership/control placement, the safe five-second indoor previews, completed documentation, automatic edge crossings, 0.2-second room transitions, more connected rooms, movement-driven sprite steps and a lower per-room population. It keeps the stable camera, approved cast, cutaway architecture and bundled ornate fonts. All levels remain open for testing. The installer replaces the app source and local assets together. To install and launch immediately from the extracted Desktop folder:

```sh
bash ~/Desktop/evicted-raccoon-v10/install-raccoon.sh --run
```

If already installed, stop the running Expo process with Control+C, then run `npx expo start --clear --ios` from `~/Documents/evicted-raccoon`. See SPRITES.md for the state-to-asset mapping.

## Play

Select any location and press Start. A safe five-second preview opens directly in the first room; the timer is full, controls/detection are disabled, and NPCs demonstrate their routes. Play activates in place at zero. Retry uses the same preview; no entrance walk is required. Continue across the right edge to enter the next room, or the left edge to go back; transitions take 0.2 seconds and require no door button or Grab press. The edge chevrons can also be tapped as a walking aid. Movement held on the pad or keyboard continues after the transition. Tap a glowing object to approach it, then hold Grab to collect.

NPC vision cones show attention. Three continuous seconds in exposed view evicts the raccoon. When a guard is watching or suspicion is active, tap Who, me? for the glossy-eyed innocent pose and a three-second escape window, use Hide beside a cover bin, or break sight. Each terrain attempt has exactly two innocence tokens shared across its entrance and all interior rooms. Safe presses preserve tokens and keep current movement or collection going. Each token clears suspicion immediately; moving ends the pose but keeps the remaining escape time. A third bluff while spotted causes immediate eviction. Holding the button never extends protection or spends the next token. Retrying starts a fresh attempt with two tokens. Away from cover, Hide / dodge uses energy to dash. Grab and movement end the pose.

The timer, task checklist, pouch, pause/abandonment, energy, consumable snacks, direct access to all three levels for testing, personal records, and duplicate-reward prevention are implemented. Choose any of the three levels from the start. Completed runs still save rewards and personal records. Completing dining unlocks the sleeping croissant-hugging home animation.

Browser keyboard controls: WASD/arrows, hold Space to collect, R to hide/dodge, press E to spend an innocence token, I for pouch, Escape for pause. Physical keyboard events are implemented on web; native iOS/Android use the full touch controls. Keyboard typing in iPhone Mirroring does not automatically provide game key events.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npx expo export --platform ios --output-dir ios-bundle-check
```

The included TEST_RESULTS.md distinguishes verified checks from checks that need the user's Mac. DESIGN_CHANGES.md records the new two-token rule alongside the original SPEC.md. REVIEW.md is the requested review assembled in this build conversation, with its provenance and native-verification limits stated. The original SPEC.md is retained. README.md and prompt_log.md are completed from the recorded project history; no historical commit or independent review is fabricated.

## Campus cast and rooms

West Wing has four students. Sorrells has five distinct library students and two women librarians, one older and one younger. Schatz reuses seven students in a different order plus six medium-height chefs in white toques: two men and four women. These are total cast sizes, not simultaneous room populations. Each West Wing interior has four students; Sorrells and Schatz each show four students and one staff member. Librarians and the six chefs are distributed across rooms. Diners eat, take one-at-a-time trips through the aisles for more food, and return to their original tables. Students also study, read, chat, and take phone breaks. Staff alternate patrol and work routines. Busy people temporarily stop paying attention; an attentive observer can still catch the raccoon.

The slogan is at the top-left of the home artwork, with space reserved for its progress badge. Ornate Berkshire Swash headings and readable Alegreya body text are loaded from five bundled TTF files before the app opens. No font download or native rebuild is needed. Font licenses are in assets/fonts. The HUD uses a compact inventory ribbon and the scene occupies the full width; the old editorial sidebar is removed. Props now include upholstered cushions, books, newspapers, battered cartons, crumpled paper, and litter; the plant-pot and coffee-cup props are omitted. Room drawings have floor depth, perspective seams, rugs, contact shadows, and more lived-in details. The camera measures a fixed native parent, filters subpixel layout noise, and holds an invariant frame while idle. Only room travel interpolates its position. Cutaway side walls, ceiling edges, an extruded floor and connecting doorways frame the interiors. Adjacent rooms are dimmed and crossfade horizontally during the 0.2-second transition. West Wing and Sorrells each have three interiors plus an entrance; Schatz has six interiors plus an entrance. Near side walls become translucent to reveal the raccoon. The timer runs during travel; movement, collection, bluff spending and detection wait until control returns. See CAST_AND_ROOMS.md for the full mapping.


## Walking and crowd repair

Player movement is based on actual displacement after collision, not the input direction alone. Pressing into furniture or a map boundary leaves the walk animation still. Player strides use distance travelled; NPC strides use route distance. Pausing freezes their simulation position and stride together. Seated, reading, serving and stopped poses have no vertical idle bob.

NPC routes round aisle corners, cap movement speed, ease into starts/stops and pause at their endpoints. Diners use walking sprites while travelling, a stationary serving pose at the buffet, and their eating pose only after returning to their seat. Four departure slots are spaced 48 seconds apart in a 192-second cycle, with no overlapping refill trips. Pickups are separated within each room and are reachable through its collision map.


## Phone and GitHub

README.md contains the iPhone 16 Pro Max / Expo Go instructions and the ready-to-run fresh-terminal commands. Run `bash ~/Documents/evicted-raccoon/push-github.sh` after installing to commit and push the current branch. It reuses origin or defaults to `https://github.com/CheezyPegasus/evicted-raccoon.git` when absent. A successful Git push is required before treating the update as published.


## v9 control update

Use `bash ~/Desktop/evicted-raccoon-v10/install-raccoon.sh --phone` after stopping the old server and extracting the archive. This copies the updated source/documents, runs npm install and launches Expo Go with a cleared cache and tunnel. Scan the new QR code on the already-signed-in phone. `--run` still launches the Simulator. No manual ZIP packaging or native Xcode rebuild is needed for these JavaScript/control changes. The phone control check is described in TEST_RESULTS.md.

## v10 caption placement

The gameplay caption and safe-preview countdown occupy the same fixed-height row above the playfield. Neither covers floor pickups, and the row keeps the scene height stable when preview ends. Status, checklist and danger overlays retain their separate positions.

# Evicted Raccoon

A clean, comedic campus stealth game by Charlie, developed with Copilot and ChatGPT/Codex. Borrow cushions from West Wing, collect bedding materials in Sorrells, and escape Schatz with one perfect croissant for a raccoon asleep in its dumpster.

This README was assembled with AI from Charlie's stated design decisions and debugging reports. It does not claim an unaided personal reflection. The original pre-build SPEC.md is retained; accepted changes are recorded in DESIGN_CHANGES.md. REVIEW.md is a review from this build conversation, not an independent second-agent review.

## Why this game

Charlie wanted Code Brown's urgency—move to a location, perform keyboard/touch actions under a deadline, and stop before being caught—with clean humor, familiar CMU settings and an expressive raccoon. The cozy ending, a raccoon hugging a croissant in a dumpster, gives the increasingly risky errands a concrete purpose. Original code-drawn campus rooms and approved character art give the game its own identity.

## Screens and interactions

**Dumpster Home** shows the raccoon, permanent furnishings, completion records and the three selectable locations. Completing dining unlocks the sleeping croissant hug. All locations are available immediately for testing.

**Task Scene** keeps the caption and preview countdown in a reserved row above the playfield, leaving floor items unobstructed. It contains the level briefing, a safe five-second preview, connected rooms, movement pad, Grab, Hide/Dodge, Who, me?, energy, timer and item checklist. Start and Retry place the raccoon inside the first room. During preview, NPC routes are visible, detection and gameplay input are disabled, and the round clock stays full. At zero the controls and normal detection activate in place. Walking across a left/right threshold changes rooms automatically in 0.2 seconds.

**Pouch, pause and result overlays** let the player inspect supplies, eat collected food for energy, pause or abandon a run, retry after eviction, and continue after success. The pouch/pause/background stop simulation time. Rewards and personal bests persist across restarts; unfinished attempts are temporary.

| Arena | Goal | Gameplay limit | Connected spaces, including optional entrance | Visible NPCs per interior |
| --- | --- | --- | --- | --- |
| West Wing | 3 cushions | 5 minutes | 4 | 4 |
| Sorrells | 5 crates, 4 cardboard sheets, 6 paper bundles | 8 minutes | 4 | 5 |
| Schatz | 7 snacks, including the croissant | 7 minutes | 7 | 5 |

The full cast includes five library students, two women librarians, seven returning diner identities and six chefs (two men/four women). They are distributed across rooms. Only one diner per room leaves their seat for a refill at a time.

## Setup and run

Requirements: Node.js 22.13 or newer, npm, and a free Expo account. This project uses **Expo SDK 58.0.26**, React Native **0.88.1**, React **19.3.0** and Expo Router **58.0.32**. Fonts and all game art are bundled; the game has no backend or AI API.

After cloning, from the repository root:

```sh
npm install
npx expo login
npx expo start --go
```

On an **iPhone 16 Pro Max**, install/update [Expo Go](https://apps.apple.com/us/app/expo-go/id982107779), sign in with the same Expo account as the Mac, put both devices on the same Wi-Fi, and scan the terminal QR code with the iPhone Camera. Allow local-network access if asked. Keep the terminal running. To install this update and launch the phone server in one step, use `bash ~/Desktop/evicted-raccoon-v10/install-raccoon.sh --phone` after extracting it. If the campus network blocks the connection, stop Expo and use `npx expo start --go --tunnel`; install the requested ngrok helper if prompted. Expo's account requirement is for its development tool, not an in-game login. No paid Apple Developer subscription is needed for the App Store Expo Go route.

For the installed iOS Simulator: `npx expo start --clear --ios`. For web: `npm run web`. For Android: `npx expo start --android`.

**Actual reported test environment:** Charlie ran the project in an iOS Simulator on macOS with Xcode 26.2 (17C52) and supplied screenshots/debugging feedback. The simulator device model/iOS runtime was not stated. The physical iPhone 16 Pro Max recording was planned when this version was packaged; no physical-device result or video link is claimed yet. Builder verification ran on Linux/Node 24.22.3.

## Controls

Touch supports every action. The movement pad sits inside the phone safe area, with clearance from the left edge and home indicator. It tracks the finger that started on it; pressing Grab with the other thumb does not redirect the pad, and lifting the movement thumb stops it immediately. Swipe-back navigation is disabled during gameplay; use the Home button to leave. Use the joystick or tap a highlighted item to approach it; hold Grab while stationary to collect. Walk across room edges to travel. Hide/Dodge hides at cover or spends energy on a dash. Who, me? spends one of two shared tokens only when an NPC sees the raccoon or suspicion is active; it clears suspicion and gives three seconds to escape. A third exposed bluff evicts immediately. Safe presses do not spend tokens.

Web keyboard controls: WASD/arrows, Space to collect, R to hide/dodge, E for Who, me?, I for pouch, Escape to pause. Native phone play uses touch; iPhone Mirroring keyboard input is not implemented as game input.

## Debugging and what it demonstrated

Charlie's screenshots and follow-up reports drove the revisions: the original maps lacked recognizable campus details; raccoon sprites clipped at their edges; safe Who, me? presses consumed tokens; Wean Hall shook while idle; stationary actors kept cycling walk poses; and Schatz rendered thirteen NPCs together. The fixes separated state from presentation: a fixed parent measures the camera, strides follow actual displacement, tokens require actual danger, and the cast is spread across connected rooms.

The central lesson from that process is that a successful build does not establish good mobile behavior. Native screenshots exposed layout and density failures that typechecking could not detect. Focused state tests then made the reported failures reproducible. This is a project-analysis summary drawn from the conversation, rather than an invented first-person learning claim.

## Verification and review decisions

```sh
npm run typecheck
npm run lint
npm test
npx expo export --platform ios --output-dir ios-bundle-check
npx expo export --platform web --output-dir web-bundle-check
```

Version 10 has **79 passing tests** covering gameplay, tokens, camera stability, automatic traversal, collision reachability, crowd density/motion, sprites and the safe preview. TEST_RESULTS.md separates these checks from unverified native behavior. REVIEW.md maps the original fourteen acceptance criteria to the current implementation and records intentional changes.

The original spec's locked progression, two-floor layout, held unlimited innocence, timer starting immediately on Start and idle bobbing were intentionally replaced after Charlie's explicit feedback. Those differences are documented, not hidden. A fresh-agent review, native force-close persistence demonstration, phone safe-area/readability check and final screen recording are not claimed by this archive. Existing Git history is preserved by the installer; historical commits are not reconstructed.

## Install this update and push

Extract the v10 archive to Desktop, stop the old Expo server, then:

```sh
bash ~/Desktop/evicted-raccoon-v10/install-raccoon.sh
bash ~/Documents/evicted-raccoon/push-github.sh
```

The installer backs up replaced source/documents, keeps Git history and an existing original SPEC.md, and updates README.md, REVIEW.md and prompt_log.md. The push helper checks the required files, commits changes and pushes the current branch to origin. If no origin is configured it uses `https://github.com/CheezyPegasus/evicted-raccoon.git`. It does not create a GitHub repository or force-push. Git authentication must already work on the Mac. Verify the five required deliverables on GitHub after the command succeeds.

## Project files and credits

- `src/app/`: Home, gameplay and Expo Router layout.
- `src/game/`: pure rules, preview, traversal, crowd routines, animation selection and persistence.
- `src/components/game/`: room drawings, characters, objects and touch controls.
- `assets/game/`: 108 approved game PNGs plus app icon; `assets/fonts/`: Berkshire Swash/Alegreya with SIL licenses.
- `SPEC.md`, `REVIEW.md`, `prompt_log.md`: original specification, this-chat code review and actual recorded user prompts.
- `DESIGN_CHANGES.md`, `TEST_RESULTS.md`, `ART_REFERENCES.md`: accepted changes, test evidence and campus/game/font references.

Gameplay inspiration: [Code Brown by CreaTeam](https://createam.itch.io/code-brown). No Code Brown assets or code are included. Character/prop art was generated and approved in the conversation; campus room drawings are original SVG code informed by the references in ART_REFERENCES.md.

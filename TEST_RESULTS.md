# Verification of version 8

Environment: Node 24.22.3 on Linux, Expo SDK 58.0.26, React Native 0.88.1, react-native-svg 15.16.0. Charlie confirmed the v6 camera repair works on their Mac. The v8 changes below have not been run in that Mac Simulator by this builder.

## Passed

- `npm run typecheck` and `npm run lint`: successful, zero lint warnings.
- `npm test`: **71 tests pass**. Existing deadline, movement, collection, energy, visibility, danger-only innocence, third-bluff eviction, reward/save and sprite-state rules remain covered. Crowd fixtures now exercise the distributed room cast instead of requiring every identity in one room.
- Traversal checks walk the complete room chain forward and backward without Grab, prevent arrival bounce/skipped rooms, stop at the final room, reject invalid room links, preserve inventory/token/time budgets, and prioritize a deadline that expires at an edge. Frame interpolation finishes in 0.2 seconds.
- Sprite checks verify that blocked/idle movement cannot advance the player stride, actual displacement advances it by the travelled distance, stale walk moods stay still, and stationary NPCs do not bob. Patrol endpoint pauses preserve position and stride.
- Movement sampling across all interiors covers a full dining cycle at 0.1-second intervals. No NPC teleports or exceeds the 48-world-unit/second walking limit. Dining sampling across two cycles verifies a five-person population, at most one student away from their seat, and no concentrated stack of three actors within 100 world units of a person.
- Map checks verify objectives in every interior, original objective totals, separated pickup coordinates and approachability through each room's actual collision map. Cast checks retain all five library identities, both librarians, seven returning diners and six chefs with two men/four women.
- Idle-camera checks retain the v6 regressions for invalid/subpixel layout events and an invariant camera across 1,000 idle clock samples. The fixed parent measurement remains unchanged.
- iOS Hermes export and web static export succeed. All 108 gameplay PNGs and five TTF font files are bundled. No new native dependency was added.
- Updated room renders were visually inspected. The room-transition and crowd-motion GIFs sample the real scene/sprite components; they are render previews, not native gameplay recordings.
- Installer syntax, source/font copying, backup creation, preservation of Git history/original SPEC, and replacement of README, REVIEW and prompt_log.md with backups were verified against a disposable target.

- Safe-preview checks verify immediate indoor placement for all three arenas, all five protected seconds, unchanged timer/energy/tokens/work/inventory, disabled detection/actions, continued NPC routes without a jump at activation, no double-Start restart, and fresh previews after Retry.
- Source/UI checks verify that the countdown appears in Task Scene, touch actions are disabled, keyboard inputs are ignored during preview, the activation frame clears queued input, and AppState/pause/pouch stop both preview and gameplay. These checks do not constitute an executed native UI test.

- Git push helper was exercised against disposable local bare remotes for both existing-origin and missing-origin cases. The pushed tree includes source, SPEC.md, REVIEW.md, README.md and prompt_log.md; the existing history remains an ancestor. No live GitHub account was accessed or published.

## Native checks still needed

- Observe the five-second preview, frozen clock, inactive controls and danger-free NPC routes on the physical iPhone; verify Retry opens directly indoors.

- Hold the joystick through each edge and release during a transition; confirm the 0.2-second fade, resumed movement and stopped input on the affected Mac.
- Watch a stationary person and a blocked raccoon; verify no cycling walk pose. Pause while an NPC walks, then resume.
- Walk through the 4/4/7 spaces, inspect per-room density and try a full three-level run. Native frame rate, compact HUD metrics and live touch behavior are not established by a successful bundle export.
- Native background/resume and saved-progress failure/retry behavior remain unverified here.

This is the builder's validation record, not an independent course REVIEW.md or Charlie's personal learning reflection.

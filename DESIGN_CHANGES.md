# Rule update — two innocent tokens

This update supplements SPEC.md. If an innocence rule in the original specification differs, this rule takes precedence.

Each West Wing, Sorrells, or Schatz attempt begins with **two innocence tokens**. The outdoor area and both floors share that budget; doors, stairs, pausing, and the pouch never refill it. A new or retried terrain attempt begins with two.

Only while danger is present, pressing **Who, me? / E** spends one token immediately, interrupts collection, clears all accumulated suspicion, and gives three seconds of protection from NPC detection. The raccoon shows its glossy, sparkly 🥺 eyes while stationary. Movement or collection ends the pose while the protection countdown continues, allowing an escape. The level timer continues during protection.

Holding the control cannot renew the effect or spend a second token. Pressing again while protection is active neither spends another token nor extends the countdown. After protection expires, NPC detection resumes normally.

With zero tokens, a new bluff while spotted or already under suspicion causes **immediate eviction**, with the failure message “The big eyes worked twice. This time, they remembered you.” A bluff in any unwatched safe area provides no protection and shows a token-saved message without consuming a token. This applies whether two, one, or zero tokens remain. It cannot create a negative token count.

The action displays the remaining budget as **2/2 → 1/2 → 0/2**, plus the active escape countdown. No tokens can be used before Start, after success/eviction, or to cancel a timeout.

## Danger-only activation patch

Danger means a guard currently has an unblocked view of the raccoon, or the raccoon is already under active suspicion. An indoor location or a nearby guard alone does not count. Outside areas, hiding spots, and broken sightlines preserve the budget.

A safe press changes only the feedback message and input latch. It cannot start immunity, cancel ongoing movement/collection, or reserve an automatic activation: holding from safety into danger requires release and a fresh press. The action subtitle reads “SAFE · TOKEN SAVED” until danger is present.

## Approved sprite activation

Charlie approved the generated character set and explicitly requested activation after the innocent expression was redrawn. All twelve frames are now active. The innocent sprite has raised inner brows, large watery eyes, and a small closed downturned frown with no smile. Walk and collection use alternating frames; hiding, danger, dodge, capture, celebration, and croissant sleep have dedicated art.

PNG frames share a transparent 512 × 512 canvas and a foot baseline at y=480. Scene placement pins that baseline to the player location. The horizontal player margin is 95–905 world units so the full tail and paws fit inside the scene when facing either direction. The final home scene raises the sleeping pose enough to show the full croissant above the dumpster rim. SPRITES.md records the active mapping.

## Acceptance checks

- All three terrains start with exactly two tokens.
- Safe presses never consume tokens or grant protection.
- The first and second danger activations consume one each and clear suspicion.
- Held/repeated input cannot prolong immunity or accidentally spend another token.
- A third exposed bluff evicts immediately.
- Changing floors does not refill tokens; starting a new attempt does.
- The countdown, terminal states, and saved rewards retain their existing behavior.


## v5 campus population, UI and test access

- All three levels can be selected from the beginning, without a completed-level prerequisite. Records and rewards still save normally.
- Home slogan moved to the top-left of the artwork, with room reserved for the shortened progress badge. Typography at v5 used rounded headings and system body text; v6 replaces that pairing as described below.
- Four West Wing students; five new Sorrells student identities plus two librarians (older and younger women); seven reordered returning student identities in Schatz plus six chefs in white hats. The chef crew is two men and four women, with white, Hispanic and Black/African identities.
- Dining students begin seated and eating, then leave via aisles to collect more food and return to their original seats on staggered 30-second cycles. Other students study, read, chat, and take phone breaks. Staff patrol and alternate work/watch states. Busy actors do not automatically see the raccoon.
- Retired student design 2 is absent from the active rosters and delivered student/dining assets.
- Tactile illustrated cushions and collectible objects replace the flat placeholder icons. Books and discarded campus materials decorate the rooms; no plant-pot or coffee-cup prop is included.
- Room depth comes from perspective floor seams, shading, contact shadows, a dorm rug, bulletin notes, book stacks and scattered litter. The v5 adaptive camera is superseded by the stable scene camera below. Nearby foreground people fade slightly to keep the raccoon readable.

## v6 architecture, transitions, typography and camera repair

- The scene no longer measures its own SVG. A fixed outer native View owns the viewport; non-positive and invalid measurements are ignored, and changes smaller than two rounded pixels retain the existing viewport. The viewBox has no clock or actor dependency at rest. This removes the self-measurement feedback path suspected in the reported idle Wean Hall shaking. Live native confirmation remains necessary.
- Outside, the lower floor and the upper floor share fixed world origins. Doorways interpolate horizontally and stairs vertically with smoothstep easing over 0.72 seconds. Outgoing and incoming room layers crossfade between full visibility and a dim context opacity. Their characters fade out/in separately. Travel cannot stack or accept new movement/work/bluff input until the fade ends. The deadline and protection countdown still run; detection cannot accumulate while controls are unavailable.
- Rooms have cutaway side walls, ceiling edges, front floor thickness, recessed shadows, a side door and an actual drawn stair flight aligned with the portal. Side-wall opacity follows distance to the player and reveals the full silhouette near an edge. Inactive context rooms have no actors or pickup controls. These are game zones, not a literal campus floor plan.
- Wean's exterior is redrawn with concrete piers, recessed glazing bands and a stepped entry, rather than reusing a brick-house facade. West Wing and Cohon receive separate brick/glass facades. All architecture remains original SVG code, not generated terrain imagery.
- Berkshire Swash headings and Alegreya regular/medium/bold/italic text replace system fonts. The actual font files and SIL Open Font Licenses ship in assets/fonts. Font loading gates the initial screen, with an explicit failure message if assets cannot load. Titles use the real regular Berkshire face instead of synthetic heavy weight.
- The gameplay scene uses the full main-panel width. A small illustrated inventory ribbon replaces the large marketing-style checklist sidebar. The HUD, action plaques, menus and home tickets use restrained rectangular frames instead of large rounded pills. The home slogan stays in its reserved top-left position.

Code Brown reference: the publisher's Steam gameplay footage was inspected for cutaway framing and active/inactive space hierarchy. The itch build presents an age gate; it was not played. No source, images, fonts or other assets from Code Brown were copied. The easing and timings above are this game's implementation, not measurements of the reference.


## v7 automatic traversal, screen count and density

This section supersedes v5/v6 population-per-room, floor-navigation and animation-timing details. The approved art, ornate fonts, fixed parent measurement and two-token rules remain unchanged.

- Charlie clarified that “6–7, max 8 frames” means room/screens, with NPC concentration between the four-person West Wing reference and the approximately eight-person Sorrells reference. Schatz now has six interiors plus its entrance, seven spaces total. West Wing and Sorrells each have three interiors plus their entrance, four spaces total.
- Rooms form a horizontal bidirectional chain. Walking right past x=875 or left past x=125 starts travel; the exterior entrance threshold is x=835. No confirmation or Grab press is required. The eased crossfade lasts 0.2 seconds. Arrivals at x=165 or x=825 prevent bounce-back, with vertical position retained within the walking lane. Held movement persists; new work/bluffs are blocked during the fade, and the deadline continues.
- Four NPCs populate each dorm interior; four students and one staff member populate each library/dining interior. The full student/librarian/chef identities are distributed or reused across rooms. No hidden extra actors detect the player from inactive rooms. Only active-room actors appear outside transitions.
- Player steps depend on actual movement after collision. The cumulative stride distance stays fixed when blocked or idle. NPC steps use distance along continuous rounded paths; their clock is the simulation's elapsed time, so paused positions cannot keep stepping. Stationary actors have no idle bob. Movement starts/stops ease rather than snapping between fast linear legs.
- Only one diner per room leaves their seat at a time, with departure slots 48 seconds apart. They use walk sprites while travelling, hold still while serving, and return to their original seat before displaying the eating pose. Chefs remain at their assigned station and alternate serving/watching; the six identities are distributed across the six dining interiors.
- Distinct study, stacks and bakery spaces supplement the earlier room drawings. Interior side doors replace the old two-floor stair toggle. Objectives are spread through all rooms, with no overlapping pickup positions; collision-map reachability is checked.


## v8 safe round preview

Start and Retry immediately place the player in the first interior room. Each attempt has a five-second preview; this is not repeated at normal room crossings. The round timer remains at 5/8/7 minutes, energy stays full, work/pickups/input are blocked, and NPCs cannot detect the raccoon or consume a token. NPC routes can be observed; a separate preview elapsed value is retained after activation so the crowd does not snap back. At zero, input latches are cleared and gameplay activates in place. Pause, pouch, abandonment and app backgrounding freeze the preview too. All v7 room counts, crowd limits, automatic crossings and approved sprites remain in place.

README, REVIEW and prompt_log.md were completed from this conversation at Charlie's request. REVIEW identifies its build-conversation provenance; it is not presented as a fresh-agent course review. The original SPEC.md is retained, and this section records the later accepted behavior. The installer now updates the three completed documents and backs up their predecessors while preserving Git history and an existing original specification.


## v9 control gesture repair

The joystick is now a 96/112-point hit area with a non-interactive visual knob, a small neutral dead zone and stable page-coordinate tracking for one identified finger. Native touch events replace PanResponder's combined multi-touch stream. A second action finger cannot move the joystick, and the movement finger's release stops it while another finger remains pressed. Cancellation, pause, preview and unmount clear ownership. The web uses pointer capture on the owned pointer, with touch-action disabled only on the pad. Held joystick/keyboard movement takes priority over competing tap-to-walk targets.

The gameplay route disables iOS swipe-back dismissal. Device safe-area side/top padding and bottom control clearance keep the pad away from cutouts, screen edges and the home indicator. The larger hit area remains separate from action buttons. The app's Home/abandonment flow is retained. No new native dependency or game-content change is introduced. `install-raccoon.sh --phone` installs the update and starts the existing Expo Go tunnel workflow.

## v10 top caption

Charlie reported that the bottom caption obscured floor items. Instruction/event text and the preview countdown now share a reserved row above the playfield. The row has a constant height before and after the countdown, avoiding a camera resize at activation. The existing room, cast and control behavior is retained.

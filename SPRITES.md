# Active character sprites

All approved character states are active. The original smiling innocence atlas cell is not shipped: `innocent.png` uses the separately regenerated sad 🥺 expression. The image generator was used for the atlas and replacement face; technical preparation separated whole silhouettes, removed alpha-1 export speckles, and padded the images without redrawing the approved character.

All PNGs live in `assets/game/raccoon/`. Every frame is 512 × 512 with transparency and a shared foot baseline at y=480. `frames.json` records source bounds and placement. No character assets are downloaded at runtime.

| Game state | Active frame(s) | Motion |
| --- | --- | --- |
| Neutral | idle.png | Still, with no idle body bob |
| Walking | walk-a.png, walk-b.png | Alternates every 22 world units travelled; still against obstacles |
| Collecting | work-a.png, work-b.png | 6 frames/sec; continues when danger is present |
| Hiding | hidden.png | Low crouch and subdued opacity |
| Who, me? | innocent.png | Sad watery eyes, raised inner brows, closed frown; no smile |
| Danger | panic.png or walk frames | Stationary panic; moving uses distance-driven walk frames; collection retains its work cycle |
| Dodge | dash.png | Dedicated low leap |
| Caught / beaten-up | caught.png | Ruffled fur, bandage, dazed pose and slight wobble |
| Success | success.png | Raised paws and a small celebratory hop |
| Croissant ending | sleep.png | Sleeping croissant hug and slow breathing |

Facing left mirrors the same full silhouette. Keeping image nodes mounted lets animation change opacity rather than repeatedly replacing image sources. The source PNGs have enough transparent border to preserve ears, paws, tail tips and decorative marks. The home scene displays the croissant above the rim.

Character sources: approved twelve-pose atlas generated in this conversation; revised pleading sprite generated after Charlie's explicit request for the literal sad 🥺 facial features. CMU room references and drawings remain as listed in ART_REFERENCES.md.

Campus people and prop sprites are active as described in CAST_AND_ROOMS.md. The table above covers the raccoon states.

NPC walking uses route distance, not wall-clock time. Resting, reading, serving and eating do not bob or cycle walk poses. Moving diners use the existing student walk frames, with a stationary tray pose at the buffet and the seated eating pose at their table. No new character art was generated for v7.

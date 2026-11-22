# Campus cast and room update

All three locations are immediately selectable in this testing build. No completed-level prerequisite is applied.

| Location | Total student cast | Total staff cast | Activities |
| --- | --- | --- | --- |
| West Wing | 4 | None | Walking, phone breaks, laptop work, reading/chatting |
| Sorrells | 5 distinct library designs | 2 women librarians, one older and one younger | Laptop work, reading; staff patrol, carry books and shush/watch |
| Schatz | 7 reused designs in a different order | 6 medium-height chefs in white toques | Seated eating; staggered buffet trips and return; chefs serve and watch at their room stations |

## Chef crew

| Sprite identity | Gender | Appearance |
| --- | --- | --- |
| 0 | Man | White, sandy-grey hair, short beard, navy apron |
| 1 | Woman | Hispanic, dark tied-back hair, green apron |
| 2 | Man | Black/African, close-cropped hair, burgundy apron |
| 3 | Woman | White, blonde ponytail, blue apron |
| 4 | Woman | Black/African, short curls, plum apron |
| 5 | Woman | Hispanic, salt-and-pepper hair, terracotta apron |

## Assets and routines

- `assets/game/students/`: 32 PNGs, eight active identities with two walking frames, a seated study pose and a social/reading pose. Library identities are 4–8.
- `assets/game/dining/`: 14 PNGs, seated eating and tray-carrying poses for seven returning identities.
- `assets/game/staff/`: 32 PNGs, two librarians and six chefs, each with two walk frames and two work/watch poses.
- `assets/game/props/`: 18 PNGs, three fabric cushions plus collectibles, books and discarded newspapers/cartons/paper/litter. Plant and coffee props are absent.
- Raccoon sprites and the danger-only two-token rule continue to apply.

The table lists total identities available across a level. A West Wing interior shows four students. A Sorrells or Schatz interior shows four students and one staff member: five visible NPCs, rather than the full seven- or thirteen-person cast. Librarians alternate between rooms; each of the six Schatz interiors has a different chef. All identities and the two-men/four-women chef ratio remain intact.

Diners have 48-second departure slots in a 192-second cycle. At most one student is away from their seat in each room. They walk through a rounded aisle route at a capped speed, stop to serve, return, and resume eating at their own table. Their walking pose only cycles while their position changes. Other stationary NPCs have no idle bob. Staff and students have separate attention windows. A distracted actor does not trigger detection; visible attentive people do. IDs above heads make individuals distinguishable; staff use L1–L2 and C1–C6. Foreground people near the player fade slightly so they do not hide the raccoon.

The generated illustrated actors/props are locally bundled. Rooms remain code-drawn from the CMU photo references, with added shading, perspective floor seams, fabric/rug details, contact shadows, books, notes and litter. This is a game interpretation, not a building floor-plan replica.


## Connected spaces

| Location | Interior rooms | Total spaces with entrance | Visible NPCs per interior |
| --- | --- | --- | --- |
| West Wing | TV lounge, quiet lounge, study nook | 4 | 4 |
| Sorrells | Bamboo portal, glass study rooms, reading stacks | 4 | 5 |
| Schatz | Window tables, salad counter, central dining, hot food counter, far dining room, bakery counter | 7 | 5 |

Move across a room's left/right threshold to change rooms automatically in 0.2 seconds. The links are bidirectional, terminate at the final room, and do not require a door or Grab button. The world camera remains still between crossings. These spaces interpret the buildings for play and are not measured floor plans.

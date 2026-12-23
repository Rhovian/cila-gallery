# Gallery walkthrough

Run on 22 December 2026 with headless Chromium (software WebGL) against the production build, and compared with commit `8e57211`. Physical phones, touch scrolling and other browsers were not tested.

## Compared with the baseline

| Check | Baseline | Now |
|---|---|---|
| Displays / framed surfaces | 11 / 17 | 11 / 17, every position and size equal to within rounding |
| Scroll distance, desktop / phone | 9,880 / 14,440 px | Same |
| Art stops, desktop / phone | 11 / 17 | Same, plus the introduction |
| Desktop framing at 1440 × 900 | | Matches in screenshots of the intro and stops 1, 4, 6 and 11 |
| Flying over the Jails at 390 × 844 | Sides cropped | Full width and frame visible |
| Phone labels | Every group member shared its group's label | Each names its artwork, e.g. "Happy Birds, Sad City — Ghost" |
| Wall plaque | Title and count | Also the story, where it fits |

## Desktop, 1440 × 900

- The introduction shows at load, before any scrolling.
- Scrolling forward shows the 11 displays in order and ends on Freedom?. Scrolling back shows the same stops in reverse.
- Clicking Ghost shows "Happy Birds, Sad City — Ghost" and parks the tour at its group. The close-up stays after parking.
- Clicking a painting before any scrolling replaces the "Scroll to enter" hint, and Escape leaves it dismissed.
- A second click, a click away, Escape and the mouse wheel each return to the group.
- A close-up survives resizing to 1000 × 800. At 1024 × 768 the whole group still fits.

## Phone, 390 × 844

- Scrolling visits all 17 artworks in order and ends on Freedom? — No. 2. Scrolling back shows the same stops in reverse.
- Labels hide at each close-up and return during movement.
- Going from desktop focus on Ghost to phone width lands on Ghost. Rotating to 844 × 390 shows its group, and rotating back returns to Ghost.

## Site

- "← Works" leaves the room for `/gallery`. Browser Back into the room, or a reload, starts at the introduction with the scroll hint.
- `/gallery#venezuela-impressions` opens the collection directly. Expand, collapse, Back and return from the room all work.
- The home collage fills 18 cells.

## Sample diptych

In a temporary copy, a second room held a diptych and the Happy Birds group with authored tours. Both room pages built without a new page file. The diptych read "1 work, 2 panels". A group, one of its artworks, a narrative, the same artwork again and a single panel each showed the right label. The sample is not in the published collection; `tests/gallery.test.ts` keeps a small version.

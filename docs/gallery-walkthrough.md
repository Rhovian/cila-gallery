# Gallery walkthrough

## Framing and hanging

Run on 23 December 2026 with headless Chromium (software WebGL) against the production build, at 1440 × 900 and 390 × 844. The exhibition and viewer checks below were repeated at all five of their sizes. Physical phones and other browsers were not tested. Where this differs from the runs below, this is current.

- Only the four Happy Birds works have a frame on the page, white with a cream mat. Frames in a row are one height, and photographs keep their proportions.
- Captions beneath a group's title read "No. 1", "No. 2", "No. 3" and "Ghost". Links and inquiries still carry full names.
- The frame leaves the viewer's controls clear, and zooming hides it.
- In the room Happy Birds hangs two by two, in the page's order. Clicking each finds that work, and Escape returns to an identical picture.
- Choosing a painting by keyboard keeps focus on it, so a second Enter opens the viewer. Focus was dropped before.
- Paintings hang at different heights, by `dimensions`. Sculpture has no frame, and canvas and wood float in theirs.
- In a temporary copy, oak, walnut, black, a custom green, mats, floating frames and `frame: false` were each viewed on the page and in the room.

## Exhibition and artwork viewer

Run on 23 December 2026 with headless Chromium (software WebGL) against the production build, at 1440 × 900, 390 × 844, 768 × 1024, 320 × 568 and 844 × 390, the last three with reduced motion. Physical phones and other browsers were not tested. Where this differs from the earlier run below, this is current.

- The Venezuela Impressions page shows 16 works and 17 pictures. Each has an address, `/gallery/venezuela-impressions#<work-id>`, that opens it.
- In the viewer: arrows and swipes change works, tap, wheel and pinch zoom, and Escape leaves the zoom before the viewer. Back also closes it.
- All 17 paintings in the room can be opened. A click on a close-up opens it, where it used to pull back. Closing with Escape or Back returns to the same scroll, label and keyboard focus, and with reduced motion to an identical picture.
- Focusing a painting before any scrolling removes the "Scroll to enter" hint at once. No hint overlaps the words or actions in any frame.
- The room's back link leads to its collection. `/gallery#<collection-id>` leads to the collection's page.
- Labels read "Happy Birds, Sad City: Ghost" and "Freedom? No. 2", and now include year, medium and dimensions.

## Tour refactor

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

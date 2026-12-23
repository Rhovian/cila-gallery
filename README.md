# CILA Gallery

A scroll-driven virtual gallery for Carolina Amat (CILA), built with Astro, Vue, GSAP, and three.js.

## Stack

- **Astro** — site shell, static page generation, multi-page routing
- **Vue 3** — interactive UI islands inside the gallery (overlay, progress, scroll hint)
- **GSAP + ScrollTrigger** — scroll position, pinning and easing curves
- **three.js** — 3D scene rendering
- **Tailwind CSS** — styling with a custom warm palette
- **TypeScript** — strict mode across all source

## Quick start

```bash
pnpm install
pnpm dev
```

Then visit the URL Astro prints (usually `http://localhost:4321`).

Key routes:

- `/` — landing page
- `/gallery` — Works, one full-bleed cover per collection
- `/gallery/<collection-id>/<work-id>` — a work on its own page, for sharing; its preview is that work's photograph
- `/gallery/<collection-id>` — a collection; `/gallery#<collection-id>` redirects here
- `/gallery/<collection-id>#<work-id>` — a work, open in the artwork viewer; also works on the room's URL
- `/gallery/<room-id>/room` — a room, the 3D experience
- `/about`, `/cv`, `/contact` — about the artist. Their words are in `src/pages/`; the email is in `src/content/inquiry.ts`
- Addresses from the artist's earlier site redirect, in `public/_redirects` (Cloudflare Pages)

## Project structure

```
src/
├── types.ts                 # Authoring types: Collection, Artwork, Panel, Group, Room, TourStop
├── content/
│   ├── index.ts             # Registers collections and rooms
│   ├── series/              # One file per collection: artworks and groups
│   ├── rooms.ts             # What hangs in each room, and any authored tours
│   ├── catalogue.ts         # Validates content, looks up references, names, works and image URLs
│   ├── framing.ts           # Each work's frame, mat and depth, for the page and the room
│   ├── inquiry.ts           # The email behind every inquiry link
│   └── files.mjs            # Build-time check of image files and aspects
├── gallery/
│   ├── layout.ts            # Where every painting hangs
│   ├── scene.ts             # three.js geometry for the room and displays
│   ├── mount.ts             # One mounted work: picture, frame and shadows
│   ├── labels.ts            # Words for the wall plaque and the overlay
│   ├── tour.ts              # Tour stops and the schedule that times them
│   ├── choreography.ts      # Scroll and focus → camera and overlay
│   ├── state.ts             # Reactive state read by the Vue components
│   ├── viewer.ts            # The artwork viewer, over a page or the room
│   ├── pictures.ts          # Opens a page's pictures in the viewer
│   ├── opening.ts           # Limits the Works transition to Works and Venezuela Impressions
│   └── init.ts              # Wires renderer, scene, input and choreography
├── layouts/                 # Base.astro (every page), Wall.astro (plaster, nav and footer),
│                            # Page.astro (About, CV and Contact)
├── styles/opening.css       # Works panel → Venezuela Impressions transition
├── components/              # GalleryRoom.vue (canvas host) and its overlays, SiteNav.astro,
│                            # Painting.astro (a canvas on the wall), Hung.astro (with its caption),
│                            # Work.astro (Venezuela Impressions), Viewer.astro (every work)
└── pages/
    ├── gallery.astro        # Works
    ├── gallery/venezuela-impressions.astro # The exhibition, arranged by hand
    ├── gallery/oman-impressions.astro # Two paintings, between desert and sea
    ├── gallery/[collection].astro # One page per other registered collection
    ├── gallery/[collection]/[work].astro # One page per work
    ├── paintings/           # Resized copies of the photographs, made at build time
    └── gallery/[room]/room.astro  # One page per registered room
```

## Architecture

The room is a single Vue island inside an otherwise static Astro site.

```
collection + room → layoutRoom → planTour → scheduleTour
                        ↓                        ↓
                   three.js scene     scroll position → phase → camera + overlay
```

`scheduleTour` is the only source of timing. The scroll distance, camera motion, active label and the position used to return to a stop all read from it. The choreography writes `galleryState`; Vue components only read it.

Phones (below 768px) visit each painting full-screen. Wider screens view each display from the corridor and can click a painting to move closer. **View artwork**, or a click on a close-up, opens the viewer; the room holds still behind it, so closing returns to the same view. With reduced motion the camera jumps between stops. Crossing the breakpoint replans the tour and keeps the current subject.

## Authoring content

References are by ID. Array order matters only in a group's `artworks`, a room's `displays`, an artwork's `panels` and `images`, and an authored tour. The viewer also follows the order of `artworks`, as does a collection page: the cover, then the next artwork beside its text, then the rest. The home collage and the Venezuela Impressions page are arranged by hand, by ID.

### Add an artwork

1. Add the image to `public/paintings/<collection-id>/` ([asset requirements](public/paintings/README.md)).
2. Add a record to `artworks` in the collection's file under `src/content/series/`:

   ```ts
   { id: 'waiting', title: 'Waiting', images: [{ file: 'waiting.webp', aspect: 0.494, width: 889 }] }
   ```

`year`, `medium`, `dimensions`, `story` and `account` are optional; leave them out when unknown. `story` is a line or two, shown on the room's wall labels. `account` is the longer telling, in paragraphs, shown only in the viewer. A group can have both. Use `label` instead of `title` when there is no formal title, with enough to identify the artwork on its own, e.g. "Freedom? No. 2". It reads the same in every group and room. The first image is displayed. Later ones are alternate photographs and never hang.

### Frame an artwork

Set `frame` on the artwork. The collection page, the viewer and the room all draw it.

```ts
frame: { finish: 'white', mat: { color: '#f0eadf' } }        // paper
frame: { finish: 'oak', float: true, width: 2, depth: 6 }    // canvas or wood
frame: { finish: '#3d5a52' }                                 // any six-digit hex colour
frame: false                                                 // bare everywhere
```

| Option | Meaning | If omitted |
|---|---|---|
| `finish` | `black`, `white`, `oak`, `walnut` or a hex colour | Required |
| `width` | Width of the frame's face, % | 3 |
| `depth` | Distance it stands off the room's wall, % | 4 |
| `mat` | Border between picture and frame: `color` (hex) and `width` (%) | No mat; its `width` is 4 |
| `float` | A shadow gap around the picture instead of a mat | `false` |

Percentages are of the picture's shorter side. `depth` and wood grain show only in the room.

Without `frame`, a work is bare on the page and in the viewer. In the room, `medium` decides: canvas and wood float in a black frame, sculpture is bare, and everything else has a plain black frame.

The artwork appears on its collection page, in the viewer and on a page of its own. If a group has `rows`, add it to one of them too. The build makes smaller copies of each photograph (`src/pages/paintings/`); pages load those, and the viewer loads the full file on a closer look. For Venezuela Impressions, also place it in `src/pages/gallery/venezuela-impressions.astro`, in viewer order, and optionally in the collage in `src/pages/index.astro`. An artwork hangs in a room only when a room displays it or its group.

### Add a multi-panel piece

Use `panels` instead of `images` when several panels make up one work:

```ts
{
  id: 'example-diptych', title: 'Example',
  panels: [
    { id: 'left', label: 'Left', images: [{ file: 'example-left.webp', aspect: 0.7, width: 1200 }] },
    { id: 'right', label: 'Right', images: [{ file: 'example-right.webp', aspect: 0.7, width: 1200 }] }
  ]
}
```

### Form a group

Add independent artworks shown together to `groups` in the collection. A shared `story` belongs here, and is shown for members without their own when they hang with this group:

```ts
{ id: 'freedom-question', title: 'Freedom?', artworks: ['freedom-question-1', 'freedom-question-2'] }
```

Set `views: true` when the members are photographs of one work, as with The Guacamaya Thinker. They hang separately but count, and open in the viewer, as one.

### Choose a cover

Set the collection's `cover` to an artwork ID. It represents the collection on Works, cropped to fill its panel, and leads its page uncropped. After changing one, revisit its crop in `src/pages/gallery.astro`.

### Arrange a room

Order `displays` in `src/content/rooms.ts`. Spacing and wall sides are automatic. An artwork can hang only once per room.

```ts
displays: [{ group: 'freedom-question' }, { artwork: 'waiting' }, { group: 'happy-birds-sad-city', columns: 2 }]
```

`columns` hangs a group in rows of that many, read left to right from the top. Without it the group hangs in one row, in walking order.

To add a collection or room, register it in `src/content/index.ts`. The room's `id` is its URL, and its page and link from Works follow. A collection without a room has no entry link. A collection needs a `description`, which search engines also show; `statement` and `statementTitle` are optional. A collection page has a section, with its own link, for each group; `rows` arranges a group and says what each row shares, and square works hang as a grid of small pictures. Oman Impressions, like Venezuela Impressions, has a page of its own. `fundraiser: true` adds the wording about children in Venezuela to inquiries.

### Override the tour

By default desktop stops at each display, and phones stop at each artwork or panel. Set `tour.desktop`, `tour.mobile` or both to replace those stops. The introduction always comes first.

```ts
tour: {
  desktop: [
    { group: 'happy-birds-sad-city' },
    { narrative: { title: 'Interlude', body: 'Text for this stop.' } },
    { artwork: 'happy-birds-sad-city-ghost' },
    { artwork: 'example-diptych', panel: 'left' }
  ]
}
```

A subject can be visited more than once, but it must hang in the room.

### Verify

```bash
pnpm check
pnpm test
pnpm build   # also reports bad references, missing files and wrong aspects
```

Then walk the room at desktop and phone widths. [docs/gallery-walkthrough.md](docs/gallery-walkthrough.md) lists what to check.

## Customization

- **Camera choreography** — `src/gallery/tour.ts` for durations and scroll distance; `src/gallery/choreography.ts` for eases, framing and sway.
- **Room dimensions** — `ROOM` const in `src/gallery/layout.ts`.
- **Hanging** — in `src/gallery/layout.ts`: `PICTURE_HEIGHT`, `FRAME_GAP`, and the limits a large display is scaled down to. `SIZE_CONTRAST` sets how far `dimensions` count: 0 hangs every picture at one height, 1 in true proportion. A work without `dimensions` takes the size of the first in its group that has them, else 30 in tall.
- **Frame finishes** — `FINISHES` in `src/content/framing.ts`. Their light and shadow are in `src/gallery/mount.ts` for the room and `src/layouts/Base.astro` for the page.
- **Wall color, lighting, fog** — `src/gallery/scene.ts` and `src/gallery/init.ts`. Test against real images before committing — color tuning should be informed by the actual paintings.
- **Palette** — `tailwind.config.mjs`. Cream + ink families.
- **Typography** — Cormorant Garamond (serif) and Inter (sans), loaded from Google Fonts in `Base.astro`.

## Build & deploy

```bash
pnpm build
```

Set `SITE_URL` to the public address if it is not `https://cila-gallery.pages.dev`; canonical links, sharing previews and the sitemap use it.

Outputs static files to `dist/`. Deploys cleanly to Netlify, Vercel, Cloudflare Pages, or any static host. No server runtime required.

## Roadmap

- [ ] Remaining 7 collections authored
- [ ] Transition between rooms
- [ ] Cycling hero on landing page (currently a static placeholder)
- [ ] 2D archive / works grid view as alternative browse mode
- [x] Inquiry flow on focus view
- [ ] Optional ambient room audio (toggle)
- [ ] Custom postprocessing pass (subtle film grain or color grade)
- [ ] Lighthouse / accessibility / SEO audit before launch

## License

Private — for Carolina Amat's use. Code by JB.

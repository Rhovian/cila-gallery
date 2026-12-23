// Physical layout of a room.
//
// Computes where each display hangs, how its surfaces are sized and spaced along
// the wall, and how long the room must be to hold everything. Both the scene
// (geometry) and the choreography (camera path) read from this, so the camera
// always comes to rest exactly where the art is — there is no separate "magic
// number" list of painting positions that could drift out of sync.

import { surfacesOf } from '../content/catalogue.ts';
import type { Artwork, ArtworkImage, Display, Panel, ResolvedRoom } from '~/types';

export const ROOM = {
  /** Corridor width (x). Paintings hang on the walls at ±width/2. */
  width: 6,
  /** Ceiling height (y). */
  height: 4
} as const;

const SURFACE_HEIGHT = 1.5;      // default vertical size of one painting or panel (m)
const SURFACE_GAP = 0.18;        // gap between surfaces within a display (m)
const MAX_DISPLAY_WIDTH = 4.6;   // a display wider than this is scaled down to fit frame (m)
const DISPLAY_GAP = 4.6;         // clear wall distance between adjacent displays (m)
const LEAD_IN = 6;               // empty hall before the first display (m)
const LEAD_OUT = 3;              // hall behind the last display, to the far wall (m) — the tour ends on the art, not here
const WALL_OFFSET = 0.05;        // painting plane's distance off the wall (m); sits just proud of the frame

/** Vertical centre of every painting (m). Roughly gallery hanging height. */
export const ART_CENTER_Y = 1.92;

/** One framed painting or panel, centred on x / ART_CENTER_Y / z. */
export interface Surface {
  display: DisplayLayout;
  artwork: Artwork;
  panel?: Panel;
  image: ArtworkImage;
  x: number;
  z: number;
  width: number;   // along the wall (z)
  height: number;  // vertical (y)
}

export interface DisplayLayout extends Display {
  /** x coordinate of the wall this display hangs on. */
  wallX: number;
  /** Direction from that wall into the room along x: +1 left wall, -1 right wall. */
  inward: 1 | -1;
  plaqueZ: number;
  surfaces: Surface[];
}

export interface RoomLayout {
  room: ResolvedRoom;
  displays: DisplayLayout[];
  /** Room length along z. The room runs from z = 0 (entrance) to z = -length. */
  length: number;
}

/** Extent along the wall of some neighbouring surfaces. */
export function extentOf(surfaces: Surface[]): { centerZ: number; width: number } {
  const near = Math.max(...surfaces.map((s) => s.z + s.width / 2));
  const far = Math.min(...surfaces.map((s) => s.z - s.width / 2));
  return { centerZ: (near + far) / 2, width: near - far };
}

export function layoutRoom(room: ResolvedRoom): RoomLayout {
  // The most-negative wall z consumed so far (starts at the entrance).
  let frontierZ = 0;

  const displays = room.displays.map((display, index) => {
    const hung = display.artworks.flatMap((artwork) =>
      surfacesOf(artwork).map((surface) => ({ artwork, ...surface }))
    );
    const naturalSpan =
      hung.reduce((sum, { image }) => sum + SURFACE_HEIGHT * image.aspect, 0) + SURFACE_GAP * (hung.length - 1);
    const scale = Math.min(1, MAX_DISPLAY_WIDTH / naturalSpan);
    const height = SURFACE_HEIGHT * scale;

    const inward = index % 2 === 0 ? 1 : -1;
    const wallX = (-inward * ROOM.width) / 2;
    // Lay surfaces along z, the first at the +z (entrance-facing) end.
    let edge = frontierZ - (index === 0 ? LEAD_IN : DISPLAY_GAP);
    const layout: DisplayLayout = { ...display, wallX, inward, plaqueZ: edge + 0.4, surfaces: [] };
    for (const surface of hung) {
      const width = height * surface.image.aspect;
      layout.surfaces.push({
        ...surface, display: layout, x: wallX + inward * WALL_OFFSET, z: edge - width / 2, width, height
      });
      frontierZ = edge - width;
      edge = frontierZ - SURFACE_GAP * scale;
    }
    return layout;
  });

  return { room, displays, length: -frontierZ + LEAD_OUT };
}

// Physical layout of a room.
//
// Computes where each display hangs, how its surfaces are sized and spaced along
// the wall, and how long the room must be to hold everything. Both the scene
// (geometry) and the choreography (camera path) read from this, so the camera
// always comes to rest exactly where the art is — there is no separate "magic
// number" list of painting positions that could drift out of sync.

import { surfacesOf } from '~/content/catalogue';
import { mountingOf, type Mounting } from '~/content/framing';
import type { Artwork, ArtworkImage, Display, Panel, ResolvedRoom } from '~/types';

export const ROOM = {
  /** Corridor width (x). Paintings hang on the walls at ±width/2. */
  width: 6,
  /** Ceiling height (y). */
  height: 4
} as const;

const PICTURE_HEIGHT = 1.3;      // height of a picture 30 in tall, or of unknown size (m)
const SIZE_CONTRAST = 0.3;       // 0 hangs every picture at one height, 1 in true proportion
const FRAME_GAP = 0.3;           // clear wall between frames within a display (m)
const MAX_DISPLAY_WIDTH = 4.6;   // a display larger than this is scaled down to fit (m)
const MAX_DISPLAY_HEIGHT = 2.6;
const DISPLAY_GAP = 4.6;         // clear wall distance between adjacent displays (m)
const LEAD_IN = 6;               // empty hall before the first display (m)
const LEAD_OUT = 3;              // hall behind the last display, to the far wall (m) — the tour ends on the art, not here

/** Every work hangs this far off the wall (m), clear of the light pool and shadow behind it. */
export const STANDOFF = 0.012;

/** Vertical centre of every display (m). Roughly gallery hanging height. */
export const ART_CENTER_Y = 1.92;

/** One painting or panel, centred on x / y / z. */
export interface Surface {
  display: DisplayLayout;
  artwork: Artwork;
  panel?: Panel;
  image: ArtworkImage;
  x: number;
  y: number;
  z: number;
  width: number;   // of the picture alone, along the wall (z)
  height: number;  // vertical (y)
  mount: Mounting; // in metres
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

/** Extent on the wall of some neighbouring surfaces, frames included. */
export function extentOf(surfaces: Surface[]): { centerY: number; centerZ: number; width: number; height: number } {
  const span = (axis: 'y' | 'z', size: 'width' | 'height') => {
    const most = Math.max(...surfaces.map((s) => s[axis] + s[size] / 2 + s.mount.rim));
    const least = Math.min(...surfaces.map((s) => s[axis] - s[size] / 2 - s.mount.rim));
    return [(most + least) / 2, most - least] as const;
  };
  const [centerZ, width] = span('z', 'width');
  const [centerY, height] = span('y', 'height');
  return { centerY, centerZ, width, height };
}

/** Inches tall, if known. Sources differ on whether width or height comes first; the photograph settles it. */
function inchesTall({ dimensions, images }: Artwork): number | undefined {
  if (!dimensions || !images) return undefined; // a panel's share of the whole is unknown
  const sides = dimensions.split('×').slice(0, 2).map(parseFloat);
  const tall = images[0]!.aspect < 1 ? Math.max(...sides) : Math.min(...sides);
  return tall > 0 ? tall : undefined;
}

const sum = (sizes: number[]) => sizes.reduce((total, size) => total + size, 0);
const span = (cells: number[]) => sum(cells) + FRAME_GAP * (cells.length - 1);
/** Middle of a cell, from the start of its row or column. */
const middle = (cells: number[], n: number) => sum(cells.slice(0, n)) + FRAME_GAP * n + cells[n]! / 2;

export function layoutRoom(room: ResolvedRoom): RoomLayout {
  // The most-negative wall z consumed so far (starts at the entrance).
  let frontierZ = 0;

  const displays = room.displays.map((display, index) => {
    const inward = index % 2 === 0 ? 1 : -1;
    const wallX = (-inward * ROOM.width) / 2;
    const { artworks, columns } = display;

    const known = artworks.map(inchesTall).find(Boolean) ?? 30;
    const hung = artworks.flatMap((artwork) => surfacesOf(artwork).map((surface) => {
      const height = PICTURE_HEIGHT * ((inchesTall(artwork) ?? known) / 30) ** SIZE_CONTRAST;
      return { artwork, ...surface, height, width: height * surface.image.aspect };
    }));

    // Lay surfaces along z, the first at the +z (entrance-facing) end. Rows start at the
    // top and read left to right, which on the right-hand wall runs towards the entrance.
    const across = Math.min(columns ?? hung.length, hung.length);
    const cellOf = (i: number) => {
      const column = i % across;
      return { width: columns && inward < 0 ? across - 1 - column : column, height: Math.floor(i / across) };
    };
    /** Each column or row is as large as its largest frame. */
    const cells = (count: number, size: 'width' | 'height') => Array.from({ length: count }, (_, n) =>
      Math.max(...hung.map((s, i) =>
        (cellOf(i)[size] === n ? s[size] + mountingOf(s.artwork, Math.min(s.width, s.height)).rim * 2 : 0))));
    const natural = { width: cells(across, 'width'), height: cells(Math.ceil(hung.length / across), 'height') };
    const fit = (most: number, sizes: number[]) => (most - FRAME_GAP * (sizes.length - 1)) / sum(sizes);
    const scale = Math.min(1, fit(MAX_DISPLAY_WIDTH, natural.width), fit(MAX_DISPLAY_HEIGHT, natural.height));
    const widths = natural.width.map((size) => size * scale);
    const heights = natural.height.map((size) => size * scale);

    const edge = frontierZ - (index === 0 ? LEAD_IN : DISPLAY_GAP);
    const layout: DisplayLayout = { ...display, wallX, inward, plaqueZ: edge + 0.4, surfaces: [] };
    layout.surfaces = hung.map((surface, i) => {
      const width = surface.width * scale;
      const height = surface.height * scale;
      const mount = mountingOf(surface.artwork, Math.min(width, height));
      return {
        ...surface, display: layout, width, height, mount,
        x: wallX + inward * (STANDOFF + mount.rise),
        y: ART_CENTER_Y + span(heights) / 2 - middle(heights, cellOf(i).height),
        z: edge - middle(widths, cellOf(i).width)
      };
    });
    frontierZ = edge - span(widths);
    return layout;
  });

  return { room, displays, length: -frontierZ + LEAD_OUT };
}

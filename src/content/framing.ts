// How each work is mounted: its frame, mat or gap, and depth. The page draws it
// with CSS (Base.astro) and the room in 3D (~/gallery/mount), from the same numbers.

import type { Artwork, ArtworkImage } from '~/types';

export const FINISHES = { black: '#1a160f', white: '#ffffff', oak: '#b88f60', walnut: '#62422c' };

/** Lengths are in the unit of `size`, the picture's shorter side. */
export interface Mounting {
  /** Absent when unframed. */
  finish?: string;
  wood: boolean;
  face: number;
  /** Width and colour of the mat, or of the shadow gap around a floating picture. */
  gap: number;
  gapColor: string;
  /** Everything outside the picture. */
  rim: number;
  depth: number;
  /** The picture's distance off the wall. */
  rise: number;
  /** Whether the picture's own edges show: it floats, or has no frame. */
  edges: boolean;
}

export function mountingOf({ frame, medium = '' }: Artwork, size = 1): Mounting {
  const stretched = /canvas|wood/i.test(medium);
  const shown = frame ?? (!/sculpture/i.test(medium) && { finish: 'black' as const, float: stretched });
  if (!shown) {
    const depth = (stretched ? 0.035 : 0.015) * size;
    return { wood: false, face: 0, gap: 0, gapColor: '', rim: 0, depth, rise: depth, edges: true };
  }
  const { finish, width = 3, depth = 4, mat, float = false } = shown;
  const part = (percent: number) => (percent / 100) * size;
  const face = part(width);
  const gap = part(mat ? mat.width ?? 4 : float ? 1.2 : 0);
  return {
    finish: finish in FINISHES ? FINISHES[finish as keyof typeof FINISHES] : finish,
    wood: finish === 'oak' || finish === 'walnut',
    face, gap, gapColor: mat?.color ?? '#0f0c08', rim: face + gap,
    depth: part(depth), rise: part(depth) * (float ? 0.8 : 0.5), edges: float
  };
}

/** Custom properties for a `.mount` holding this picture; lengths are fractions of its width. */
export function frameStyle(artwork: Artwork, { aspect }: ArtworkImage): string {
  if (!artwork.frame) return '';
  const { finish, face, gap, gapColor, rim } = mountingOf(artwork, Math.min(1, 1 / aspect));
  return `--finish:${finish};--face:${face};--gap:${gap};--gap-color:${gapColor};--rim:${rim}`;
}

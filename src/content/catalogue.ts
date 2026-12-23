// Validates authored content and looks up its references. Every failure names
// the collection or room at fault, and stops `astro dev` and `astro build`.

import type { Artwork, ArtworkImage, Collection, Panel, ResolvedRoom, Room } from '~/types';
import { FINISHES } from './framing';

function fail(where: string, problem: string): never {
  throw new Error(`[content] ${where}: ${problem}`);
}

function requireUnique(where: string, ids: string[]): void {
  const repeated = ids.find((id, i) => !id || ids.indexOf(id) !== i);
  if (repeated !== undefined) fail(where, `duplicate or empty ID "${repeated}"`);
}

function find<T extends { id: string }>(items: T[], id: string, where: string, kind: string): T {
  return items.find((item) => item.id === id) ?? fail(where, `no ${kind} "${id}"`);
}

/** What hangs on the wall for an artwork: one surface per panel, or just one. */
export function surfacesOf(artwork: Artwork): { panel?: Panel; image: ArtworkImage }[] {
  return artwork.panels
    ? artwork.panels.map((panel) => ({ panel, image: panel.images[0]! }))
    : [{ image: artwork.images[0]! }];
}

export function imageUrl(collection: Collection, image: ArtworkImage): string {
  return `/paintings/${collection.id}/${image.file}`;
}

/** Widths of the WebP copies that src/pages/paintings makes, never above the file's own. */
export const copiesOf = ({ width }: ArtworkImage): number[] =>
  [...new Set([400, 800, 1200, 1600].map((w) => Math.min(w, width)))];

export function copyUrl(collection: Collection, { file }: ArtworkImage, size: number | 'share'): string {
  return `/paintings/${collection.id}/${size}/${file.replace(/\.\w+$/, size === 'share' ? '.jpg' : '.webp')}`;
}

/** Attributes for an `<img>` that loads the copy it needs. `src` is the full photograph. */
export function picture(collection: Collection, image: ArtworkImage, sizes: string) {
  return { srcset: copiesOf(image).map((w) => `${copyUrl(collection, image, w)} ${w}w`).join(', '), sizes, src: imageUrl(collection, image) };
}

/** The JPEG shown where a page is shared; not every app reads WebP. */
export function shareOf(collection: Collection, image: ArtworkImage, alt: string) {
  const width = Math.min(1200, image.width);
  return { url: copyUrl(collection, image, 'share'), alt, width, height: Math.round(width / image.aspect) };
}

/** Display name of an artwork, or one of its panels. The same wherever it hangs. */
export function nameOf({ title, label }: Artwork, panel?: Panel): string {
  return [title ?? label, panel?.label].filter(Boolean).join(' — ');
}

/** A name without its group's, for use beneath the group's title: "No. 2". */
export function shortName(name: string, group?: { title: string }): string {
  return name.replace(group?.title ?? '', '').replace(/^[\s:—]+/, '') || name;
}

/** A work as visitors count them. */
export interface Work {
  /** Its fragment in the collection's URL. */
  id: string;
  title: string;
  /** Tells it from any other work of the same title, where its picture is not beside it. */
  fullTitle: string;
  artwork: Artwork;
  story?: string;
  account?: string;
  views: { artwork: Artwork; image: ArtworkImage }[];
}

/** One entry per artwork, and one for each group of `views`. */
export function worksOf({ artworks, groups }: Collection): Work[] {
  const works = artworks.map((artwork): Work => {
    const group = groups.find((g) => g.artworks.includes(artwork.id));
    const members = group?.views ? artworks.filter((a) => group.artworks.includes(a.id)) : [artwork];
    const title = group?.views ? group.title : nameOf(artwork);
    const shared = artworks.some((a) => a !== artwork && nameOf(a) === title);
    return {
      id: group?.views ? group.id : artwork.id,
      title,
      fullTitle: shared ? `${title} (${artwork.dimensions})` : title,
      artwork,
      story: artwork.story ?? group?.story,
      account: artwork.account ?? group?.account,
      views: members.flatMap((a) => surfacesOf(a).map(({ image }) => ({ artwork: a, image })))
    };
  });
  return works.filter((work, i) => works.findIndex((w) => w.id === work.id) === i);
}

/** A work's own page, which carries its preview when shared. */
export const workUrl = (collection: Collection, id: string): string => `/gallery/${collection.id}/${id}/`;

export function coverOf(collection: Collection): { image: ArtworkImage; alt: string } {
  const artwork = collection.artworks.find((a) => a.id === collection.cover)!;
  return { image: surfacesOf(artwork)[0]!.image, alt: nameOf(artwork) };
}

function validateCollection({ id, artworks, groups, cover }: Collection): void {
  const where = `collection "${id}"`;
  requireUnique(where, [...artworks, ...groups].map((item) => item.id));

  for (const artwork of artworks) {
    const at = `${where}, artwork "${artwork.id}"`;
    if (!artwork.title && !artwork.label) fail(at, 'needs a title or a label');
    if (artwork.frame) {
      const { finish, width = 1, depth = 1, mat, float } = artwork.frame;
      const hex = /^#[0-9a-f]{6}$/i;
      if (!Object.hasOwn(FINISHES, finish) && !hex.test(finish)) {
        fail(at, `frame finish must be ${Object.keys(FINISHES).join(', ')} or a six-digit hex colour`);
      }
      if (mat && (float || !hex.test(mat.color))) fail(at, 'frame mat needs a six-digit hex colour, and cannot float');
      if (![width, depth, mat?.width ?? 1].every((n) => n > 0 && n <= 25)) fail(at, 'frame widths and depth are percentages, up to 25');
    }
    if (artwork.panels) requireUnique(`${at} panels`, artwork.panels.map((p) => p.id));
    const photographs = artwork.panels ? artwork.panels.map((p) => p.images) : [artwork.images];
    if (!photographs.length || photographs.some((images) => !images?.[0]?.file)) {
      fail(at, 'has no displayable image');
    }
    for (const { file, aspect } of photographs.flat()) {
      if (!(aspect > 0 && Number.isFinite(aspect))) fail(at, `"${file}" needs its aspect (width / height)`);
    }
  }

  for (const group of groups) {
    const at = `${where}, group "${group.id}"`;
    if (!group.artworks.length) fail(at, 'is empty');
    requireUnique(at, group.artworks);
    group.artworks.forEach((ref) => find(artworks, ref, at, 'artwork'));
  }
  find(artworks, cover, `${where} cover`, 'artwork');
}

function resolveRoom(room: Room, collections: Collection[]): ResolvedRoom {
  const where = `room "${room.id}"`;
  const collection = find(collections, room.collection, where, 'collection');
  if (!room.displays.length) fail(where, 'has no displays');
  const displays = room.displays.map((ref) => {
    if ('artwork' in ref) return { artworks: [find(collection.artworks, ref.artwork, where, 'artwork')] };
    const { columns } = ref;
    if (columns !== undefined && !(Number.isInteger(columns) && columns > 0)) fail(where, 'columns must be a whole number above 0');
    const group = find(collection.groups, ref.group, where, 'group');
    return { group, columns, artworks: group.artworks.map((id) => find(collection.artworks, id, where, 'artwork')) };
  });
  // A painting can only hang in one place, so each surface has one position.
  requireUnique(`${where} displays`, displays.flatMap((d) => d.artworks.map((a) => a.id)));
  return { ...room, collection, displays };
}

export function resolveCatalogue(collections: Collection[], rooms: Room[]): ResolvedRoom[] {
  requireUnique('collections', collections.map((c) => c.id));
  requireUnique('rooms', rooms.map((r) => r.id));
  collections.forEach(validateCollection);
  return rooms.map((room) => resolveRoom(room, collections));
}

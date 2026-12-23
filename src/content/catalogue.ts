// Validates authored content and looks up its references. Every failure names
// the collection or room at fault, and stops `astro dev` and `astro build`.

import type { Artwork, ArtworkImage, Collection, Group, Panel, ResolvedRoom, Room } from '~/types';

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

export function groupOf(collection: Collection, artwork: Artwork): Group | undefined {
  return collection.groups.find((g) => g.artworks.includes(artwork.id));
}

/** Display name. An untitled group member borrows its group's: "Freedom? — No. 2". */
export function nameOf(collection: Collection, artwork: Artwork): string {
  const title = artwork.title ?? groupOf(collection, artwork)?.title;
  return [title, artwork.label].filter(Boolean).join(' — ');
}

export function coverOf(collection: Collection): { src: string; alt: string } {
  const artwork = collection.artworks.find((a) => a.id === collection.cover)!;
  return { src: imageUrl(collection, surfacesOf(artwork)[0]!.image), alt: nameOf(collection, artwork) };
}

function validateCollection({ id, artworks, groups, cover }: Collection): void {
  const where = `collection "${id}"`;
  requireUnique(where, [...artworks, ...groups].map((item) => item.id));

  for (const artwork of artworks) {
    const at = `${where}, artwork "${artwork.id}"`;
    if (!artwork.title && !artwork.label) fail(at, 'needs a title or a label');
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
    const group = find(collection.groups, ref.group, where, 'group');
    return { group, artworks: group.artworks.map((id) => find(collection.artworks, id, where, 'artwork')) };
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

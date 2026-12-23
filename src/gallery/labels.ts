// The words for a subject, shared by the wall plaque and the screen overlay.

import { groupOf, nameOf } from '../content/catalogue.ts';
import type { Artwork, Collection, Group, Narrative, Panel, ResolvedRoom } from '~/types';

export interface Label extends Narrative {
  credit?: string;
}

const join = (parts: (string | undefined)[]) => parts.filter(Boolean).join(' · ');

export function groupLabel(group: Group): Label {
  const count = group.artworks.length;
  return { title: group.title, credit: `${count} work${count === 1 ? '' : 's'}`, body: group.story };
}

export function artworkLabel(collection: Collection, artwork: Artwork, panel?: Panel): Label {
  const { year, medium, dimensions, panels, story } = artwork;
  const count = panels && `1 work, ${panels.length} panel${panels.length === 1 ? '' : 's'}`;
  return {
    eyebrow: year,
    title: [nameOf(collection, artwork), panel?.label].filter(Boolean).join(' — '),
    credit: join([medium, dimensions, count]),
    body: story ?? groupOf(collection, artwork)?.story
  };
}

export function introLabel({ number, collection }: ResolvedRoom): Label {
  return { eyebrow: `Room ${number}`, title: collection.title, body: collection.description };
}

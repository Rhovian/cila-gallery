// The words for a subject, shared by the wall plaque and the screen overlay.

import { nameOf } from '~/content/catalogue';
import type { Artwork, Group, Narrative, Panel, ResolvedRoom } from '~/types';

export interface Label extends Narrative {
  credit?: string;
}

const join = (parts: (string | undefined)[]) => parts.filter(Boolean).join(' · ');

export function groupLabel(group: Group): Label {
  const count = group.artworks.length;
  return { title: group.title, credit: group.views ? `1 work, ${count} views` : `${count} work${count === 1 ? '' : 's'}`, body: group.story };
}

/** `group` is the one the artwork hangs with, if any; its story stands in for a missing one. */
export function artworkLabel(artwork: Artwork, group?: Group, panel?: Panel): Label {
  const { year, medium, dimensions, panels, story } = artwork;
  const count = panels && `1 work, ${panels.length} panel${panels.length === 1 ? '' : 's'}`;
  return {
    eyebrow: year,
    title: nameOf(artwork, panel),
    credit: join([medium, dimensions, count]),
    body: story ?? group?.story
  };
}

export function introLabel({ number, collection }: ResolvedRoom): Label {
  return { eyebrow: `Room ${number}`, title: collection.title, body: collection.description };
}

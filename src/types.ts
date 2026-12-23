// Domain types for the gallery.
//
// Collection: what exists (artworks) and how it is curated into groups.
// Room: what hangs on the walls, in walking order, and optionally its own tour.
// None of these depend on the order of the others; references are by ID.

/** A photograph. The URL is `/paintings/<collection.id>/<file>`; see `imageUrl`. */
export interface ArtworkImage {
  file: string;
  /** Width / height of the file. `pnpm build` checks it against the real image. */
  aspect: number;
}

/** The first photograph is displayed. Any others are alternates and never hang. */
type Photographs = ArtworkImage[];

/** One physical part of a diptych, triptych, etc. */
export interface Panel {
  /** Unique within its artwork. */
  id: string;
  label: string;
  images: Photographs;
}

/** One work by the artist, whether a single painting or several panels. */
export type Artwork = {
  /** Stable kebab-case ID, unique within the collection. Independent of filenames. */
  id: string;
  /** Formal title, when known. An artwork without one needs a `label`. */
  title?: string;
  /** Identifies an artwork that has no formal title, e.g. "Freedom? No. 2". */
  label?: string;
  year?: string;
  medium?: string;
  dimensions?: string;
  story?: string;
} & (
  | { images: Photographs; panels?: undefined }
  | { panels: Panel[]; images?: undefined }
);

/** Independent artworks shown together. */
export interface Group {
  /** Unique within the collection, and distinct from its artwork IDs. */
  id: string;
  title: string;
  /** Narrative shared by the whole group. */
  story?: string;
  /** The members are photographs of one work. They hang separately but count, and open, as one. */
  views?: true;
  /** Artwork IDs, in hanging order. */
  artworks: string[];
}

export interface Collection {
  id: string;
  title: string;
  description?: string;
  /** Full artist statement, longer than `description`. */
  statement?: string;
  /** Related pages on the artist's own site. */
  links?: { label: string; href: string }[];
  /** ID of the artwork whose photograph represents the collection. */
  cover: string;
  artworks: Artwork[];
  groups: Group[];
}

export interface Narrative {
  eyebrow?: string;
  title?: string;
  body?: string;
}

export type DisplayRef = { artwork: string } | { group: string };

export type TourStop =
  | { group: string }
  | { artwork: string; panel?: string }
  | { narrative: Narrative };

export type TourMode = 'desktop' | 'mobile';

export interface Room {
  /** Also the public URL: `/gallery/<id>/room`. */
  id: string;
  /** Roman or arabic numeral, recorded only here. */
  number: string;
  /** Collection ID. */
  collection: string;
  /** What hangs in the room, in walking order. */
  displays: DisplayRef[];
  /** Replaces the default stops that follow the introduction, per viewing mode. */
  tour?: Partial<Record<TourMode, TourStop[]>>;
}

/** A `DisplayRef` with its references looked up. */
export interface Display {
  group?: Group;
  artworks: Artwork[];
}

/** A `Room` with its references looked up. */
export interface ResolvedRoom extends Omit<Room, 'collection' | 'displays'> {
  collection: Collection;
  displays: Display[];
}

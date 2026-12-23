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
  /** Width of the file in pixels, also checked. */
  width: number;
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

type Hex = `#${string}`;

/** Lengths are percentages of the picture's shorter side. */
export interface Frame {
  /** A named finish, or a six-digit hex colour. */
  finish: 'black' | 'white' | 'oak' | 'walnut' | Hex;
  /** Width of the face; 3 if omitted. */
  width?: number;
  /** How far it stands off the wall of a room; 4 if omitted. */
  depth?: number;
  /** A border between the picture and the frame, usually for paper. `width` is 4 if omitted. */
  mat?: { color: Hex; width?: number };
  /** Leave a shadow gap around the picture instead, usually for canvas or wood. */
  float?: boolean;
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
  /** Omitted: bare on the page, black in a room (sculpture stays bare). `false`: bare everywhere. */
  frame?: Frame | false;
  /** A line or two, for the wall and the page. */
  story?: string;
  /** The longer telling, in paragraphs. Only the viewer shows it. */
  account?: string;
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
  account?: string;
  /** The members are photographs of one work. They hang separately but count, and open, as one. */
  views?: true;
  /** Artwork IDs, in hanging order. */
  artworks: string[];
  /** How the collection page arranges them, with what each row shares. One flowing set if omitted. */
  rows?: { note?: string; artworks: string[] }[];
}

export interface Collection {
  id: string;
  title: string;
  /** Also describes the collection to search engines. */
  description: string;
  /** Sold to raise funds for children in Venezuela; changes the wording of inquiries. */
  fundraiser?: true;
  /** The artist's statement, or one drawn from it; longer than `description`. */
  statement?: string;
  statementTitle?: string;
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

/** `columns` hangs a group in rows of that many, rather than one row. */
export type DisplayRef = { artwork: string } | { group: string; columns?: number };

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
  columns?: number;
  artworks: Artwork[];
}

/** A `Room` with its references looked up. */
export interface ResolvedRoom extends Omit<Room, 'collection' | 'displays'> {
  collection: Collection;
  displays: Display[];
}

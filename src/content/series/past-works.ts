import type { Artwork, Collection } from '~/types';

// Images and captions from the artist's earlier site; the arrangement is ours. Two works
// there have no caption, so their labels only describe them.
// TODO(CILA): their titles, media and sizes, and whether both Memories 6 are so titled.

const photograph = (file: string, width: number, height: number) => [{ file, aspect: width / height, width }];
const memory = (id: string, title: string, medium: string, dimensions: string, width: number, height: number, type = 'webp'): Artwork =>
  ({ id, title, medium: `Acrylic on ${medium}`, dimensions: `${dimensions} in`, images: photograph(`${id}.${type}`, width, height) });

const artworks: Artwork[] = [
  memory('ronda', 'Ronda', 'wood', '24 × 40', 1500, 987, 'jpg'),
  memory('espiritu-viajero', 'Espíritu Viajero', 'canvas', '42 × 75', 1009, 1800, 'jpg'),
  memory('the-cabin', 'The Cabin', 'canvas', '24 × 36', 632, 427, 'jpg'),
  memory('memories-5', 'Memories 5', 'canvas', '18 × 36', 632, 311),
  memory('memories-1', 'Memories 1', 'canvas', '18 × 24', 480, 358),
  memory('the-beach', 'The Beach', 'canvas', '18 × 36', 616, 300, 'jpg'),
  memory('memories-2', 'Memories 2', 'wood', '24 × 24', 500, 501),
  memory('memories-4', 'Memories 4', 'wood', '36 × 36', 500, 497),
  memory('memories-6', 'Memories 6', 'wood', '18 × 24', 432, 327),
  memory('memories-12', 'Memories 12', 'canvas', '24 × 24', 500, 497, 'jpg'),
  // The 12-inch series
  { id: 'uncaptioned-shoreline', label: 'Uncaptioned work: a boat and a distant shoreline', images: photograph('uncaptioned-shoreline.webp', 1200, 1196) },
  memory('memories-8', 'Memories 8', 'wood', '12 × 12', 300, 297),
  memory('memories-6-12-inch', 'Memories 6', 'wood', '12 × 12', 300, 297),
  { id: 'uncaptioned-houses', label: 'Uncaptioned work: a boat below houses', images: photograph('uncaptioned-houses.webp', 1200, 1201) },
  memory('memories-10', 'Memories 10', 'wood', '12 × 12', 300, 294),
  memory('memories-11', 'Memories 11', 'wood', '12 × 12', 300, 297),
  memory('memories-7', 'Memories 7', 'wood', '12 × 12', 300, 300)
];

export const pastWorks: Collection = {
  id: 'past-works',
  title: 'Past Works',
  description: 'Seventeen paintings by Carolina Amat, from Sailing in my Memories and its 12-inch companion series.',
  cover: 'ronda',
  artworks,
  groups: [
    {
      id: 'sailing-in-my-memories',
      title: 'Sailing in my Memories',
      story: 'Memory is fluid in Carolina’s first series: some recollections stay vivid while others grow faint.',
      artworks: artworks.slice(0, 10).map((a) => a.id),
      rows: [
        { artworks: ['ronda', 'espiritu-viajero'] },
        { note: 'Circles drawn over open country', artworks: ['the-cabin', 'memories-5'] },
        { note: 'Blue beside a house, along a shore, above a stair', artworks: ['memories-1', 'the-beach', 'memories-2'] },
        { note: 'Spheres and scattered paint', artworks: ['memories-4', 'memories-6', 'memories-12'] }
      ]
    },
    {
      id: 'sailing-in-my-memories-12-inch',
      title: 'Sailing in my Memories, 12-inch series',
      artworks: artworks.slice(10).map((a) => a.id),
      rows: [
        { note: 'Boats, and houses by the water', artworks: ['uncaptioned-shoreline', 'memories-8', 'memories-6-12-inch', 'uncaptioned-houses'] },
        { note: 'A cabin, a wall, an open frame', artworks: ['memories-10', 'memories-11', 'memories-7'] }
      ]
    }
  ]
};

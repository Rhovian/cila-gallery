import type { Collection } from '~/types';

// A selection. Images and captions from the first series linked below.

export const pastWorks: Collection = {
  id: 'past-works',
  title: 'Past Works',
  cover: 'ronda',
  links: [
    { label: 'Sailing in my Memories Series', href: 'https://www.cilamat.gallery/sailing-in-my-memories-series' },
    { label: 'Sailing in my Memories Series 12”', href: 'https://www.cilamat.gallery/colors' }
  ],
  artworks: [
    { id: 'ronda', title: 'Ronda', medium: 'Acrylic on wood', dimensions: '24 × 40 in', images: [{ file: 'ronda.jpg', aspect: 1.52 }] },
    { id: 'espiritu-viajero', title: 'Espíritu Viajero', medium: 'Acrylic on canvas', dimensions: '42 × 75 in', images: [{ file: 'espiritu-viajero.jpg', aspect: 0.561 }] },
    { id: 'memories-12', title: 'Memories 12', medium: 'Acrylic on canvas', dimensions: '24 × 24 in', images: [{ file: 'memories-12.jpg', aspect: 1.006 }] },
    { id: 'the-cabin', title: 'The Cabin', medium: 'Acrylic on canvas', dimensions: '24 × 36 in', images: [{ file: 'the-cabin.jpg', aspect: 1.48 }] },
    { id: 'the-beach', title: 'The Beach', medium: 'Acrylic on canvas', dimensions: '18 × 36 in', images: [{ file: 'the-beach.jpg', aspect: 2.053 }] }
  ],
  groups: []
};

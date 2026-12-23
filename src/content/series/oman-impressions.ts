import type { Collection } from '~/types';

// Images and captions from https://www.cilamat.gallery/last-work, where the
// artist's statement stays.

export const omanImpressions: Collection = {
  id: 'oman-impressions',
  title: 'Oman Impressions',
  description: 'Two paintings of Arabian horses, drawn from Carolina Amat’s time living in Oman.',
  cover: 'impression-no-1',
  links: [{ label: 'Read the artist’s statement', href: 'https://www.cilamat.gallery/last-work' }],
  artworks: [
    {
      id: 'impression-no-1',
      title: 'Impression No 1',
      year: '2023',
      medium: 'Acrylic on canvas',
      dimensions: '76 × 62 1/2 × 1 1/2 in',
      images: [{ file: 'impression-no-1.jpg', aspect: 1.229 }]
    },
    {
      id: 'impression-no-2',
      title: 'Impression No 2',
      year: '2024',
      medium: 'Acrylic on canvas',
      dimensions: '59 × 39 1/2 × 1 1/2 in',
      images: [{ file: 'impression-no-2.jpg', aspect: 0.672 }]
    }
  ],
  groups: []
};

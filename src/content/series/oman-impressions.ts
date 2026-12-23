import type { Collection } from '~/types';

// Images, captions and the substance of the statement are from the artist's earlier site.

export const omanImpressions: Collection = {
  id: 'oman-impressions',
  title: 'Oman Impressions',
  description: 'Two paintings of Arabian horses, drawn from Carolina Amat’s time living in Oman.',
  cover: 'impression-no-1',
  statementTitle: 'A Celebration of Heritage and Natural Beauty in Oman',
  statement: `Carolina lived in Oman, where she watched Arabian horses on the beaches and visited the great Wahiba Sands. These paintings grew out of that time. They show Omani riders, and honor the country’s heritage and natural beauty.

For centuries, she notes, the horses have been part of Omani history and culture, prized for their grace and power, their loyalty and their quick minds. The series looks at the bond between horse and rider, in landscapes that seem to stand outside time.

Warm earth tones carry the heat of the sun and the gold of beach and desert. Blue cuts across the browns, part wave and part dune, and sets sea and desert in motion. The riders seem to grow out of their horses, drawing energy from those who ride beside them. The paintings ask for admiration and respect, for a life in which tradition and nature exist side by side.`,
  artworks: [
    {
      id: 'impression-no-1',
      title: 'Impression No 1',
      year: '2023',
      medium: 'Acrylic on canvas',
      dimensions: '76 × 62 1/2 × 1 1/2 in',
      images: [{ file: 'impression-no-1.jpg', aspect: 1.229, width: 2500 }]
    },
    {
      id: 'impression-no-2',
      title: 'Impression No 2',
      year: '2024',
      medium: 'Acrylic on canvas',
      dimensions: '59 × 39 1/2 × 1 1/2 in',
      images: [{ file: 'impression-no-2.jpg', aspect: 0.672, width: 1210 }]
    }
  ],
  groups: []
};

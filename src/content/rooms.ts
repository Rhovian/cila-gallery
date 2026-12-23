import type { Room } from '~/types';

export const roomOne: Room = {
  id: 'venezuela-impressions',
  number: 'I',
  collection: 'venezuela-impressions',
  // Provisional order. TODO(CILA): confirm the intended walk (ideally roughly chronological).
  displays: [
    { group: 'flying-over-the-helicoide' },
    { artwork: 'flying-over-the-jails' },
    { artwork: 'spirit-of-liberty' },
    { group: 'happy-birds-sad-city', columns: 2 },
    { artwork: 'sad-birds-sad-city' },
    { group: 'the-guacamaya-thinker' },
    { artwork: 'lines-of-hope' },
    { artwork: 'contemplating' },
    { artwork: 'waiting' },
    { artwork: 'freedom-night' },
    { group: 'freedom-question' }
  ]
};

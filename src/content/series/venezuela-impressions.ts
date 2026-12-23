import type { Collection } from '~/types';

// Image files live in /public/paintings/venezuela-impressions/. Array order here
// has no effect on the room; see ../rooms.ts.
//
// TODO(CILA): year / medium / dimensions are not yet supplied for any artwork, and
// stories are missing where omitted. Group members carry identifying labels, not
// formal titles.

export const venezuelaImpressions: Collection = {
  id: 'venezuela-impressions',
  title: 'Venezuela Impressions',
  description:
    'Paintings drawn from memory, news, and longing. The city of Caracas as it was, as it is, as it cannot be again.',
  cover: 'flying-over-the-helicoide-1',
  // Artist statement, as supplied by CILA (whitespace tidied, dashes normalised;
  // otherwise verbatim). Note: she refers to the body of work as "Colorless
  // Liberation" — reconcile with the collection title "Venezuela Impressions".
  // TODO(CILA): a few small copy points flagged separately if you want to polish.
  statement: `For many years, the humanitarian crisis in Venezuela has affected me and motivated the creation of a series addressing this tragedy, despite the difficulty of representing such painful subject matter. Over an extended period, countless innocent people have been subjected to severe mistreatment through policies and actions mandated by the illegitimate government. Those who opposed to the regime — including students, political rivals, and journalists — have been imprisoned without justification, often under inhumane conditions.

My heart has always remained with the people of Venezuela who continue to suffer. For this reason, I began working on a series titled "Colorless Liberation". While the sociopolitical subject matter of this body of works carries dark and oppressive weight, I introduced a symbol deeply significant to Venezuela: the vibrant parrot known as the Guacamaya. This symbol represents the belief that, even in midst of darkness, glimmers of hope and resilience can still emerge for many Venezuelans.`,
  artworks: [
    { id: 'flying-over-the-helicoide-1', label: 'Flying over the Helicoide — No. 1', images: [{ file: 'flying-over-the-helicoide.webp', aspect: 1.294 }] },
    { id: 'flying-over-the-helicoide-2', label: 'Flying over the Helicoide — No. 2', images: [{ file: 'flying-over-the-helicoide-2.webp', aspect: 1.309 }] },
    {
      id: 'flying-over-the-jails',
      title: 'Flying over the Jails',
      images: [{ file: 'flying-over-the-jails.webp', aspect: 1.374 }]
    },
    {
      id: 'spirit-of-liberty',
      title: 'Spirit of Liberty',
      // TODO(CILA): confirm title (file is "spirit-of-liberity")
      story: 'The macaw, our national bird, in flight against a sky that is also a sea.',
      images: [{ file: 'spirit-of-liberity.webp', aspect: 0.562 }]
    },
    { id: 'happy-birds-sad-city-1', label: 'Happy Birds, Sad City — No. 1', images: [{ file: 'happy-birds-sad-city.webp', aspect: 1.202 }] },
    { id: 'happy-birds-sad-city-2', label: 'Happy Birds, Sad City — No. 2', images: [{ file: 'happy-birds-sad-city-2.webp', aspect: 1.213 }] },
    { id: 'happy-birds-sad-city-3', label: 'Happy Birds, Sad City — No. 3', images: [{ file: 'happy-birds-sad-city-3.webp', aspect: 1.105 }] },
    { id: 'happy-birds-sad-city-ghost', label: 'Happy Birds, Sad City — Ghost', images: [{ file: 'happy-birds-sad-city-ghost.webp', aspect: 1.170 }] },
    {
      id: 'sad-birds-sad-city',
      title: 'Sad Birds, Sad City',
      images: [{ file: 'sad-birds-sad-city.webp', aspect: 1.164 }]
    },
    { id: 'the-guacamaya-thinker-1', label: 'The Guacamaya Thinker — No. 1', images: [{ file: 'the-guacamaya-thinker.webp', aspect: 0.683 }] },
    { id: 'the-guacamaya-thinker-2', label: 'The Guacamaya Thinker — No. 2', images: [{ file: 'the-guacamaya-thinker-2.webp', aspect: 0.534 }] },
    {
      id: 'lines-of-hope',
      title: 'Lines of Hope',
      story: 'Sometimes a line is a bird, sometimes a horizon, sometimes a hand reaching.',
      images: [{ file: 'lines-of-hope.webp', aspect: 1.154 }]
    },
    {
      id: 'contemplating',
      title: 'Contemplating',
      images: [{ file: 'contemplating.webp', aspect: 0.491 }]
    },
    {
      id: 'waiting',
      title: 'Waiting',
      images: [{ file: 'waiting.webp', aspect: 0.494 }]
    },
    {
      id: 'freedom-night',
      title: 'Freedom Night',
      images: [{ file: 'freedom-night.webp', aspect: 1.004 }]
    },
    { id: 'freedom-question-1', label: 'Freedom? — No. 1', images: [{ file: 'freedom-question.webp', aspect: 0.748 }] },
    { id: 'freedom-question-2', label: 'Freedom? — No. 2', images: [{ file: 'freedom-question-2.webp', aspect: 0.734 }] }
  ],
  groups: [
    {
      id: 'flying-over-the-helicoide',
      title: 'Flying over the Helicoide',
      story:
        'The Helicoide stands as both monument and wound — a brutalist spiral begun as a shopping mall, now a notorious prison. From above, the birds still circle.',
      artworks: ['flying-over-the-helicoide-1', 'flying-over-the-helicoide-2']
    },
    {
      id: 'happy-birds-sad-city',
      title: 'Happy Birds, Sad City',
      story:
        'The birds carry on as they always have. The city below has changed.',
      artworks: ['happy-birds-sad-city-1', 'happy-birds-sad-city-2', 'happy-birds-sad-city-3', 'happy-birds-sad-city-ghost']
    },
    {
      id: 'the-guacamaya-thinker',
      title: 'The Guacamaya Thinker',
      artworks: ['the-guacamaya-thinker-1', 'the-guacamaya-thinker-2']
    },
    {
      id: 'freedom-question',
      title: 'Freedom?',
      story:
        'A question, not a statement. The cage is open. The bird does not yet know.',
      artworks: ['freedom-question-1', 'freedom-question-2']
    }
  ]
};

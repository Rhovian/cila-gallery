import type { Collection, Frame } from '~/types';

// Image files live in /public/paintings/venezuela-impressions/. Array order here is
// the order of the artwork viewer. It has no effect on the room; see ../rooms.ts.
//
// Years, media and dimensions are the artist's own. Each `account` retells what she
// wrote about the work, on her earlier site; words in quotation marks are hers, exactly.

const birdsAccount = `Carolina worked from recent photographs of Caracas, its streets and buildings worn down for want of maintenance and care. “I observed a sad and hopeless atmosphere,” she writes.

Against those dark, crumbling structures she set birds in brilliant color, “creating a sense of hope and emotional uplift while surrounded by despair and darkness”.`;

const whiteFrame: Frame = { finish: 'white' };
const greyFrame: Frame = { finish: '#999999' };
const beigeFrame: Frame = { finish: '#dfcfb4' };

// The mat evens out the different paper tones of the four photographs.
const happyBirdsFrame: Frame = { finish: 'white', mat: { color: '#f0eadf' } };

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
    {
      id: 'flying-over-the-helicoide-1',
      label: 'Flying over the Helicoide No. 1',
      year: '2020', medium: 'Acrylic and ink on wood panel', dimensions: '48 × 60 in',
      account: `Carolina begins with the years after the Second World War, when oil wealth and a booming economy seemed to promise Venezuela a “golden age”. Ambitious buildings were planned to express that prosperity. The Helicoide was one of them: a huge commercial center on many levels, meant to stand for modernity and progress.

It was never finished as planned. Under government control, she writes, it became a detention center, where human rights abuses against protesters and civilians have been reported. She also points to investigations and international reports alleging that those who claim to govern have worked as a criminal network, often called the Cartel de los Soles, at great cost to the country and its people.

The building still stands, she writes, but “it has become a monument to a far darker chapter in Venezuela’s history.”`,
      images: [{ file: 'flying-over-the-helicoide.webp', aspect: 1.294, width: 1200 }]
    },
    {
      id: 'flying-over-the-helicoide-2',
      label: 'Flying over the Helicoide No. 2',
      year: '2020', medium: 'Monoprint and water-soluble wax pastels on Arches paper', dimensions: '22 × 30 in',
      images: [{ file: 'flying-over-the-helicoide-2.webp', aspect: 1.309, width: 1139 }]
    },
    {
      id: 'flying-over-the-jails',
      frame: whiteFrame,
      title: 'Flying over the Jails',
      year: '2020', medium: 'Ink and acrylic on paper', dimensions: '18 × 24 in',
      images: [{ file: 'flying-over-the-jails.webp', aspect: 1.374, width: 1393 }]
    },
    {
      id: 'spirit-of-liberty',
      frame: greyFrame,
      title: 'Spirit of Liberty',
      year: '2021', medium: 'Acrylic, ink and charcoal on canvas', dimensions: '42 × 75 in',
      story: 'The macaw, our national bird, in flight against a sky that is also a sea.',
      images: [{ file: 'spirit-of-liberity.webp', aspect: 0.562, width: 1012 }]
    },
    {
      id: 'happy-birds-sad-city-1',
      label: 'Happy Birds, Sad City No. 1',
      frame: happyBirdsFrame,
      year: '2020', medium: 'Monoprint and water-soluble wax pastels on Arches paper', dimensions: '14 × 16 in',
      account: birdsAccount,
      images: [{ file: 'happy-birds-sad-city.webp', aspect: 1.202, width: 1800 }]
    },
    {
      id: 'happy-birds-sad-city-2',
      label: 'Happy Birds, Sad City No. 2',
      frame: happyBirdsFrame,
      year: '2021', medium: 'Monoprint and water-soluble wax pastels on Arches paper', dimensions: '14 × 16 in',
      account: `Carolina writes that these birds have a special place in Venezuelan hearts. Her family in Caracas told her about the guacamayas, friendly and vividly colored, that visit them at home, on the balcony or at the window.

The visits changed how they felt about daily life. She calls them “a kind of natural therapy”: “Simple acts, such as offering food or briefly engaging with the Guacamayas, provided moments of happiness”.`,
      images: [{ file: 'happy-birds-sad-city-2.webp', aspect: 1.213, width: 1470 }]
    },
    {
      id: 'happy-birds-sad-city-3',
      label: 'Happy Birds, Sad City No. 3',
      frame: happyBirdsFrame,
      year: '2022', medium: 'Monoprint and water-soluble wax pastels on Arches paper', dimensions: '14 × 16 in',
      images: [{ file: 'happy-birds-sad-city-3.webp', aspect: 1.105, width: 640 }]
    },
    {
      id: 'happy-birds-sad-city-ghost',
      label: 'Happy Birds, Sad City: Ghost',
      frame: happyBirdsFrame,
      year: '2020', medium: 'Monoprint and water-soluble wax pastel on Arches paper', dimensions: '14 × 16 in',
      account: birdsAccount,
      images: [{ file: 'happy-birds-sad-city-ghost.webp', aspect: 1.170, width: 1200 }]
    },
    {
      id: 'sad-birds-sad-city',
      frame: whiteFrame,
      title: 'Sad Birds, Sad City',
      year: '2021', medium: 'Acrylic and pastels on Arches paper', dimensions: '14 × 16 in',
      story: 'Guacamayas without their color, among the dark stairways of a Caracas barrio.',
      account: `Carolina looks at one fragment of Caracas: the barrios, informal neighborhoods formed through long years of political and economic instability, where she says most of the city’s people live. She describes overcrowding and neglect, and days lived with violence, inflation, malnutrition and oppression.

She answers with symbols and contrast, not a documentary record. Dark buildings and climbing stairs suggest confinement and uncertainty. Of the solitary guacamayas she writes: “Their muted appearance mirrors a society stripped of vitality, yet their continued presence also signals endurance.” Faint, colored lines hint at renewal, and at a freedom not yet in full view.`,
      images: [{ file: 'sad-birds-sad-city.webp', aspect: 1.164, width: 1200 }]
    },
    {
      id: 'lines-of-hope',
      frame: whiteFrame,
      title: 'Lines of Hope',
      year: '2020', medium: 'Monoprint and water-soluble wax pastels on Arches paper', dimensions: '14 × 16 in',
      story: 'Sometimes a line is a bird, sometimes a horizon, sometimes a hand reaching.',
      account: `Carolina pictures a small part of the concrete expanse where, by her account, nearly 80% of the people of Caracas have lived. She writes that conditions in these barrios have worsened quickly through twenty years and more of corrupt, authoritarian rule, and that people there struggle with violent crime, oppression, inflation and malnutrition.

Hope for change remains, and so does the fight to survive. Carolina has long lived abroad. “This work reflects my attempt to portray the decay of Caracas’s barrios”, she writes, in their endless dark stairways, while “holding onto the hope that, one day, color and light may rise”.`,
      images: [{ file: 'lines-of-hope.webp', aspect: 1.154, width: 2500 }]
    },
    {
      id: 'the-guacamaya-thinker-1',
      label: 'The Guacamaya Thinker — No. 1',
      year: '2021', medium: 'Clay sculpture', dimensions: '12 W × 22 H × 8 D in',
      images: [{ file: 'the-guacamaya-thinker.webp', aspect: 0.683, width: 900 }]
    },
    {
      id: 'the-guacamaya-thinker-2',
      label: 'The Guacamaya Thinker — No. 2',
      year: '2021', medium: 'Clay sculpture', dimensions: '12 W × 22 H × 8 D in',
      images: [{ file: 'the-guacamaya-thinker-2.webp', aspect: 0.534, width: 342 }]
    },
    {
      id: 'contemplating',
      frame: beigeFrame,
      title: 'Contemplating',
      year: '2025', medium: 'Watercolor, acrylic and ink on Arches paper', dimensions: '26 × 12 in',
      images: [{ file: 'contemplating.webp', aspect: 0.49, width: 1790 }]
    },
    {
      id: 'waiting',
      frame: beigeFrame,
      title: 'Waiting',
      year: '2025', medium: 'Watercolor, acrylic and ink on Arches paper', dimensions: '26 × 12 in',
      images: [{ file: 'waiting.webp', aspect: 0.494, width: 889 }]
    },
    {
      id: 'freedom-night',
      frame: greyFrame,
      title: 'Freedom Night',
      year: '2024', medium: 'Acrylic on canvas', dimensions: '30 × 30 in',
      images: [{ file: 'freedom-night.webp', aspect: 1.004, width: 1200 }]
    },
    {
      id: 'freedom-question-1',
      frame: whiteFrame,
      label: 'Freedom? No. 1',
      year: '2020', medium: 'Acrylic and charcoal on wood', dimensions: '18 × 24 in',
      images: [{ file: 'freedom-question.webp', aspect: 0.748, width: 1200 }]
    },
    {
      id: 'freedom-question-2',
      frame: whiteFrame,
      label: 'Freedom? No. 2',
      year: '2023', medium: 'Screen-printing ink and acrylic on paper', dimensions: '16 × 12 in',
      images: [{ file: 'freedom-question-2.webp', aspect: 0.734, width: 1200 }]
    }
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
      story: 'Rodin’s The Thinker, reimagined as a guacamaya above a worn city.',
      account: `In this ceramic sculpture a guacamaya takes the place of Rodin’s The Thinker. It sits within a tall architectural form, above crumbling structures that recall the buildings and barrios of Venezuela.

Carolina describes “a state of contemplation shaped by waiting”. The bird watches time pass, sees both decay and endurance, and goes on expecting change, “where thinking becomes inseparable from resilience”.`,
      views: true,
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

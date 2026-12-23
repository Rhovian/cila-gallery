import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveCatalogue, worksOf } from '~/content/catalogue';
import { artworkLabel, groupLabel } from '~/gallery/labels';
import { layoutRoom } from '~/gallery/layout';
import { closestVisit, holdProgress, phaseAt, planTour, scheduleTour } from '~/gallery/tour';
import type { Collection, Room, TourMode } from '~/types';

const image = (file: string) => ({ file, aspect: 1 });

/** Two grouped paintings beside one diptych: both hang two surfaces, but count differently. */
const sample = (): { collection: Collection; room: Room } => ({
  collection: {
    id: 'sample', title: 'Sample', description: '', cover: 'a',
    artworks: [
      { id: 'diptych', title: 'Diptych', panels: [
        { id: 'left', label: 'Left', images: [image('l.webp'), image('l-detail.webp')] },
        { id: 'right', label: 'Right', images: [image('r.webp')] }
      ] },
      { id: 'a', label: 'No. 1', images: [image('a.webp')] },
      { id: 'b', label: 'No. 2', images: [image('b.webp')] }
    ],
    groups: [{ id: 'pair', title: 'Pair', story: 'Shared', artworks: ['a', 'b'] }]
  },
  room: { id: 'room', number: 'I', collection: 'sample', displays: [{ group: 'pair' }, { artwork: 'diptych' }] }
});

const layoutOf = ({ collection, room }: ReturnType<typeof sample>) =>
  layoutRoom(resolveCatalogue([collection], [room])[0]!);

test('a diptych is one artwork with two surfaces; a pair is two artworks', () => {
  const layout = layoutOf(sample());
  assert.deepEqual(
    layout.displays.map((d) => d.surfaces.map((s) => [s.artwork.id, s.panel?.id])),
    [[['a', undefined], ['b', undefined]], [['diptych', 'left'], ['diptych', 'right']]]
  );
  const [pair, diptych] = layout.displays;
  assert.equal(groupLabel(pair!.group!).credit, '2 works');
  assert.equal(artworkLabel(diptych!.artworks[0]!).credit, '1 work, 2 panels');
  const views = sample().collection;
  views.groups[0]!.views = true; // two photographs of one work
  assert.deepEqual(worksOf(views).map((w) => [w.id, w.views.map((v) => v.artwork)]), [['diptych', ['diptych', 'diptych']], ['pair', ['a', 'b']]]);
});

test('the default tour follows what hangs, whatever other groups exist', () => {
  const content = sample();
  content.collection.groups.unshift({ id: 'other', title: 'Other', story: 'Elsewhere', artworks: ['b'] });
  const stops = (mode: TourMode) => planTour(layoutOf(content), mode).slice(1).map((v) => [v.label.title, v.label.body]);
  assert.deepEqual(stops('desktop'), [['Pair', 'Shared'], ['Diptych', undefined]]);
  assert.deepEqual(stops('mobile'),
    [['No. 1', 'Shared'], ['No. 2', 'Shared'], ['Diptych — Left', undefined], ['Diptych — Right', undefined]]);
});

test('authoring errors name the place and the problem', () => {
  const cases: [RegExp, (s: ReturnType<typeof sample>) => void][] = [
    [/collection "sample": duplicate or empty ID "a"/, ({ collection }) => { collection.artworks[2]!.id = 'a'; }],
    [/group "pair": no artwork "gone"/, ({ collection }) => { collection.groups[0]!.artworks[1] = 'gone'; }],
    [/group "pair": is empty/, ({ collection }) => { collection.groups[0]!.artworks = []; }],
    [/artwork "a": has no displayable image/, ({ collection }) => { collection.artworks[1]!.images = []; }],
    [/artwork "a": "a.webp" needs its aspect/, ({ collection }) => { collection.artworks[1]!.images![0]!.aspect = 0; }],
    [/cover: no artwork "gone"/, ({ collection }) => { collection.cover = 'gone'; }],
    [/room "room": no group "gone"/, ({ room }) => { room.displays[0] = { group: 'gone' }; }],
    [/room "room" displays: duplicate or empty ID "a"/, ({ room }) => { room.displays.push({ artwork: 'a' }); }],
    [/room "room", mobile tour stop 2: target does not hang/, ({ room }) => {
      room.tour = { mobile: [{ group: 'pair' }, { artwork: 'diptych', panel: 'middle' }] };
    }]
  ];
  for (const [message, breakIt] of cases) {
    const content = sample();
    breakIt(content);
    assert.throws(() => planTour(layoutOf(content), 'mobile'), message);
  }
});

test('an authored tour keeps repeat visits distinct around a narrative', () => {
  const content = sample();
  content.room.tour = { desktop: [
    { artwork: 'b' }, { narrative: { body: 'Pause' } }, { artwork: 'b' }, { artwork: 'diptych', panel: 'right' }, { group: 'pair' }
  ] };
  const layout = layoutOf(content);
  const schedule = scheduleTour(planTour(layout, 'desktop'));
  const [, first, pause, second, panel, group] = schedule.visits;
  assert.deepEqual([first, second, panel, group].map((v) => v!.surfaces.map((s) => s.panel?.id ?? s.artwork.id)),
    [['b'], ['b'], ['right'], ['a', 'b']]);
  for (const visit of schedule.visits) assert.equal(phaseAt(schedule, holdProgress(schedule, visit)).visit, visit);
  assert.equal(closestVisit(schedule, first!, holdProgress(schedule, pause!) + 0.1), second);
  assert.equal(closestVisit(schedule, first!, 0), first);
  assert.equal(phaseAt(schedule, 1), schedule.phases.find((p) => p.visit === group && p.kind === 'hold'));
});

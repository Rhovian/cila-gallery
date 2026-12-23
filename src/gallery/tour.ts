// The tour: which stops a visit makes, and the one schedule that times them.
//
// Scroll distance, camera motion, the active label and the position used to
// return to a stop all read from this schedule.

import type { TourMode, TourStop } from '~/types';
import { artworkLabel, groupLabel, introLabel, type Label } from './labels.ts';
import type { RoomLayout, Surface } from './layout.ts';

/** One visit. The same subject can be visited twice; each visit is its own object. */
export interface Visit {
  label: Label;
  /** What the camera frames. Empty for a narrative. */
  surfaces: Surface[];
  /** Fit the subject to the screen, rather than view the display from the corridor. */
  closeUp: boolean;
}

export interface Phase {
  kind: 'approach' | 'slide' | 'hold' | 'depart';
  visit: Visit;
  /** 0–1 along the scroll. */
  start: number;
  end: number;
}

export interface Schedule {
  visits: Visit[];
  phases: Phase[];
  /** Pixels of scroll to traverse the whole tour. */
  scrollDistance: number;
}

// Segment durations; only their ratios matter.
const D_INTRO = 1.0;       // a brief hold at the threshold before walking in
const D_APPROACH = 1.5;    // walk up to the art, turning to face it
const D_LINGER = 1.2;      // stand in front of it
const D_DEPART = 0.5;      // turn back toward the corridor
const D_FINAL_HOLD = 1.6;  // extra dwell on the last stop so the tour eases to a close
const D_SLIDE = 0.9;       // slide along the wall between close-ups in one display
const SCROLL_PER_VISIT = 760;

function defaultStops({ displays }: RoomLayout, mode: TourMode): TourStop[] {
  if (mode === 'desktop') {
    return displays.map(({ group, artworks }) => (group ? { group: group.id } : { artwork: artworks[0]!.id }));
  }
  return displays.flatMap((d) => d.surfaces.map((s) => ({ artwork: s.artwork.id, panel: s.panel?.id })));
}

/** The introduction, then the room's authored stops for this mode or the default ones. */
export function planTour(layout: RoomLayout, mode: TourMode): Visit[] {
  const { room } = layout;
  const hung = layout.displays.flatMap((d) => d.surfaces);

  const visits = (room.tour?.[mode] ?? defaultStops(layout, mode)).map((stop, i): Visit => {
    const fail = (problem: string) => {
      throw new Error(`[content] room "${room.id}", ${mode} tour stop ${i + 1}: ${problem} (${JSON.stringify(stop)})`);
    };
    if ('narrative' in stop) {
      if (!stop.narrative.title && !stop.narrative.body) fail('narrative needs a title or body');
      return { label: stop.narrative, surfaces: [], closeUp: false };
    }
    const surfaces = hung.filter((s) =>
      'group' in stop
        ? s.display.group?.id === stop.group
        : s.artwork.id === stop.artwork && (stop.panel === undefined || s.panel?.id === stop.panel)
    );
    const first = surfaces[0] ?? fail('target does not hang in this room');
    return {
      label: 'group' in stop
        ? groupLabel(first.display.group!)
        : artworkLabel(room.collection, first.artwork, stop.panel === undefined ? undefined : first.panel),
      surfaces,
      closeUp: mode === 'mobile' || surfaces.length < first.display.surfaces.length
    };
  });
  return [{ label: introLabel(room), surfaces: [], closeUp: false }, ...visits];
}

export function scheduleTour(visits: Visit[]): Schedule {
  const phases: Phase[] = [];
  let time = 0;
  const add = (kind: Phase['kind'], visit: Visit, duration: number) => {
    phases.push({ kind, visit, start: time, end: (time += duration) });
  };
  const slides = (a?: Visit, b?: Visit) =>
    !!a?.closeUp && !!b?.closeUp && a.surfaces[0]!.display === b.surfaces[0]!.display;

  visits.forEach((visit, i) => {
    const isArt = visit.surfaces.length > 0;
    if (isArt) {
      const slide = slides(visits[i - 1], visit);
      add(slide ? 'slide' : 'approach', visit, slide ? D_SLIDE : D_APPROACH);
    }
    add('hold', visit, (i === 0 ? D_INTRO : D_LINGER) + (i === visits.length - 1 ? D_FINAL_HOLD : 0));
    // Stay on the last artwork, even if a closing narrative follows it.
    const moreArt = visits.slice(i + 1).some((v) => v.surfaces.length);
    if (isArt && moreArt && !slides(visit, visits[i + 1])) add('depart', visit, D_DEPART);
  });

  return {
    visits,
    phases: phases.map((p) => ({ ...p, start: p.start / time, end: p.end / time })),
    scrollDistance: (visits.length + 1) * SCROLL_PER_VISIT
  };
}

export function phaseAt({ phases }: Schedule, progress: number): Phase {
  return phases.findLast((p) => p.start <= progress) ?? phases[0]!;
}

/** Where to park the scroll for a visit: mid-hold, or the very top for the introduction. */
export function holdProgress({ phases }: Schedule, visit: Visit): number {
  const hold = phases.find((p) => p.visit === visit && p.kind === 'hold')!;
  return hold.start === 0 ? 0 : (hold.start + hold.end) / 2;
}

/**
 * The visit that best shows a subject: the tightest one containing all of it,
 * else one showing part of it, else whichever is nearest. Ties go to the visit
 * nearest `progress`, so repeat visits stay distinct.
 */
export function closestVisit(
  schedule: Schedule,
  subject: Pick<Visit, 'surfaces' | 'label'>,
  progress: number
): Visit {
  const rank = ({ surfaces, label }: Visit): number => {
    if (!subject.surfaces.length) return !surfaces.length && label.title === subject.label.title && label.body === subject.label.body ? 0 : Infinity;
    if (subject.surfaces.every((s) => surfaces.includes(s))) return surfaces.length;
    return subject.surfaces.some((s) => surfaces.includes(s)) ? 1000 : Infinity;
  };
  const distance = (v: Visit) => Math.abs(holdProgress(schedule, v) - progress);
  return schedule.visits.reduce((best, v) => {
    const [a, b] = [rank(v), rank(best)];
    return a < b || (a === b && distance(v) < distance(best)) ? v : best;
  });
}

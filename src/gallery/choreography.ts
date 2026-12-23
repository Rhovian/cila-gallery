// Camera choreography.
//
// Turns scroll progress into a camera pose using the tour's schedule: the camera
// travels to a viewing spot for each visit while turning to face the wall,
// lingers there, then turns back toward the corridor and moves on. On phones each
// painting is a fit-to-screen close-up, sliding along the wall within a display.
//
// Click-to-focus: clicking a painting glides the camera right up to it (still in
// the 3D room — no modal) and parks the scroll at the visit that contains it.
// Clicking away, Escape or scrolling pulls back out to the tour.

import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { TourMode } from '~/types';
import { nameOf, shortName } from '~/content/catalogue';
import { artworkLabel } from './labels';
import { ROOM, extentOf, type RoomLayout, type Surface } from './layout';
import { galleryState, resetState, updateState } from './state';
import {
  closestVisit, holdProgress, phaseAt, planTour, scheduleTour,
  type Phase, type Schedule, type Visit
} from './tour';

gsap.registerPlugin(ScrollTrigger);

const EYE_Y = 1.62;             // camera height while walking the corridor (m)
const CORRIDOR_LOOKAHEAD = 7;   // how far down the hall the camera looks while moving (m)

// The camera chases its goal with exponential damping, so a fast flick of the
// scroll wheel never lurches. Higher = lazier / more cinematic; lower = snappier.
const CAMERA_SMOOTH_TIME = 0.28; // seconds

const CLOSE_UP_MARGIN = 1.12;    // a close-up fills the frame minus a little air
const CLOSE_UP_MIN_DIST = 0.6;
const CLOSE_UP_MAX_DIST = ROOM.width - 0.25; // stay inside the opposite wall

const EASE: Record<Phase['kind'], gsap.EaseFunction> = {
  approach: gsap.parseEase('power2.inOut'),
  slide: gsap.parseEase('power2.inOut'),
  hold: gsap.parseEase('none'),
  depart: gsap.parseEase('power1.inOut')
};

/** Camera position, look-at target, zoom, and how far the picture sits right of / above centre (screen fractions). */
interface Pose { x: number; y: number; z: number; tx: number; ty: number; tz: number; zoom: number; right: number; up: number }

const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

const corridor = (z: number): Pose => ({ x: 0, y: EYE_Y, z, tx: 0, ty: EYE_Y, tz: z - CORRIDOR_LOOKAHEAD, zoom: 1, right: 0, up: 0 });

export interface Choreography {
  /** Push the damped pose onto the camera. Call once per frame. */
  update(): void;
  /** Refit to the camera's current aspect, replanning the tour if the mode changed. */
  resize(mode: TourMode): void;
  /** Close up on this painting, or return to the tour if null or already there. */
  focus(surface: Surface | null): void;
  /** Whether this painting already fills the view. */
  isCloseUp(surface: Surface): boolean;
  kill(): void;
}

export function setupCameraChoreography(
  camera: THREE.PerspectiveCamera,
  layout: RoomLayout,
  scrollContainer: HTMLElement,
  initialMode: TourMode
): Choreography {
  let mode = initialMode;
  let schedule: Schedule;
  /** Camera pose at the start and end of each phase. */
  let shots: Map<Phase, { from: Pose; to: Pose }>;
  let progress = 0;
  let focused: Surface | null = null;
  /** What the visitor last chose to look at; survives switching modes. */
  let subject: Pick<Visit, 'surfaces' | 'label'>;
  let goal = corridor(0);

  /** Frame some surfaces from the corridor, or as close as fits the screen. */
  const frame = (surfaces: Surface[], closeUp: boolean): Pose => {
    const { x, display } = surfaces[0]!;
    const { centerY, centerZ, width, height } = extentOf(surfaces);
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    // A close-up, or several rows, leaves room for its words: beside it, or below on an upright screen.
    const upright = camera.aspect < 1;
    const full = closeUp || surfaces.some((s) => s.y !== surfaces[0]!.y);
    const left = full && !upright ? Math.min(0.4, 440 / window.innerWidth) : 0;
    const below = !full ? 0 : !upright ? 0.1 : mode === 'mobile' ? 150 / window.innerHeight : 0.3; // beside words, just the hint
    const fit = Math.max(height / (1 - below), width / camera.aspect / (1 - left)) / 2 / tanV;
    const needed = full ? fit * CLOSE_UP_MARGIN : fit;
    const dist = closeUp ? THREE.MathUtils.clamp(needed, CLOSE_UP_MIN_DIST, CLOSE_UP_MAX_DIST) : Math.abs(x);
    return {
      x: closeUp ? x + display.inward * dist : 0, y: closeUp ? centerY : EYE_Y, z: centerZ,
      tx: x, ty: centerY, tz: centerZ,
      right: left / 2, up: full ? below / 2 : 0.07, // a row clears the words below it
      zoom: Math.min(1, dist / needed) // widen the lens when the room is too narrow to step back
    };
  };

  const plan = () => { schedule = scheduleTour(planTour(layout, mode)); };

  const fitShots = () => {
    let from = corridor(0);
    shots = new Map(schedule.phases.map((phase) => {
      const { kind, visit } = phase;
      const to = kind === 'hold' ? from : kind === 'depart' ? corridor(from.z) : frame(visit.surfaces, visit.closeUp);
      const shot = { from, to };
      from = to;
      return [phase, shot];
    }));
  };

  /** Derive the camera goal and overlay from the current progress and focus. */
  const sync = () => {
    const phase = phaseAt(schedule, progress);
    const { from, to } = shots.get(phase)!;
    const eased = EASE[phase.kind]((progress - phase.start) / (phase.end - phase.start));
    goal = focused
      ? frame([focused], true)
      : gsap.utils.interpolate(from, to, calm.matches ? Math.round(eased) : eased);
    // A phone close-up fills the screen, so its label shows only while moving.
    const hidden = mode === 'mobile' && phase.kind === 'hold' && phase.visit.surfaces.length > 0;
    const label = focused
      ? artworkLabel(focused.artwork, focused.display.group, focused.panel)
      : hidden ? null : phase.visit.label;
    const facing = focused ? [focused] : phase.kind === 'hold' ? phase.visit.surfaces : [];
    const choices = [...new Set(facing.map((s) => s.artwork))].map((artwork) => {
      const name = nameOf(artwork);
      return { id: artwork.id, name, short: shortName(name, facing[0]!.display.group) };
    });
    updateState({ progress, label, choices, focused: !!focused, hasScrolled: galleryState.hasScrolled || progress > 0.005 });
  };

  plan();
  fitShots();
  subject = schedule!.visits[0]!;
  resetState();

  // The last scroll position we know about, so onUpdate can tell a user scroll
  // from our own parking.
  let lastScroll = 0;

  ScrollTrigger.clearScrollMemory('manual'); // every visit starts at the entrance
  window.scrollTo(0, 0);
  const trigger = ScrollTrigger.create({
    trigger: scrollContainer,
    start: 'top top',
    end: () => `+=${schedule.scrollDistance}`,
    pin: true,
    anticipatePin: 1,
    onUpdate: (self) => {
      const scroll = self.scroll();
      progress = self.progress;
      if (Math.abs(scroll - lastScroll) > 1) {
        focused = null;
        subject = phaseAt(schedule, progress).visit;
      }
      lastScroll = scroll;
      sync();
    }
  });
  sync();

  /** Move the scroll to a visit without it counting as the user scrolling. */
  const park = (visit: Visit) => {
    const active = document.activeElement;
    trigger.refresh(); // the scroll distance may have changed with the mode
    if (active instanceof HTMLElement) active.focus({ preventScroll: true }); // refreshing re-pins the room, which drops focus
    progress = holdProgress(schedule, visit);
    trigger.scroll(trigger.start + progress * (trigger.end - trigger.start));
    lastScroll = trigger.scroll(); // re-read in case the browser rounded
  };

  const cam = { ...goal };
  let lastT = performance.now() / 1000;

  return {
    update() {
      const now = performance.now() / 1000;
      const dt = Math.min(now - lastT, 0.1); // clamp so a stalled tab can't teleport
      lastT = now;
      const k = calm.matches ? 1 : 1 - Math.exp(-dt / CAMERA_SMOOTH_TIME);
      for (const key of Object.keys(cam) as (keyof Pose)[]) cam[key] += (goal[key] - cam[key]) * k;

      // Ambient sway, so the view never feels frozen when the scroll is still.
      // Held at one end for reduced motion: dead centre puts the room's edge exactly
      // on the camera plane at the entrance, and the walls and floor vanish.
      const sway = calm.matches ? 1 : -Math.cos((now * Math.PI) / 4.5);
      camera.position.set(cam.x + sway * 0.02, cam.y + sway * 0.012, cam.z);
      camera.lookAt(cam.tx, cam.ty, cam.tz);
      camera.zoom = cam.zoom;
      const { aspect } = camera;
      camera.setViewOffset(aspect, 1, -cam.right * aspect, cam.up, aspect, 1); // also updates the projection
    },

    resize(nextMode) {
      if (nextMode !== mode) {
        mode = nextMode;
        focused = null;
        plan();
        park(closestVisit(schedule, subject, progress));
      }
      fitShots();
      sync();
    },

    focus(surface) {
      focused = surface === focused ? null : surface;
      if (focused) {
        subject = { surfaces: [focused], label: {} };
        const visit = closestVisit(schedule, subject, progress);
        if (visit.surfaces.includes(focused)) park(visit);
        if (mode === 'mobile') focused = null; // the phone tour is already a close-up
      }
      sync();
    },

    isCloseUp(surface) {
      const { kind, visit } = phaseAt(schedule, progress);
      return surface === focused || (mode === 'mobile' && kind === 'hold' && visit.surfaces.includes(surface));
    },

    kill() {
      trigger.kill();
      ScrollTrigger.clearScrollMemory('auto');
      resetState();
    }
  };
}

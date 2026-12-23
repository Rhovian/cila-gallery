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
import { artworkLabel } from './labels';
import { ART_CENTER_Y, ROOM, extentOf, type RoomLayout, type Surface } from './layout';
import { resetState, updateState } from './state';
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

/** Camera position, look-at target and zoom. */
interface Pose { x: number; y: number; z: number; tx: number; ty: number; tz: number; zoom: number }

const corridor = (z: number): Pose => ({ x: 0, y: EYE_Y, z, tx: 0, ty: EYE_Y, tz: z - CORRIDOR_LOOKAHEAD, zoom: 1 });

export interface Choreography {
  /** Push the damped pose onto the camera. Call once per frame. */
  update(): void;
  /** Refit to the camera's current aspect, replanning the tour if the mode changed. */
  resize(mode: TourMode): void;
  /** Close up on this painting, or return to the tour if null or already there. */
  focus(surface: Surface | null): void;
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
    const { x, height, display } = surfaces[0]!;
    const { centerZ, width } = extentOf(surfaces);
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const fit = Math.max(height, width / camera.aspect) / 2 / tanV;
    const needed = closeUp ? fit * CLOSE_UP_MARGIN : fit;
    const dist = closeUp ? THREE.MathUtils.clamp(needed, CLOSE_UP_MIN_DIST, CLOSE_UP_MAX_DIST) : Math.abs(x);
    return {
      x: closeUp ? x + display.inward * dist : 0, y: closeUp ? ART_CENTER_Y : EYE_Y, z: centerZ,
      tx: x, ty: ART_CENTER_Y, tz: centerZ,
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
    goal = focused
      ? frame([focused], true)
      : gsap.utils.interpolate(from, to, EASE[phase.kind]((progress - phase.start) / (phase.end - phase.start)));
    // A phone close-up fills the screen, so its label shows only while moving.
    const hidden = mode === 'mobile' && phase.kind === 'hold' && phase.visit.surfaces.length > 0;
    const label = focused
      ? artworkLabel(layout.room.collection, focused.artwork, focused.panel)
      : hidden ? null : phase.visit.label;
    updateState({ progress, label, focused: !!focused });
  };

  plan();
  fitShots();
  subject = schedule!.visits[0]!;
  resetState();

  // The last scroll position we know about, so onUpdate can tell a user scroll
  // from our own parking.
  let lastScroll = 0;
  let parking = false;

  ScrollTrigger.clearScrollMemory('manual'); // every visit starts at the entrance
  window.scrollTo(0, 0);
  const trigger = ScrollTrigger.create({
    trigger: scrollContainer,
    start: 'top top',
    end: () => `+=${schedule.scrollDistance}`,
    pin: true,
    anticipatePin: 1,
    onUpdate: (self) => {
      if (parking) return;
      const scroll = self.scroll();
      progress = self.progress;
      if (Math.abs(scroll - lastScroll) > 1) {
        focused = null;
        subject = phaseAt(schedule, progress).visit;
        if (progress > 0.005) updateState({ hasScrolled: true });
      }
      lastScroll = scroll;
      sync();
    }
  });
  sync();

  /** Move the scroll to a visit without it counting as the user scrolling. */
  const park = (visit: Visit) => {
    parking = true;
    trigger.refresh(); // the scroll distance may have changed with the mode
    progress = holdProgress(schedule, visit);
    trigger.scroll(trigger.start + progress * (trigger.end - trigger.start));
    lastScroll = trigger.scroll(); // re-read in case the browser rounded
    parking = false;
  };

  const cam = { ...goal };
  let lastT = performance.now() / 1000;

  return {
    update() {
      const now = performance.now() / 1000;
      const dt = Math.min(now - lastT, 0.1); // clamp so a stalled tab can't teleport
      lastT = now;
      const k = 1 - Math.exp(-dt / CAMERA_SMOOTH_TIME);
      for (const key of Object.keys(cam) as (keyof Pose)[]) cam[key] += (goal[key] - cam[key]) * k;

      // Ambient sway, so the view never feels frozen when the scroll is still.
      const sway = -Math.cos((now * Math.PI) / 4.5);
      camera.position.set(cam.x + sway * 0.02, cam.y + sway * 0.012, cam.z);
      camera.lookAt(cam.tx, cam.ty, cam.tz);
      camera.zoom = cam.zoom;
      camera.updateProjectionMatrix();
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
      }
      sync();
    },

    kill() {
      trigger.kill();
      ScrollTrigger.clearScrollMemory('auto');
      resetState();
    }
  };
}

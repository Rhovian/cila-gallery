// What the Vue overlays show. The choreography writes it; components only read.

import { reactive, readonly } from 'vue';
import type { Label } from './labels';

const initial = {
  /** 0–1 along the tour's scroll. */
  progress: 0,
  /** Words for the current stop or focused painting; null while hidden. */
  label: null as Label | null,
  /** True once the tour has left the entrance, by scrolling or a click. Drives scroll-hint dismissal. */
  hasScrolled: false,
  /** True while the camera is zoomed in on a clicked painting. */
  focused: false,
  /** Artworks the visitor is standing in front of; empty while walking. `short` drops the group's title. */
  choices: [] as { id: string; name: string; short: string }[]
};

const state = reactive({ ...initial });

export const galleryState = readonly(state);

export function updateState(changes: Partial<typeof initial>): void {
  Object.assign(state, changes);
}

export function resetState(): void {
  Object.assign(state, initial);
}

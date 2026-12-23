<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { initGallery, type GalleryHandle } from '~/gallery/init';
import { rooms } from '~/content';
import { galleryState } from '~/gallery/state';
import GalleryOverlay from './GalleryOverlay.vue';
import ScrollHint from './ScrollHint.vue';
import ProgressBar from './ProgressBar.vue';

const props = defineProps<{ roomId: string }>();
const room = rooms.find((r) => r.id === props.roomId)!;

const canvasRef = ref<HTMLCanvasElement | null>(null);
const containerRef = ref<HTMLElement | null>(null);
let handle: GalleryHandle | null = null;

// The browser can restore this page whole (bfcache) on Back; start afresh.
const onPageShow = (e: PageTransitionEvent) => {
  if (e.persisted) window.location.reload();
};

onMounted(() => {
  handle = initGallery(canvasRef.value!, containerRef.value!, room);
  window.addEventListener('pageshow', onPageShow);
});

onUnmounted(() => {
  window.removeEventListener('pageshow', onPageShow);
  handle?.destroy();
});
</script>

<template>
  <div ref="containerRef" class="room relative h-screen w-full overflow-hidden bg-gallery-deep">
    <canvas ref="canvasRef" class="absolute inset-0 block h-full w-full cursor-pointer"></canvas>

    <div class="scrim"></div>
    <ProgressBar />

    <div class="pointer-events-none absolute left-4 top-4 z-10 flex flex-col gap-2 md:left-8 md:top-6">
      <a
        :href="`/gallery/${room.collection.id}#works`"
        class="pointer-events-auto font-sans text-[11px] uppercase tracking-widest text-cream-100"
      >
        ← {{ room.collection.title }}
      </a>
      <div class="font-sans text-[11px] uppercase tracking-widest text-cream-100">
        Room {{ room.number }}
      </div>
    </div>

    <ScrollHint />
    <GalleryOverlay @focus="handle?.focus($event)" @view="handle?.view($event)" />

    <Transition
      enter-active-class="transition-opacity duration-500"
      leave-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div
        v-if="galleryState.focused"
        class="hint pointer-events-none absolute bottom-8 left-1/2 z-10 -translate-x-1/2 font-sans text-[11px] uppercase tracking-widest text-cream-100"
      >
        Scroll or click away to return
      </div>
    </Transition>
  </div>
</template>

<style>
/* Shade behind the words, clear of the art. */
.scrim {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(#0f0d09b8, transparent 100px),
    radial-gradient(ellipse 640px 400px at 0 100%, #0f0d09f2 25%, #0f0d09a8 58%, transparent),
    linear-gradient(to top, #0f0d09b0, transparent 90px);
}
@media (max-width: 767px) {
  .scrim { background: linear-gradient(#0f0d09b8, transparent 90px), linear-gradient(to top, #0f0d09cc 60px, transparent 160px); }
}
@media (max-height: 560px) {
  .hint { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .room * { transition: none !important; animation: none !important; }
}
</style>

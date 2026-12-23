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
  <div ref="containerRef" class="relative h-screen w-full overflow-hidden bg-gallery-deep">
    <canvas ref="canvasRef" class="absolute inset-0 block h-full w-full cursor-pointer"></canvas>

    <ProgressBar />

    <div class="pointer-events-none absolute left-4 top-4 z-10 flex flex-col gap-2 md:left-8 md:top-6">
      <a
        href="/gallery"
        class="pointer-events-auto font-sans text-[11px] uppercase tracking-widest text-cream-100/70 transition-colors hover:text-cream-100"
      >
        ← Works
      </a>
      <div class="font-sans text-[11px] uppercase tracking-widest text-cream-100/50">
        Room {{ room.number }} · {{ room.collection.title }}
      </div>
    </div>

    <ScrollHint />
    <GalleryOverlay />

    <Transition
      enter-active-class="transition-opacity duration-500"
      leave-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div
        v-if="galleryState.focused"
        class="pointer-events-none absolute bottom-8 left-1/2 z-10 -translate-x-1/2 font-sans text-[11px] uppercase tracking-widest text-cream-100/55"
      >
        Scroll or click away to return
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { galleryState } from '~/gallery/state';
</script>

<!-- No leave transition: Vue would wait out the pulse, leaving the hint over "View artwork". -->
<template>
  <div
    v-if="!galleryState.hasScrolled && !galleryState.focused && !galleryState.choices.length"
    class="hint pointer-events-none absolute bottom-8 left-1/2 z-10 -translate-x-1/2 animate-pulse font-sans text-[11px] uppercase tracking-widest text-cream-100"
  >
    Scroll to enter ↓
  </div>
</template>

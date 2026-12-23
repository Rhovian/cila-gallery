<script setup lang="ts">
import { computed } from 'vue';
import { galleryState } from '~/gallery/state';

const label = computed(() => galleryState.label);
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-700"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-500"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="label"
      class="pointer-events-none absolute bottom-20 left-12 z-10 max-w-md md:left-12 md:max-w-md max-md:left-6 max-md:right-6 max-md:max-w-none"
    >
      <div
        v-if="label.eyebrow"
        class="mb-3 font-sans text-[10px] uppercase tracking-widest text-cream-100/50"
      >
        {{ label.eyebrow }}
      </div>
      <div v-if="label.title" class="mb-2 font-serif text-3xl italic leading-tight text-cream-100 max-md:text-2xl">
        {{ label.title }}
      </div>
      <div
        v-if="label.credit"
        class="mb-4 font-sans text-[11px] uppercase tracking-wider text-cream-100/55"
      >
        {{ label.credit }}
      </div>
      <div v-if="label.body" class="font-serif text-[15px] leading-relaxed text-cream-100/75">
        {{ label.body }}
      </div>
    </div>
  </Transition>
</template>

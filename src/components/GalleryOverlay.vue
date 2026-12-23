<script setup lang="ts">
import { computed } from 'vue';
import { galleryState } from '~/gallery/state';

const label = computed(() => galleryState.label);
const choices = computed(() => galleryState.choices);
const emit = defineEmits<{ focus: [id: string]; view: [id: string] }>();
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
      class="words pointer-events-none absolute bottom-20 left-12 z-10"
    >
      <div
        v-if="label.eyebrow"
        class="mb-3 font-sans text-[10px] uppercase tracking-widest text-cream-100"
      >
        {{ label.eyebrow }}
      </div>
      <div v-if="label.title" class="title mb-2 font-serif text-3xl italic leading-tight text-cream-100 max-md:text-2xl">
        {{ label.title }}
      </div>
      <div
        v-if="label.credit"
        class="mb-4 font-sans text-[11px] uppercase tracking-wider text-cream-100"
      >
        {{ label.credit }}
      </div>
      <div v-if="label.body" class="font-serif text-[15px] leading-relaxed text-cream-100">
        {{ label.body }}
      </div>
    </div>
  </Transition>

  <!-- Keyed by painting, so keyboard focus stays put as a choice becomes "View artwork". -->
  <div v-if="choices.length" class="choices">
    <span v-if="choices.length > 1">Look closer</span>
    <span v-else-if="!label">{{ choices[0]!.name }}</span>
    <button
      v-for="{ id, name, short } in choices"
      :key="id"
      type="button"
      :aria-label="`${choices.length > 1 ? 'Look closer at' : 'View artwork:'} ${name}`"
      @click="choices.length > 1 ? emit('focus', id) : emit('view', id)"
    >
      {{ choices.length > 1 ? short : 'View artwork ↗' }}
    </button>
  </div>
</template>

<style scoped>
.words { max-width: min(33vw, 380px); text-shadow: 0 1px 12px #0f0d09; }
.choices {
  position: absolute;
  z-index: 11;
  left: 48px;
  bottom: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  color: #faf8f4;
  font: 500 14px/1.3 Inter, sans-serif;
}
.choices button { min-height: 44px; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 7px; }
.choices button:hover { text-decoration-thickness: 2px; }
.choices button:focus-visible { outline: 2px solid; outline-offset: 4px; }
@media (max-height: 560px) {
  .words { bottom: 56px; }
  .words > :not(.title) { display: none; }
  .title { font-size: 20px; }
}
@media (max-aspect-ratio: 1/1) {
  .words { max-width: 70vw; }
}
@media (max-width: 767px) {
  .words { inset: auto 0 0; max-width: none; padding: 56px 24px 80px; background: linear-gradient(transparent, #0f0d09c4 70px); }
  .choices { inset: auto 24px max(16px, env(safe-area-inset-bottom)); flex-direction: column; gap: 2px; font-size: 15px; }
}
</style>

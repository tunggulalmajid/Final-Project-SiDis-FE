<template>
  <div
    :class="[
      'rounded-card p-5 border border-sea-fog shadow-xl transition-shadow duration-150',
      tinted ? 'bg-ice-tint' : 'bg-canvas-white'
    ]"
  >
    <slot />
  </div>
</template>

<script setup>
defineProps({
  bordered: { type: Boolean, default: false },
  tinted: { type: Boolean, default: false }
});
</script>

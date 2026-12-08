<template>
  <div
    :class="[
      'bg-canvas-white rounded-card p-5 transition-shadow duration-150',
      bordered ? 'border border-sea-fog' : 'shadow-xl',
      tinted ? 'bg-ice-tint' : ''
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

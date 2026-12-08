<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 rounded-badge px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
      badgeClasses
    ]"
  >
    <span v-if="variant === 'healthy'" class="w-1.5 h-1.5 rounded-full bg-active-teal" />
    <span v-else-if="variant === 'info'" class="w-1.5 h-1.5 rounded-full bg-signal-blue" />
    <span v-else class="w-1.5 h-1.5 rounded-full bg-midnight-harbor" />
    <slot>{{ label }}</slot>
  </span>
</template>

<script setup>
import { computed } from 'vue';
import { getStatusVariant } from '@/utils/formatters';

const props = defineProps({
  label: { type: String, default: '' },
  status: { type: String, default: '' },
  variant: { type: String, default: '' } // healthy | info | attention
});

const resolvedVariant = computed(() => props.variant || getStatusVariant(props.status || props.label));

const badgeClasses = computed(() => {
  if (resolvedVariant.value === 'healthy') {
    return 'bg-ice-tint text-active-teal';
  }
  if (resolvedVariant.value === 'info') {
    return 'bg-ice-tint text-signal-blue';
  }
  return 'bg-canvas-white text-midnight-harbor border border-midnight-harbor font-bold';
});
</script>

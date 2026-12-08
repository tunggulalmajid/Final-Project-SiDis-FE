<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed rounded-button',
      sizeClasses,
      variantClasses,
      block ? 'w-full' : ''
    ]"
  >
    <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
    <slot />
  </button>
</template>

<script setup>
import { computed } from 'vue';
import { Loader2 } from 'lucide-vue-next';

const props = defineProps({
  type: { type: String, default: 'button' },
  variant: { type: String, default: 'primary' }, // primary | ghost | outline | soft
  size: { type: String, default: 'md' }, // sm | md | lg
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  block: { type: Boolean, default: false }
});

const sizeClasses = computed(() => {
  if (props.size === 'sm') return 'px-4 py-2 text-sm';
  if (props.size === 'lg') return 'px-6 py-3.5 text-base';
  return 'px-5 py-3 text-base';
});

const variantClasses = computed(() => {
  if (props.variant === 'ghost') {
    return 'bg-transparent text-midnight-harbor hover:bg-ice-tint';
  }
  if (props.variant === 'outline') {
    return 'bg-canvas-white text-midnight-harbor border border-sea-fog hover:bg-ice-tint';
  }
  if (props.variant === 'soft') {
    return 'bg-ice-tint text-midnight-harbor hover:bg-light-mist';
  }
  return 'bg-signal-blue text-canvas-white hover:shadow-md active:scale-[0.99]';
});
</script>

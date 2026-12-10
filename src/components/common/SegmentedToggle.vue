<template>
  <div
    :class="[
      'inline-flex items-center p-1 bg-canvas-white border border-sea-fog rounded-pill',
      disabled ? 'opacity-60' : ''
    ]"
  >
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      :disabled="disabled"
      @click="!disabled && $emit('update:modelValue', opt.value)"
      :class="[
        'px-4 py-2 text-sm transition-all duration-150 rounded-pill',
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        modelValue === opt.value
          ? 'bg-ice-tint text-midnight-harbor font-bold'
          : 'text-slate-channel font-normal hover:text-midnight-harbor'
      ]"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  modelValue: { type: [String, Number, Boolean], required: true },
  options: { type: Array, required: true }, // [{ label, value }]
  disabled: { type: Boolean, default: false }
});

defineEmits(['update:modelValue']);
</script>

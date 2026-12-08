<template>
  <div class="space-y-1.5">
    <label v-if="label" class="block text-sm font-semibold text-midnight-harbor">
      {{ label }}
      <span v-if="required" class="text-signal-blue">*</span>
    </label>
    <div
      :class="[
        'flex items-center gap-2 bg-canvas-white border rounded-input px-5 py-3 transition-all duration-150',
        error ? 'border-midnight-harbor shadow-xl-2' : 'border-sea-fog focus-within:border-signal-blue focus-within:shadow-xl-2'
      ]"
    >
      <slot name="prefix" />
      <input
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :required="required"
        :disabled="disabled"
        :min="min"
        :max="max"
        :step="step"
        @input="$emit('update:modelValue', type === 'number' ? ($event.target.value === '' ? '' : Number($event.target.value)) : $event.target.value)"
        class="w-full bg-transparent text-base text-midnight-harbor placeholder:text-pale-steel focus:outline-none disabled:opacity-60"
      />
      <span
        v-if="unit"
        class="shrink-0 bg-ice-tint text-slate-channel text-xs font-semibold px-2.5 py-1 rounded-badge"
      >
        {{ unit }}
      </span>
    </div>
    <p v-if="error" class="text-xs font-semibold text-midnight-harbor">{{ error }}</p>
    <p v-else-if="hint" class="text-xs text-pale-steel">{{ hint }}</p>
  </div>
</template>

<script setup>
defineProps({
  modelValue: { type: [String, Number], default: '' },
  label: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  unit: { type: String, default: '' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  min: { type: [String, Number], default: undefined },
  max: { type: [String, Number], default: undefined },
  step: { type: [String, Number], default: undefined }
});

defineEmits(['update:modelValue']);
</script>

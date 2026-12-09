<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-midnight-harbor/40 backdrop-blur-[2px]"
      @click.self="$emit('close')"
    >
      <div :class="['w-full bg-canvas-white rounded-card shadow-xl p-6 max-h-[90vh] overflow-y-auto', maxWidthClass]">
        <div class="flex items-center justify-between pb-4 border-b border-sea-fog">
          <h3 class="text-xl font-bold text-midnight-harbor">{{ title }}</h3>
          <button
            type="button"
            @click="$emit('close')"
            class="p-1.5 rounded-button text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
        <div class="pt-5">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue';
import { X } from 'lucide-vue-next';

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  size: { type: String, default: 'md' } // md | lg | xl
});

const maxWidthClass = computed(() => {
  if (props.size === 'xl') return 'max-w-3xl';
  if (props.size === 'lg') return 'max-w-2xl';
  return 'max-w-lg';
});

defineEmits(['close']);
</script>

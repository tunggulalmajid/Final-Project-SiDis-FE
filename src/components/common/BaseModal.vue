<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-midnight-harbor/40 backdrop-blur-[2px]"
      @click.self="$emit('close')"
    >
      <div class="w-full max-w-lg bg-canvas-white rounded-card shadow-xl p-6 max-h-[90vh] overflow-y-auto">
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
import { X } from 'lucide-vue-next';

defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' }
});

defineEmits(['close']);
</script>

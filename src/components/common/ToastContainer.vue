<template>
  <div class="fixed top-5 right-5 z-[60] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
    <div
      v-for="t in toastStore.toasts"
      :key="t.id"
      class="pointer-events-auto flex items-start gap-3 bg-canvas-white border border-sea-fog rounded-card shadow-xl p-4 transition-all"
    >
      <CheckCircle2 v-if="t.type === 'success'" class="w-5 h-5 text-active-teal shrink-0 mt-0.5" />
      <AlertCircle v-else-if="t.type === 'error'" class="w-5 h-5 text-midnight-harbor shrink-0 mt-0.5" />
      <Info v-else class="w-5 h-5 text-signal-blue shrink-0 mt-0.5" />
      <p class="text-sm font-semibold text-midnight-harbor flex-1 leading-snug">{{ t.message }}</p>
      <button
        type="button"
        @click="toastStore.remove(t.id)"
        class="text-pale-steel hover:text-midnight-harbor cursor-pointer"
      >
        <X class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-vue-next';
import { useToastStore } from '@/stores/toastStore';

const toastStore = useToastStore();
</script>

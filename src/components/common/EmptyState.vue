<template>
  <div class="flex flex-col items-center justify-center text-center py-6 px-4">
    <div class="w-12 h-12 rounded-full bg-ice-tint flex items-center justify-center mb-3">
      <Inbox class="w-6 h-6 text-signal-blue" />
    </div>
    <h4 class="text-base font-bold text-midnight-harbor">{{ title }}</h4>
    <p class="text-sm text-slate-channel mt-1 max-w-sm">{{ description }}</p>
  </div>
</template>

<script setup>
import { Inbox } from 'lucide-vue-next';

defineProps({
  title: { type: String, default: 'Belum ada data' },
  description: { type: String, default: 'Data akan muncul di sini setelah pencatatan dilakukan.' }
});
</script>

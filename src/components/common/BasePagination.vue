<template>
  <div
    v-if="totalItems > pageSize"
    class="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-sea-fog bg-canvas-white"
  >
    <p class="text-xs text-slate-channel">
      Menampilkan <strong class="text-midnight-harbor">{{ startItem }}–{{ endItem }}</strong> dari
      <strong class="text-midnight-harbor">{{ totalItems }}</strong> data
    </p>

    <div class="flex items-center gap-1.5">
      <button
        type="button"
        :disabled="currentPage <= 1"
        @click="$emit('update:currentPage', currentPage - 1)"
        class="p-2 rounded-button border border-sea-fog text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        aria-label="Halaman sebelumnya"
      >
        <ChevronLeft class="w-4 h-4" />
      </button>

      <button
        v-for="p in visiblePages"
        :key="p"
        type="button"
        @click="$emit('update:currentPage', p)"
        :class="[
          'min-w-8 h-8 px-2.5 rounded-button text-xs font-semibold transition-colors cursor-pointer',
          p === currentPage
            ? 'bg-signal-blue text-on-accent'
            : 'border border-sea-fog text-midnight-harbor hover:bg-ice-tint'
        ]"
      >
        {{ p }}
      </button>

      <button
        type="button"
        :disabled="currentPage >= totalPages"
        @click="$emit('update:currentPage', currentPage + 1)"
        class="p-2 rounded-button border border-sea-fog text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        aria-label="Halaman berikutnya"
      >
        <ChevronRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';

const props = defineProps({
  currentPage: { type: Number, required: true },
  totalItems: { type: Number, required: true },
  pageSize: { type: Number, default: 10 }
});

defineEmits(['update:currentPage']);

const totalPages = computed(() => Math.max(1, Math.ceil(props.totalItems / props.pageSize)));
const startItem = computed(() => (props.currentPage - 1) * props.pageSize + 1);
const endItem = computed(() => Math.min(props.currentPage * props.pageSize, props.totalItems));

const visiblePages = computed(() => {
  const total = totalPages.value;
  const cur = props.currentPage;
  const pages = [];
  const start = Math.max(1, cur - 2);
  const end = Math.min(total, cur + 2);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  return pages;
});
</script>

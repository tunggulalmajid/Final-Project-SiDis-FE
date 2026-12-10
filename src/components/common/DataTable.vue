<template>
  <div class="bg-canvas-white rounded-card border border-sea-fog shadow-xl overflow-hidden">
    <div v-if="loading" class="p-8 text-center text-slate-channel text-sm">
      Memuat data...
    </div>
    <div v-else-if="!rows || rows.length === 0" class="p-8">
      <EmptyState :title="emptyTitle" :description="emptyDescription" />
    </div>
    <div v-else class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b border-sea-fog">
            <th
              v-for="col in columns"
              :key="col.key"
              class="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-pale-steel"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, idx) in paginatedRows"
            :key="row.uuid || row.id || idx"
            class="border-b border-sea-fog last:border-b-0 hover:bg-ice-tint/60 transition-colors"
          >
            <td
              v-for="col in columns"
              :key="col.key"
              class="px-5 py-4 text-sm text-midnight-harbor align-middle"
            >
              <slot :name="`cell-${col.key}`" :row="row">
                {{ row[col.key] ?? '-' }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <BasePagination
      v-if="paginate && resolvedTotalItems > pageSize"
      :current-page="resolvedCurrentPage"
      :total-items="resolvedTotalItems"
      :page-size="pageSize"
      @update:current-page="handlePageChange"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import EmptyState from './EmptyState.vue';
import BasePagination from './BasePagination.vue';

const props = defineProps({
  columns: { type: Array, required: true }, // [{ key, label }]
  rows: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  paginate: { type: Boolean, default: true },
  serverSide: { type: Boolean, default: false },
  currentPage: { type: Number, default: 1 },
  totalItems: { type: Number, default: 0 },
  pageSize: { type: Number, default: 10 },
  emptyTitle: { type: String, default: 'Belum ada data' },
  emptyDescription: { type: String, default: 'Data yang Anda cari belum tersedia saat ini.' }
});

const emit = defineEmits(['page-change']);

const localPage = ref(1);

watch(
  () => props.rows.length,
  () => {
    if (!props.serverSide) {
      const maxPage = Math.max(1, Math.ceil(props.rows.length / props.pageSize));
      if (localPage.value > maxPage) {
        localPage.value = 1;
      }
    }
  }
);

const resolvedCurrentPage = computed(() => (props.serverSide ? props.currentPage : localPage.value));
const resolvedTotalItems = computed(() => (props.serverSide ? props.totalItems : props.rows.length));

function handlePageChange(page) {
  if (props.serverSide) {
    emit('page-change', page);
  } else {
    localPage.value = page;
  }
}

const paginatedRows = computed(() => {
  if (!props.paginate || props.serverSide) return props.rows;
  const start = (localPage.value - 1) * props.pageSize;
  return props.rows.slice(start, start + props.pageSize);
});
</script>

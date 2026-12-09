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
            v-for="(row, idx) in rows"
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
  </div>
</template>

<script setup>
import EmptyState from './EmptyState.vue';

defineProps({
  columns: { type: Array, required: true }, // [{ key, label }]
  rows: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  emptyTitle: { type: String, default: 'Belum ada data' },
  emptyDescription: { type: String, default: 'Data yang Anda cari belum tersedia saat ini.' }
});
</script>

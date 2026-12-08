<template>
  <DashboardLayout title="Dasbor Wilayah Puskesmas">
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Total Balita Wilayah</p>
          <p class="text-[32px] font-extrabold text-midnight-harbor mt-1">{{ summary?.total_balita ?? 0 }}</p>
        </BaseCard>
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Balita Ditimbang</p>
          <p class="text-[32px] font-extrabold text-active-teal mt-1">{{ summary?.balita_ditimbang ?? 0 }}</p>
        </BaseCard>
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Tiket Menunggu Konfirmasi</p>
          <p class="text-[32px] font-extrabold text-signal-blue mt-1">{{ summary?.konsultasi?.menunggu_konfirmasi ?? 0 }}</p>
        </BaseCard>
      </div>

      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-midnight-harbor">Antrean Konsultasi Terbaru</h2>
        <RouterLink to="/puskesmas/konsultasi">
          <BaseButton size="sm">Kelola Semua Tiket</BaseButton>
        </RouterLink>
      </div>

      <DataTable
        :columns="columns"
        :rows="consultations.slice(0, 5)"
        empty-title="Tidak ada tiket konsultasi"
        empty-description="Tiket konsultasi dari masyarakat dan kader akan tampil di sini."
      >
        <template #cell-status_tiket="{ row }">
          <StatusBadge :label="row.status_tiket" :status="row.status_tiket" />
        </template>
      </DataTable>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import DataTable from '@/components/common/DataTable.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { consultationService } from '@/services/consultationService';

const summary = ref(null);
const consultations = ref([]);

const columns = [
  { key: 'kode_tiket', label: 'Kode Tiket' },
  { key: 'nama_balita', label: 'Balita' },
  { key: 'nama_posyandu', label: 'Posyandu' },
  { key: 'keluhan_utama', label: 'Keluhan' },
  { key: 'status_tiket', label: 'Status' }
];

onMounted(async () => {
  try {
    const [rRes, cRes] = await Promise.all([
      consultationService.getRegionalSummary(),
      consultationService.listConsultations()
    ]);
    summary.value = rRes.data?.ringkasan || null;
    consultations.value = cRes.data || [];
  } catch {}
});
</script>

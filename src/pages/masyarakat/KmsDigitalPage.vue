<template>
  <DashboardLayout title="KMS Digital & Riwayat Pelayanan">
    <div class="space-y-6">
      <!-- Child Selector -->
      <BaseCard bordered>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <label class="text-sm font-semibold text-midnight-harbor shrink-0">Pilih Balita:</label>
            <select
              v-model="selectedBalitaUuid"
              @change="fetchKms"
              class="bg-canvas-white border border-sea-fog rounded-input px-4 py-2.5 text-sm font-semibold text-midnight-harbor focus:outline-none focus:border-signal-blue"
            >
              <option v-for="b in balitaList" :key="b.uuid" :value="b.uuid">
                {{ b.nama_balita }} ({{ calcAgeMonthsLabel(b.tanggal_lahir) }})
              </option>
            </select>
          </div>

          <SegmentedToggle
            v-model="chartMode"
            :options="[
              { label: 'Berat Badan (BB/U)', value: 'bb' },
              { label: 'Tinggi Badan (TB/U)', value: 'tb' }
            ]"
          />
        </div>
      </BaseCard>

      <!-- KMS Chart -->
      <BaseCard>
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-xl font-bold text-midnight-harbor">
              Kurva Pertumbuhan {{ kmsData?.balita?.nama_balita || '' }}
            </h2>
            <p class="text-sm text-slate-channel">
              {{ chartMode === 'bb' ? 'Perkembangan Berat Badan (kg) terhadap Usia Bulan' : 'Perkembangan Tinggi Badan (cm) terhadap Usia Bulan' }}
            </p>
          </div>
        </div>
        <KmsChart :measurements="kmsData?.riwayat_pengukuran || []" :mode="chartMode" />
      </BaseCard>

      <!-- Measurement History Table -->
      <div>
        <h3 class="text-lg font-bold text-midnight-harbor mb-3">Riwayat Penimbangan Resmi Posyandu</h3>
        <DataTable
          :columns="columns"
          :rows="kmsData?.riwayat_pengukuran || []"
          :loading="loading"
          empty-title="Belum ada riwayat pengukuran"
          empty-description="Hasil penimbangan rutin di Posyandu akan tampil di sini."
        >
          <template #cell-tanggal_ukur="{ row }">{{ formatDate(row.tanggal_ukur) }}</template>
          <template #cell-usia_bulan="{ row }">{{ row.usia_bulan }} bln</template>
          <template #cell-berat_badan_kg="{ row }"><span class="font-bold">{{ row.berat_badan_kg }} kg</span></template>
          <template #cell-tinggi_badan_cm="{ row }"><span class="font-bold">{{ row.tinggi_badan_cm }} cm</span></template>
          <template #cell-status_gizi_bb_u="{ row }">
            <StatusBadge :label="row.status_gizi_bb_u" :status="row.status_gizi_bb_u" />
          </template>
          <template #cell-status_gizi_tb_u="{ row }">
            <StatusBadge :label="row.status_gizi_tb_u" :status="row.status_gizi_tb_u" />
          </template>
          <template #cell-status_gizi_bb_tb="{ row }">
            <StatusBadge :label="row.status_gizi_bb_tb" :status="row.status_gizi_bb_tb" />
          </template>
        </DataTable>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import SegmentedToggle from '@/components/common/SegmentedToggle.vue';
import DataTable from '@/components/common/DataTable.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import KmsChart from '@/components/charts/KmsChart.vue';
import { masterService } from '@/services/masterService';
import { measurementService } from '@/services/measurementService';
import { formatDate, calcAgeMonthsLabel } from '@/utils/formatters';

const route = useRoute();
const balitaList = ref([]);
const selectedBalitaUuid = ref('');
const chartMode = ref('bb');
const kmsData = ref(null);
const loading = ref(false);

const columns = [
  { key: 'tanggal_ukur', label: 'Tanggal Ukur' },
  { key: 'usia_bulan', label: 'Usia' },
  { key: 'berat_badan_kg', label: 'Berat Badan' },
  { key: 'tinggi_badan_cm', label: 'Tinggi Badan' },
  { key: 'status_gizi_bb_u', label: 'BB/U' },
  { key: 'status_gizi_tb_u', label: 'TB/U (Stunting)' },
  { key: 'status_gizi_bb_tb', label: 'BB/TB (Wasting)' }
];

async function fetchKms() {
  if (!selectedBalitaUuid.value) return;
  loading.value = true;
  try {
    const res = await measurementService.getKmsHistory(selectedBalitaUuid.value);
    kmsData.value = res.data;
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  const res = await masterService.listBalita();
  balitaList.value = res.data || [];
  if (balitaList.value.length > 0) {
    selectedBalitaUuid.value = route.query.balita || balitaList.value[0].uuid;
    await fetchKms();
  }
});
</script>

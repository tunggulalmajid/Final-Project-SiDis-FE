<template>
  <DashboardLayout title="Rekapitulasi Laporan Wilayah">
    <div class="space-y-6">
      <!-- Filter Bar -->
      <BaseCard bordered>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <BaseSelect
            v-model="filters.posyandu_uuid"
            label="Unit Posyandu"
            :options="posyanduOptions"
          />
          <BaseInput v-model="filters.start_date" type="date" label="Dari Tanggal" />
          <BaseInput v-model="filters.end_date" type="date" label="Sampai Tanggal" />
          <BaseButton @click="fetchSummary" :loading="loading">Terapkan Filter</BaseButton>
        </div>
      </BaseCard>

      <!-- Summary KPI Cards -->
      <div v-if="report?.ringkasan" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Total Balita</p>
          <p class="text-3xl font-extrabold text-midnight-harbor mt-1">{{ report.ringkasan.total_balita }}</p>
        </BaseCard>
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Balita Ditimbang</p>
          <p class="text-3xl font-extrabold text-active-teal mt-1">{{ report.ringkasan.balita_ditimbang }}</p>
        </BaseCard>
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Indikasi Stunting</p>
          <p class="text-3xl font-extrabold text-midnight-harbor mt-1">
            {{ (report.ringkasan.distribusi_tb_u?.pendek || 0) + (report.ringkasan.distribusi_tb_u?.sangat_pendek || 0) }}
          </p>
        </BaseCard>
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Total Konsultasi</p>
          <p class="text-3xl font-extrabold text-signal-blue mt-1">{{ report.ringkasan.konsultasi?.total || 0 }}</p>
        </BaseCard>
      </div>

      <!-- Per-Posyandu Breakdown -->
      <div>
        <h2 class="text-lg font-bold text-midnight-harbor mb-3">Rincian per Unit Posyandu</h2>
        <DataTable
          :columns="columns"
          :rows="report?.per_posyandu || []"
          :loading="loading"
          empty-title="Belum ada data agregasi"
          empty-description="Data akan muncul setelah pencatatan balita dan penimbangan dilakukan."
        />
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseSelect from '@/components/common/BaseSelect.vue';
import DataTable from '@/components/common/DataTable.vue';
import { masterService } from '@/services/masterService';
import { consultationService } from '@/services/consultationService';

const report = ref(null);
const posyanduList = ref([]);
const posyanduOptions = computed(() => [
  { label: 'Semua Posyandu', value: '' },
  ...posyanduList.value.map((py) => ({ label: py.nama_posyandu, value: py.uuid }))
]);
const loading = ref(false);

const filters = reactive({
  posyandu_uuid: '',
  start_date: '',
  end_date: ''
});

const columns = [
  { key: 'nama_posyandu', label: 'Nama Posyandu' },
  { key: 'desa_kelurahan', label: 'Desa / Kelurahan' },
  { key: 'nama_puskesmas', label: 'Puskesmas' },
  { key: 'total_balita', label: 'Total Balita' },
  { key: 'balita_ditimbang', label: 'Ditimbang' },
  { key: 'indikasi_stunting', label: 'Indikasi Stunting' }
];

async function fetchSummary() {
  loading.value = true;
  try {
    const params = {};
    if (filters.posyandu_uuid) params.posyandu_uuid = filters.posyandu_uuid;
    if (filters.start_date) params.start_date = filters.start_date;
    if (filters.end_date) params.end_date = filters.end_date;
    const res = await consultationService.getRegionalSummary(params);
    report.value = res.data;
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  try {
    const pyRes = await masterService.listPosyandu();
    posyanduList.value = pyRes.data || [];
  } catch {}
  await fetchSummary();
});
</script>

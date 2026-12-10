<template>
  <DashboardLayout title="Kalkulator Status Gizi Mandiri">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left Form -->
      <div class="lg:col-span-5">
        <BaseCard>
          <h2 class="text-xl font-bold text-midnight-harbor mb-1">Cek Status Gizi Anak</h2>
          <p class="text-sm text-slate-channel mb-5">
            Simulasi mandiri tanpa mengubah data pengukuran resmi Posyandu.
          </p>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <BaseSelect
              v-if="balitaList.length > 0"
              v-model="form.balita_uuid"
              label="Tautkan Profil Anak (Opsional)"
              :options="balitaOptions"
              @change="onSelectBalita"
            />

            <div>
              <label class="block text-sm font-semibold text-midnight-harbor mb-2">Jenis Kelamin</label>
              <SegmentedToggle
                v-model="form.jenis_kelamin"
                :disabled="Boolean(form.balita_uuid)"
                :options="[
                  { label: 'Laki-laki', value: 'L' },
                  { label: 'Perempuan', value: 'P' }
                ]"
              />
            </div>

            <BaseInput
              v-model="form.tanggal_lahir"
              type="date"
              label="Tanggal Lahir"
              :disabled="Boolean(form.balita_uuid)"
              :hint="form.balita_uuid ? 'Mengikuti tanggal lahir anak terpilih.' : ''"
              required
            />
            <BaseInput v-model="form.berat_badan_kg" type="number" step="0.1" label="Berat Badan" unit="kg" required />
            <BaseInput v-model="form.tinggi_badan_cm" type="number" step="0.1" label="Tinggi Badan" unit="cm" required />

            <BaseButton type="submit" block :loading="loading">
              <Calculator class="w-4 h-4" />
              <span>Hitung &amp; Simpan Simulasi</span>
            </BaseButton>
          </form>
        </BaseCard>
      </div>

      <!-- Right Results + History -->
      <div class="lg:col-span-7 space-y-6">
        <BaseCard v-if="result">
          <div class="flex items-center justify-between pb-4 border-b border-sea-fog">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Hasil Kalkulasi</p>
              <h3 class="text-2xl font-extrabold text-midnight-harbor">Usia {{ result.usia_bulan }} Bulan</h3>
            </div>
            <StatusBadge
              :label="result.is_alert ? 'Perlu Konsultasi' : 'Normal / Baik'"
              :variant="result.is_alert ? 'attention' : 'healthy'"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <div class="p-4 rounded-2xl bg-ice-tint/70">
              <p class="text-xs font-semibold text-slate-channel">BB/U</p>
              <p class="text-xl font-extrabold text-midnight-harbor mt-1">{{ result.z_score_bb_u }} SD</p>
              <StatusBadge class="mt-2" :label="result.status_gizi_bb_u" :status="result.status_gizi_bb_u" />
            </div>
            <div class="p-4 rounded-2xl bg-ice-tint/70">
              <p class="text-xs font-semibold text-slate-channel">TB/U</p>
              <p class="text-xl font-extrabold text-midnight-harbor mt-1">{{ result.z_score_tb_u }} SD</p>
              <StatusBadge class="mt-2" :label="result.status_gizi_tb_u" :status="result.status_gizi_tb_u" />
            </div>
            <div class="p-4 rounded-2xl bg-ice-tint/70">
              <p class="text-xs font-semibold text-slate-channel">BB/TB</p>
              <p class="text-xl font-extrabold text-midnight-harbor mt-1">{{ result.z_score_bb_tb }} SD</p>
              <StatusBadge class="mt-2" :label="result.status_gizi_bb_tb" :status="result.status_gizi_bb_tb" />
            </div>
          </div>
        </BaseCard>

        <div>
          <h3 class="text-lg font-bold text-midnight-harbor mb-3">Riwayat Simulasi Sebelumnya</h3>
          <DataTable
            :columns="simColumns"
            :rows="simulations"
            server-side
            :current-page="currentPage"
            :total-items="totalItems"
            :page-size="pageSize"
            @page-change="fetchSimulations"
            empty-title="Belum ada riwayat simulasi"
            empty-description="Hasil pengecekan mandiri Anda akan tersimpan di sini."
          >
            <template #cell-nama_balita="{ row }">
              <span class="font-semibold text-midnight-harbor">
                {{ row.nama_balita || 'Simulasi Umum' }}
              </span>
            </template>
            <template #cell-tanggal_simulasi="{ row }">{{ formatDate(row.tanggal_simulasi) }}</template>
            <template #cell-usia_bulan="{ row }">{{ row.usia_bulan }} bln</template>
            <template #cell-hasil_status_tb_u="{ row }">
              <StatusBadge :label="row.hasil_status_tb_u" :status="row.hasil_status_tb_u" />
            </template>
            <template #cell-hasil_status_bb_tb="{ row }">
              <StatusBadge :label="row.hasil_status_bb_tb" :status="row.hasil_status_bb_tb" />
            </template>
          </DataTable>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { Calculator } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseSelect from '@/components/common/BaseSelect.vue';
import SegmentedToggle from '@/components/common/SegmentedToggle.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import DataTable from '@/components/common/DataTable.vue';
import { masterService } from '@/services/masterService';
import { measurementService } from '@/services/measurementService';
import { useToastStore } from '@/stores/toastStore';
import { formatDate } from '@/utils/formatters';

const toast = useToastStore();
const balitaList = ref([]);
const balitaOptions = computed(() => [
  { label: 'Simulasi Umum', value: '' },
  ...balitaList.value.map((b) => ({ label: b.nama_balita, value: b.uuid }))
]);
const simulations = ref([]);
const result = ref(null);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = 10;
const totalItems = ref(0);

const form = reactive({
  balita_uuid: '',
  jenis_kelamin: 'L',
  tanggal_lahir: '2025-01-15',
  berat_badan_kg: 10.5,
  tinggi_badan_cm: 81.0
});

const simColumns = [
  { key: 'nama_balita', label: 'Nama / Jenis' },
  { key: 'tanggal_simulasi', label: 'Tanggal' },
  { key: 'usia_bulan', label: 'Usia' },
  { key: 'berat_badan_kg', label: 'BB (kg)' },
  { key: 'tinggi_badan_cm', label: 'TB (cm)' },
  { key: 'hasil_status_tb_u', label: 'TB/U' },
  { key: 'hasil_status_bb_tb', label: 'BB/TB' }
];

function onSelectBalita() {
  const b = balitaList.value.find((item) => item.uuid === form.balita_uuid);
  if (b) {
    form.jenis_kelamin = b.jenis_kelamin;
    form.tanggal_lahir = b.tanggal_lahir;
  }
}

async function fetchSimulations(page = currentPage.value) {
  currentPage.value = page;
  try {
    const res = await measurementService.listSimulations({ page, limit: pageSize });
    simulations.value = res.data || [];
    totalItems.value = res.meta?.total ?? simulations.value.length;
  } catch {
    simulations.value = [];
  }
}

async function handleSubmit() {
  loading.value = true;
  try {
    const res = await measurementService.calculateNutrition({
      ...form,
      balita_uuid: form.balita_uuid || null,
      simpan_riwayat: true
    });
    result.value = res.data?.kalkulasi || null;
    toast.success('Simulasi status gizi berhasil dihitung.');
    await fetchSimulations();
  } catch (err) {
    toast.error(err.message || 'Gagal menghitung status gizi.');
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  try {
    const bRes = await masterService.listBalita();
    balitaList.value = bRes.data || [];
  } catch {}
  await fetchSimulations();
});
</script>

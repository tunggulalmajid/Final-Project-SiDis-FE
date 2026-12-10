<template>
  <DashboardLayout title="Antrean & Tindak Lanjut Konsultasi">
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div class="w-full sm:w-80">
          <BaseInput
            v-model="search"
            placeholder="Cari kode tiket atau nama balita..."
            @keyup.enter="fetchConsultations(1)"
          >
            <template #prefix>
              <Search class="w-4 h-4 text-pale-steel" />
            </template>
          </BaseInput>
        </div>
        <div class="w-full sm:w-60">
          <BaseSelect
            v-model="filterStatus"
            placeholder="Semua Status"
            :options="statusFilterOptions"
            :searchable="false"
            @change="fetchConsultations(1)"
          />
        </div>
      </div>

      <DataTable
        :columns="columns"
        :rows="consultations"
        :loading="loading"
        server-side
        :current-page="currentPage"
        :total-items="totalItems"
        :page-size="pageSize"
        @page-change="fetchConsultations"
        empty-title="Belum ada tiket konsultasi"
        empty-description="Tiket konsultasi yang masuk akan muncul di sini."
      >
        <template #cell-kode_tiket="{ row }">
          <div>
            <p class="font-bold text-signal-blue">{{ row.kode_tiket }}</p>
            <p class="text-xs text-pale-steel">v{{ row.version }} · {{ row.peran_pengaju }}</p>
          </div>
        </template>
        <template #cell-nama_balita="{ row }">
          <div>
            <p class="font-bold text-midnight-harbor">{{ row.nama_balita }}</p>
            <p class="text-xs text-slate-channel">{{ row.nama_posyandu }}</p>
          </div>
        </template>
        <template #cell-gizi_terakhir="{ row }">
          <div v-if="row.pengukuran_terakhir_uuid" class="text-xs space-y-1">
            <p class="font-semibold">{{ row.berat_badan_kg }} kg / {{ row.tinggi_badan_cm }} cm</p>
            <StatusBadge :label="row.status_gizi_tb_u" :status="row.status_gizi_tb_u" />
          </div>
          <span v-else class="text-xs text-pale-steel">Belum ada ukur</span>
        </template>
        <template #cell-status_tiket="{ row }">
          <StatusBadge :label="row.status_tiket" :status="row.status_tiket" />
        </template>
        <template #cell-actions="{ row }">
          <div class="flex flex-wrap gap-2">
            <BaseButton
              v-if="row.status_tiket === 'menunggu_konfirmasi'"
              size="sm"
              @click="openConfirm(row)"
            >
              Konfirmasi
            </BaseButton>
            <BaseButton
              v-if="row.status_tiket === 'menunggu_konfirmasi'"
              size="sm"
              variant="outline"
              @click="handleReject(row)"
            >
              Tolak
            </BaseButton>
            <BaseButton
              v-if="row.status_tiket === 'dikonfirmasi'"
              size="sm"
              @click="openFollowUp(row)"
            >
              Tindak Lanjut
            </BaseButton>
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Confirm Modal (Optimistic Locking) -->
    <BaseModal :open="confirmModal" title="Konfirmasi & Jadwalkan Konsultasi" @close="confirmModal = false">
      <form @submit.prevent="submitConfirm" class="space-y-4">
        <div class="p-3 rounded-2xl bg-ice-tint text-xs text-midnight-harbor">
          Tiket: <strong>{{ activeTicket?.kode_tiket }}</strong> (Versi Lock: <strong>v{{ activeTicket?.version }}</strong>)
        </div>

        <BaseInput v-model="confirmForm.jadwal_konsultasi" type="datetime-local" label="Jadwal Konsultasi" required />

        <div>
          <label class="block text-sm font-semibold text-midnight-harbor mb-2">Metode Konsultasi</label>
          <SegmentedToggle
            v-model="confirmForm.metode_konsultasi"
            :options="[
              { label: 'Daring', value: 'daring' },
              { label: 'Kunjungan Puskesmas', value: 'kunjungan_puskesmas' }
            ]"
          />
        </div>

        <BaseInput v-model="confirmForm.catatan_konfirmasi" label="Catatan Konfirmasi (Opsional)" />

        <div class="flex justify-end gap-2 pt-2">
          <BaseButton variant="outline" @click="confirmModal = false">Batal</BaseButton>
          <BaseButton type="submit" :loading="saving">Konfirmasi Tiket</BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- Medical Follow-Up Modal -->
    <BaseModal :open="followUpModal" title="Catat Tindak Lanjut Medis" @close="followUpModal = false">
      <form @submit.prevent="submitFollowUp" class="space-y-4">
        <div class="space-y-1.5">
          <label class="block text-sm font-semibold text-midnight-harbor">Diagnosis Ringkas *</label>
          <textarea
            v-model="followUpForm.diagnosis_ringkas"
            rows="3"
            required
            class="w-full bg-canvas-white border border-sea-fog rounded-card px-4 py-3 text-sm text-midnight-harbor"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-sm font-semibold text-midnight-harbor">Rekomendasi Intervensi *</label>
          <textarea
            v-model="followUpForm.rekomendasi_intervensi"
            rows="3"
            required
            class="w-full bg-canvas-white border border-sea-fog rounded-card px-4 py-3 text-sm text-midnight-harbor"
          />
        </div>

        <div class="flex flex-col gap-2 text-sm text-midnight-harbor">
          <label class="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" v-model="followUpForm.pemberian_pmt_pemulihan" class="w-4 h-4 accent-signal-blue" />
            <span>Pemberian PMT Pemulihan</span>
          </label>
          <label class="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" v-model="followUpForm.perlu_rujukan_rs" class="w-4 h-4 accent-signal-blue" />
            <span>Perlu Rujukan Rumah Sakit</span>
          </label>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <BaseButton variant="outline" @click="followUpModal = false">Batal</BaseButton>
          <BaseButton type="submit" :loading="saving">Selesaikan Konsultasi</BaseButton>
        </div>
      </form>
    </BaseModal>
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue';
import { Search } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseSelect from '@/components/common/BaseSelect.vue';
import DataTable from '@/components/common/DataTable.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import BaseModal from '@/components/common/BaseModal.vue';
import SegmentedToggle from '@/components/common/SegmentedToggle.vue';
import { consultationService } from '@/services/consultationService';
import { useToastStore } from '@/stores/toastStore';

const toast = useToastStore();
const consultations = ref([]);
const loading = ref(false);
const search = ref('');
const filterStatus = ref('');
const currentPage = ref(1);
const pageSize = 10;
const totalItems = ref(0);

const statusFilterOptions = [
  { label: 'Semua Status', value: '' },
  { label: 'Menunggu Konfirmasi', value: 'menunggu_konfirmasi' },
  { label: 'Dikonfirmasi', value: 'dikonfirmasi' },
  { label: 'Selesai', value: 'selesai' },
  { label: 'Ditolak', value: 'ditolak' }
];
const saving = ref(false);
const confirmModal = ref(false);
const followUpModal = ref(false);
const activeTicket = ref(null);

const confirmForm = reactive({
  jadwal_konsultasi: '',
  metode_konsultasi: 'daring',
  catatan_konfirmasi: ''
});

const followUpForm = reactive({
  diagnosis_ringkas: '',
  rekomendasi_intervensi: '',
  pemberian_pmt_pemulihan: false,
  perlu_rujukan_rs: false
});

const columns = [
  { key: 'kode_tiket', label: 'Tiket' },
  { key: 'nama_balita', label: 'Balita' },
  { key: 'keluhan_utama', label: 'Keluhan' },
  { key: 'gizi_terakhir', label: 'Pengukuran Terakhir' },
  { key: 'status_tiket', label: 'Status' },
  { key: 'actions', label: 'Aksi' }
];

async function fetchConsultations(page = currentPage.value) {
  loading.value = true;
  currentPage.value = page;
  try {
    const params = { page, limit: pageSize };
    if (search.value.trim()) params.q = search.value.trim();
    if (filterStatus.value) params.status = filterStatus.value;
    const res = await consultationService.listConsultations(params);
    consultations.value = res.data || [];
    totalItems.value = res.meta?.total ?? consultations.value.length;
  } finally {
    loading.value = false;
  }
}

watch(search, (val) => {
  if (!val) fetchConsultations(1);
});

function openConfirm(row) {
  activeTicket.value = row;
  confirmForm.jadwal_konsultasi = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
  confirmForm.metode_konsultasi = 'daring';
  confirmForm.catatan_konfirmasi = '';
  confirmModal.value = true;
}

async function submitConfirm() {
  saving.value = true;
  try {
    await consultationService.confirmConsultation(activeTicket.value.uuid, {
      version: activeTicket.value.version,
      jadwal_konsultasi: `${confirmForm.jadwal_konsultasi}:00Z`,
      metode_konsultasi: confirmForm.metode_konsultasi,
      catatan_konfirmasi: confirmForm.catatan_konfirmasi || null
    });
    toast.success('Tiket konsultasi berhasil dikonfirmasi.');
    confirmModal.value = false;
    await fetchConsultations();
  } catch (err) {
    toast.error(err.message || 'Gagal mengonfirmasi tiket.');
    if (err.status === 409) {
      confirmModal.value = false;
      await fetchConsultations();
    }
  } finally {
    saving.value = false;
  }
}

async function handleReject(row) {
  try {
    await consultationService.rejectConsultation(row.uuid, {
      catatan_konfirmasi: 'Ditolak oleh petugas Puskesmas.'
    });
    toast.info('Tiket konsultasi ditolak.');
    await fetchConsultations();
  } catch (err) {
    toast.error(err.message || 'Gagal menolak tiket.');
  }
}

function openFollowUp(row) {
  activeTicket.value = row;
  followUpForm.diagnosis_ringkas = '';
  followUpForm.rekomendasi_intervensi = '';
  followUpForm.pemberian_pmt_pemulihan = false;
  followUpForm.perlu_rujukan_rs = false;
  followUpModal.value = true;
}

async function submitFollowUp() {
  saving.value = true;
  try {
    await consultationService.recordFollowUp(activeTicket.value.uuid, followUpForm);
    toast.success('Tindak lanjut medis disimpan & tiket selesai.');
    followUpModal.value = false;
    await fetchConsultations();
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan tindak lanjut.');
  } finally {
    saving.value = false;
  }
}

onMounted(fetchConsultations);
</script>

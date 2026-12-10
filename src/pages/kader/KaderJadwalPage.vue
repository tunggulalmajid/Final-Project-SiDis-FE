<template>
  <DashboardLayout title="Jadwal Kegiatan Posyandu">
    <div class="space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div class="w-full sm:w-72">
            <BaseInput
              v-model="search"
              placeholder="Cari judul atau lokasi jadwal..."
              @keyup.enter="fetchSchedulesPage(1)"
            >
              <template #prefix>
                <Search class="w-4 h-4 text-pale-steel" />
              </template>
            </BaseInput>
          </div>
          <div v-if="auth.role === 'puskesmas' || auth.role === 'admin'" class="w-full sm:w-64">
            <BaseSelect
              v-model="filterPosyanduUuid"
              placeholder="Semua Posyandu"
              :options="filterPosyanduOptions"
              @change="fetchSchedulesPage(1)"
            />
          </div>
        </div>

        <BaseButton @click="openCreate">
          <Plus class="w-4 h-4" />
          <span>Buat Jadwal Baru</span>
        </BaseButton>
      </div>

      <DataTable
        :columns="columns"
        :rows="schedules"
        :loading="loading"
        server-side
        :current-page="currentPage"
        :total-items="totalItems"
        :page-size="pageSize"
        @page-change="fetchSchedulesPage"
        empty-title="Belum ada jadwal Posyandu"
        empty-description="Buat jadwal kegiatan baru untuk mengirimkan notifikasi otomatis ke orang tua."
      >
        <template #cell-tanggal_kegiatan="{ row }">
          {{ formatDate(row.tanggal_kegiatan) }}
        </template>
        <template #cell-waktu="{ row }">
          {{ row.waktu_mulai?.slice(0, 5) }} - {{ row.waktu_selesai?.slice(0, 5) }}
        </template>
        <template #cell-status="{ row }">
          <StatusBadge :label="row.status" :status="row.status" />
        </template>
        <template #cell-actions="{ row }">
          <select
            :value="row.status"
            @change="updateStatus(row.uuid, $event.target.value)"
            class="bg-canvas-white border border-sea-fog rounded-badge px-2.5 py-1 text-xs font-semibold text-midnight-harbor"
          >
            <option value="terjadwal">Terjadwal</option>
            <option value="berlangsung">Berlangsung</option>
            <option value="selesai">Selesai</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>
        </template>
      </DataTable>
    </div>

    <BaseModal :open="modalOpen" title="Buat Jadwal Kegiatan Posyandu" @close="modalOpen = false">
      <form @submit.prevent="handleCreate" class="space-y-4">
        <BaseSelect
          v-model="form.posyandu_uuid"
          label="Unit Posyandu"
          placeholder="Pilih Posyandu..."
          :options="posyanduOptions"
          required
        />

        <BaseInput v-model="form.judul_kegiatan" label="Judul Kegiatan" placeholder="Penimbangan Rutin & Vitamin A" required />
        <BaseInput v-model="form.tanggal_kegiatan" type="date" label="Tanggal Kegiatan" required />

        <div class="grid grid-cols-2 gap-3">
          <BaseInput v-model="form.waktu_mulai" type="time" label="Waktu Mulai" required />
          <BaseInput v-model="form.waktu_selesai" type="time" label="Waktu Selesai" required />
        </div>

        <BaseInput v-model="form.lokasi_detail" label="Lokasi Detail" placeholder="Balai RW 04" />

        <div class="flex justify-end gap-2 pt-2">
          <BaseButton variant="outline" @click="modalOpen = false">Batal</BaseButton>
          <BaseButton type="submit" :loading="saving">Publikasikan Jadwal</BaseButton>
        </div>
      </form>
    </BaseModal>
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { Plus, Search } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseSelect from '@/components/common/BaseSelect.vue';
import DataTable from '@/components/common/DataTable.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import BaseModal from '@/components/common/BaseModal.vue';
import { masterService } from '@/services/masterService';
import { measurementService } from '@/services/measurementService';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { formatDate } from '@/utils/formatters';

const auth = useAuthStore();
const toast = useToastStore();

const schedules = ref([]);
const posyanduList = ref([]);
const posyanduOptions = computed(() =>
  posyanduList.value.map((py) => ({ label: py.nama_posyandu, value: py.uuid }))
);
const filterPosyanduOptions = computed(() => [
  { label: 'Semua Posyandu', value: '' },
  ...posyanduOptions.value
]);
const loading = ref(false);
const saving = ref(false);
const modalOpen = ref(false);
const search = ref('');
const filterPosyanduUuid = ref('');
const currentPage = ref(1);
const pageSize = 10;
const totalItems = ref(0);

const form = reactive({
  posyandu_uuid: '',
  judul_kegiatan: '',
  tanggal_kegiatan: '',
  waktu_mulai: '08:00',
  waktu_selesai: '11:00',
  lokasi_detail: ''
});

const columns = [
  { key: 'judul_kegiatan', label: 'Kegiatan' },
  { key: 'nama_posyandu', label: 'Posyandu' },
  { key: 'tanggal_kegiatan', label: 'Tanggal' },
  { key: 'waktu', label: 'Waktu' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Ubah Status' }
];

async function fetchSchedulesPage(page = currentPage.value) {
  loading.value = true;
  currentPage.value = page;
  try {
    const params = { page, limit: pageSize };
    if (search.value.trim()) params.q = search.value.trim();
    if (filterPosyanduUuid.value) params.posyandu_uuid = filterPosyanduUuid.value;
    const sRes = await measurementService.listSchedules(params);
    schedules.value = sRes.data || [];
    totalItems.value = sRes.meta?.total ?? schedules.value.length;
  } finally {
    loading.value = false;
  }
}

watch(search, (val) => {
  if (!val) fetchSchedulesPage(1);
});

async function fetchAll() {
  loading.value = true;
  try {
    const [, pyRes] = await Promise.all([
      fetchSchedulesPage(1),
      masterService.listPosyandu()
    ]);
    posyanduList.value = pyRes.data || [];
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  form.posyandu_uuid = auth.user?.posyandu_uuid || posyanduList.value[0]?.uuid || '';
  form.judul_kegiatan = '';
  form.tanggal_kegiatan = '';
  form.lokasi_detail = '';
  modalOpen.value = true;
}

async function handleCreate() {
  saving.value = true;
  try {
    await measurementService.createSchedule({
      ...form,
      waktu_mulai: form.waktu_mulai.length === 5 ? `${form.waktu_mulai}:00` : form.waktu_mulai,
      waktu_selesai: form.waktu_selesai.length === 5 ? `${form.waktu_selesai}:00` : form.waktu_selesai
    });
    toast.success('Jadwal Posyandu dipublikasikan & notifikasi dikirim.');
    modalOpen.value = false;
    await fetchAll();
  } catch (err) {
    toast.error(err.message || 'Gagal membuat jadwal.');
  } finally {
    saving.value = false;
  }
}

async function updateStatus(uuid, status) {
  try {
    await measurementService.updateSchedule(uuid, { status });
    toast.success('Status jadwal diperbarui.');
    await fetchAll();
  } catch (err) {
    toast.error(err.message || 'Gagal mengubah status.');
  }
}

onMounted(fetchAll);
</script>

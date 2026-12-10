<template>
  <DashboardLayout title="Manajemen Unit Posyandu">
    <div class="space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div class="w-full sm:w-72">
            <BaseInput
              v-model="search"
              placeholder="Cari nama Posyandu atau desa..."
              @keyup.enter="fetchPosyanduPage(1)"
            >
              <template #prefix>
                <Search class="w-4 h-4 text-pale-steel" />
              </template>
            </BaseInput>
          </div>
          <div class="w-full sm:w-72">
            <BaseSelect
              v-model="filterPuskesmasUuid"
              placeholder="Semua Puskesmas"
              :options="filterPuskesmasOptions"
              @change="fetchPosyanduPage(1)"
            />
          </div>
        </div>

        <BaseButton @click="openCreate">
          <Plus class="w-4 h-4" />
          <span>Tambah Posyandu</span>
        </BaseButton>
      </div>

      <DataTable
        :columns="columns"
        :rows="rows"
        :loading="loading"
        server-side
        :current-page="currentPage"
        :total-items="totalItems"
        :page-size="pageSize"
        @page-change="fetchPosyanduPage"
      >
        <template #cell-status_aktif="{ row }">
          <StatusBadge :label="row.status_aktif ? 'Aktif' : 'Nonaktif'" :variant="row.status_aktif ? 'healthy' : 'attention'" />
        </template>
        <template #cell-actions="{ row }">
          <div class="flex gap-2">
            <BaseButton size="sm" variant="outline" @click="openEdit(row)">Edit</BaseButton>
            <BaseButton size="sm" variant="ghost" @click="handleDelete(row.uuid)">Hapus</BaseButton>
          </div>
        </template>
      </DataTable>
    </div>

    <BaseModal :open="modalOpen" :title="editingUuid ? 'Edit Posyandu' : 'Tambah Posyandu'" @close="modalOpen = false">
      <form @submit.prevent="handleSave" class="space-y-4">
        <BaseSelect
          v-model="form.puskesmas_uuid"
          label="Puskesmas Pembina"
          placeholder="Pilih Puskesmas..."
          :options="puskesmasOptions"
          required
          @change="onPuskesmasChange"
        />
        <BaseInput v-model="form.nama_posyandu" label="Nama Posyandu" required />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseSelect
            v-model="form.desa_kelurahan"
            label="Desa / Kelurahan"
            :placeholder="loadingDesa ? 'Memuat desa...' : 'Pilih Desa / Kelurahan...'"
            :options="desaOptions"
            :disabled="loadingDesa"
            required
          />
          <BaseInput v-model="form.rw" label="RW" placeholder="04" />
        </div>
        <BaseInput v-model="form.alamat" label="Alamat" required />
        <div class="flex justify-end gap-2 pt-2">
          <BaseButton variant="outline" @click="modalOpen = false">Batal</BaseButton>
          <BaseButton type="submit" :loading="saving">Simpan</BaseButton>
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
import { useToastStore } from '@/stores/toastStore';

const toast = useToastStore();
const rows = ref([]);
const puskesmasList = ref([]);
const desaList = ref([]);
const puskesmasOptions = computed(() =>
  puskesmasList.value.map((pk) => ({
    label: `${pk.nama_puskesmas} (Kec. ${pk.kecamatan})`,
    value: pk.uuid
  }))
);
const filterPuskesmasOptions = computed(() => [
  { label: 'Semua Puskesmas', value: '' },
  ...puskesmasOptions.value
]);
const desaOptions = computed(() =>
  desaList.value.map((d) => ({
    label: `${d.tipe} ${d.nama_desa_kelurahan}`,
    value: d.nama_desa_kelurahan
  }))
);
const loading = ref(false);
const loadingDesa = ref(false);
const saving = ref(false);
const modalOpen = ref(false);
const editingUuid = ref(null);
const search = ref('');
const filterPuskesmasUuid = ref('');
const currentPage = ref(1);
const pageSize = 10;
const totalItems = ref(0);

const form = reactive({
  puskesmas_uuid: '',
  nama_posyandu: '',
  desa_kelurahan: '',
  rw: '',
  alamat: ''
});

const columns = [
  { key: 'nama_posyandu', label: 'Nama Posyandu' },
  { key: 'nama_puskesmas', label: 'Puskesmas Pembina' },
  { key: 'desa_kelurahan', label: 'Desa/Kelurahan' },
  { key: 'rw', label: 'RW' },
  { key: 'status_aktif', label: 'Status' },
  { key: 'actions', label: 'Aksi' }
];

async function fetchPosyanduPage(page = currentPage.value) {
  loading.value = true;
  currentPage.value = page;
  try {
    const params = { page, limit: pageSize };
    if (search.value.trim()) params.q = search.value.trim();
    if (filterPuskesmasUuid.value) params.puskesmas_uuid = filterPuskesmasUuid.value;
    const pyRes = await masterService.listPosyandu(params);
    rows.value = pyRes.data || [];
    totalItems.value = pyRes.meta?.total ?? rows.value.length;
  } finally {
    loading.value = false;
  }
}

watch(search, (val) => {
  if (!val) fetchPosyanduPage(1);
});

async function fetchAll() {
  loading.value = true;
  try {
    const [, pkRes] = await Promise.all([
      fetchPosyanduPage(1),
      masterService.listPuskesmas()
    ]);
    puskesmasList.value = pkRes.data || [];
  } finally {
    loading.value = false;
  }
}

async function loadDesaForSelectedPuskesmas(keepCurrentDesa = false) {
  const selectedPk = puskesmasList.value.find((pk) => pk.uuid === form.puskesmas_uuid);
  if (!selectedPk) {
    desaList.value = [];
    return;
  }
  loadingDesa.value = true;
  try {
    const res = await masterService.listDesa({ kecamatan: selectedPk.kecamatan });
    desaList.value = res.data || [];
    if (!keepCurrentDesa || !desaList.value.some((d) => d.nama_desa_kelurahan === form.desa_kelurahan)) {
      form.desa_kelurahan = '';
    }
  } finally {
    loadingDesa.value = false;
  }
}

async function onPuskesmasChange() {
  await loadDesaForSelectedPuskesmas(false);
}

async function openCreate() {
  editingUuid.value = null;
  Object.assign(form, {
    puskesmas_uuid: puskesmasList.value[0]?.uuid || '',
    nama_posyandu: '',
    desa_kelurahan: '',
    rw: '',
    alamat: ''
  });
  modalOpen.value = true;
  await loadDesaForSelectedPuskesmas(false);
}

async function openEdit(row) {
  editingUuid.value = row.uuid;
  Object.assign(form, {
    puskesmas_uuid: row.puskesmas_uuid,
    nama_posyandu: row.nama_posyandu,
    desa_kelurahan: row.desa_kelurahan,
    rw: row.rw || '',
    alamat: row.alamat
  });
  modalOpen.value = true;
  await loadDesaForSelectedPuskesmas(true);
}

async function handleSave() {
  saving.value = true;
  try {
    if (editingUuid.value) {
      await masterService.updatePosyandu(editingUuid.value, form);
      toast.success('Data Posyandu diperbarui.');
    } else {
      await masterService.createPosyandu(form);
      toast.success('Posyandu berhasil ditambahkan.');
    }
    modalOpen.value = false;
    await fetchAll();
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan Posyandu.');
  } finally {
    saving.value = false;
  }
}

async function handleDelete(uuid) {
  if (!window.confirm('Hapus unit Posyandu ini?')) return;
  try {
    await masterService.deletePosyandu(uuid);
    toast.success('Posyandu dihapus.');
    await fetchAll();
  } catch (err) {
    toast.error(err.message || 'Gagal menghapus Posyandu.');
  }
}

onMounted(fetchAll);
</script>

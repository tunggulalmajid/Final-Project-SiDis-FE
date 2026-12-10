<template>
  <DashboardLayout title="Manajemen Data Puskesmas">
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="w-full sm:w-80">
          <BaseInput
            v-model="search"
            placeholder="Cari nama, kode, atau kecamatan..."
            @keyup.enter="fetchPuskesmasPage(1)"
          >
            <template #prefix>
              <Search class="w-4 h-4 text-pale-steel" />
            </template>
          </BaseInput>
        </div>

        <BaseButton @click="openCreate">
          <Plus class="w-4 h-4" />
          <span>Tambah Puskesmas</span>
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
        @page-change="fetchPuskesmasPage"
      >
        <template #cell-actions="{ row }">
          <div class="flex gap-2">
            <BaseButton size="sm" variant="outline" @click="openEdit(row)">Edit</BaseButton>
            <BaseButton size="sm" variant="ghost" @click="handleDelete(row.uuid)">Hapus</BaseButton>
          </div>
        </template>
      </DataTable>
    </div>

    <BaseModal :open="modalOpen" :title="editingUuid ? 'Edit Puskesmas' : 'Tambah Puskesmas'" @close="modalOpen = false">
      <form @submit.prevent="handleSave" class="space-y-4">
        <BaseInput v-model="form.kode_puskesmas" label="Kode Puskesmas" placeholder="PKM-JBR-02" required />
        <BaseInput v-model="form.nama_puskesmas" label="Nama Puskesmas" required />
        <BaseSelect
          v-model="form.kecamatan"
          label="Kecamatan (Kabupaten Jember)"
          placeholder="Pilih Kecamatan..."
          :options="kecamatanOptions"
          required
        />
        <BaseInput v-model="form.alamat" label="Alamat" required />
        <BaseInput v-model="form.no_telepon" label="No. Telepon" />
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
import BaseModal from '@/components/common/BaseModal.vue';
import { masterService } from '@/services/masterService';
import { useToastStore } from '@/stores/toastStore';

const toast = useToastStore();
const rows = ref([]);
const kecamatanList = ref([]);
const kecamatanOptions = computed(() =>
  kecamatanList.value.map((k) => ({ label: k.nama_kecamatan, value: k.nama_kecamatan }))
);
const loading = ref(false);
const saving = ref(false);
const modalOpen = ref(false);
const editingUuid = ref(null);
const search = ref('');
const currentPage = ref(1);
const pageSize = 10;
const totalItems = ref(0);

const form = reactive({
  kode_puskesmas: '',
  nama_puskesmas: '',
  kecamatan: '',
  alamat: '',
  no_telepon: ''
});

const columns = [
  { key: 'kode_puskesmas', label: 'Kode' },
  { key: 'nama_puskesmas', label: 'Nama Puskesmas' },
  { key: 'kecamatan', label: 'Kecamatan' },
  { key: 'no_telepon', label: 'Telepon' },
  { key: 'actions', label: 'Aksi' }
];

async function fetchPuskesmasPage(page = currentPage.value) {
  loading.value = true;
  currentPage.value = page;
  try {
    const params = { page, limit: pageSize };
    if (search.value.trim()) params.q = search.value.trim();
    const pkRes = await masterService.listPuskesmas(params);
    rows.value = pkRes.data || [];
    totalItems.value = pkRes.meta?.total ?? rows.value.length;
  } finally {
    loading.value = false;
  }
}

watch(search, (val) => {
  if (!val) fetchPuskesmasPage(1);
});

async function fetchAll() {
  loading.value = true;
  try {
    const [, kecRes] = await Promise.all([
      fetchPuskesmasPage(1),
      masterService.listKecamatan()
    ]);
    kecamatanList.value = kecRes.data || [];
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingUuid.value = null;
  Object.assign(form, { kode_puskesmas: '', nama_puskesmas: '', kecamatan: '', alamat: '', no_telepon: '' });
  modalOpen.value = true;
}

function openEdit(row) {
  editingUuid.value = row.uuid;
  Object.assign(form, {
    kode_puskesmas: row.kode_puskesmas,
    nama_puskesmas: row.nama_puskesmas,
    kecamatan: row.kecamatan,
    alamat: row.alamat,
    no_telepon: row.no_telepon || ''
  });
  modalOpen.value = true;
}

async function handleSave() {
  saving.value = true;
  try {
    if (editingUuid.value) {
      await masterService.updatePuskesmas(editingUuid.value, form);
      toast.success('Data Puskesmas diperbarui.');
    } else {
      await masterService.createPuskesmas(form);
      toast.success('Puskesmas berhasil ditambahkan.');
    }
    modalOpen.value = false;
    await fetchAll();
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan Puskesmas.');
  } finally {
    saving.value = false;
  }
}

async function handleDelete(uuid) {
  if (!window.confirm('Hapus data Puskesmas ini?')) return;
  try {
    await masterService.deletePuskesmas(uuid);
    toast.success('Puskesmas dihapus.');
    await fetchAll();
  } catch (err) {
    toast.error(err.message || 'Gagal menghapus Puskesmas.');
  }
}

onMounted(fetchAll);
</script>

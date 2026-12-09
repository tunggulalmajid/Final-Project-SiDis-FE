<template>
  <DashboardLayout title="Manajemen Data Puskesmas">
    <div class="space-y-5">
      <div class="flex justify-end">
        <BaseButton @click="openCreate">
          <Plus class="w-4 h-4" />
          <span>Tambah Puskesmas</span>
        </BaseButton>
      </div>

      <DataTable :columns="columns" :rows="rows" :loading="loading">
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
import { ref, reactive, computed, onMounted } from 'vue';
import { Plus } from 'lucide-vue-next';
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

async function fetchAll() {
  loading.value = true;
  try {
    const [pkRes, kecRes] = await Promise.all([
      masterService.listPuskesmas(),
      masterService.listKecamatan()
    ]);
    rows.value = pkRes.data || [];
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

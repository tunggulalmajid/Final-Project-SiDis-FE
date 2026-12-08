<template>
  <DashboardLayout title="Manajemen Identitas Balita">
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="w-full sm:w-80">
          <BaseInput v-model="search" placeholder="Cari nama balita atau orang tua...">
            <template #prefix>
              <Search class="w-4 h-4 text-pale-steel" />
            </template>
          </BaseInput>
        </div>

        <BaseButton @click="openCreate">
          <Plus class="w-4 h-4" />
          <span>Daftarkan Balita</span>
        </BaseButton>
      </div>

      <DataTable
        :columns="columns"
        :rows="filteredRows"
        :loading="loading"
        empty-title="Belum ada data balita"
        empty-description="Klik 'Daftarkan Balita' untuk menambahkan data balita baru."
      >
        <template #cell-nama_balita="{ row }">
          <div>
            <p class="font-bold text-midnight-harbor">{{ row.nama_balita }}</p>
            <p class="text-xs text-slate-channel">NIK: {{ row.nik_balita || '-' }}</p>
          </div>
        </template>
        <template #cell-jenis_kelamin="{ row }">
          {{ row.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan' }}
        </template>
        <template #cell-tanggal_lahir="{ row }">
          <div>
            <p>{{ formatDate(row.tanggal_lahir) }}</p>
            <p class="text-xs text-active-teal font-semibold">{{ calcAgeMonthsLabel(row.tanggal_lahir) }}</p>
          </div>
        </template>
        <template #cell-actions="{ row }">
          <div class="flex items-center gap-2">
            <RouterLink :to="{ path: '/masyarakat/kms', query: { balita: row.uuid } }">
              <BaseButton size="sm" variant="ghost">KMS</BaseButton>
            </RouterLink>
            <BaseButton size="sm" variant="outline" @click="openEdit(row)">Edit</BaseButton>
          </div>
        </template>
      </DataTable>
    </div>

    <BaseModal :open="modalOpen" :title="editingUuid ? 'Perbarui Profil Balita' : 'Daftarkan Balita Baru'" @close="modalOpen = false">
      <form @submit.prevent="handleSave" class="space-y-4">
        <div class="space-y-1.5">
          <label class="block text-sm font-semibold text-midnight-harbor">Orang Tua / Wali *</label>
          <select
            v-model="form.orang_tua_uuid"
            required
            class="w-full bg-canvas-white border border-sea-fog rounded-input px-4 py-3 text-sm text-midnight-harbor"
          >
            <option value="" disabled>Pilih akun orang tua...</option>
            <option v-for="p in parents" :key="p.uuid" :value="p.uuid">
              {{ p.nama_lengkap }} ({{ p.email }})
            </option>
          </select>
        </div>

        <div class="space-y-1.5">
          <label class="block text-sm font-semibold text-midnight-harbor">Unit Posyandu *</label>
          <select
            v-model="form.posyandu_uuid"
            required
            class="w-full bg-canvas-white border border-sea-fog rounded-input px-4 py-3 text-sm text-midnight-harbor"
          >
            <option v-for="py in posyanduList" :key="py.uuid" :value="py.uuid">
              {{ py.nama_posyandu }}
            </option>
          </select>
        </div>

        <BaseInput v-model="form.nama_balita" label="Nama Lengkap Balita" required />
        <BaseInput v-model="form.nik_balita" label="NIK Balita (Opsional)" placeholder="16 digit" />

        <div>
          <label class="block text-sm font-semibold text-midnight-harbor mb-2">Jenis Kelamin *</label>
          <SegmentedToggle
            v-model="form.jenis_kelamin"
            :options="[
              { label: 'Laki-laki', value: 'L' },
              { label: 'Perempuan', value: 'P' }
            ]"
          />
        </div>

        <BaseInput v-model="form.tanggal_lahir" type="date" label="Tanggal Lahir" required />

        <div class="grid grid-cols-2 gap-3">
          <BaseInput v-model="form.berat_lahir_kg" type="number" step="0.01" label="Berat Lahir" unit="kg" />
          <BaseInput v-model="form.panjang_lahir_cm" type="number" step="0.1" label="Panjang Lahir" unit="cm" />
        </div>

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
import { RouterLink } from 'vue-router';
import { Search, Plus } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import DataTable from '@/components/common/DataTable.vue';
import BaseModal from '@/components/common/BaseModal.vue';
import SegmentedToggle from '@/components/common/SegmentedToggle.vue';
import { masterService } from '@/services/masterService';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { formatDate, calcAgeMonthsLabel } from '@/utils/formatters';

const auth = useAuthStore();
const toast = useToastStore();

const rows = ref([]);
const parents = ref([]);
const posyanduList = ref([]);
const loading = ref(false);
const saving = ref(false);
const modalOpen = ref(false);
const editingUuid = ref(null);
const search = ref('');

const form = reactive({
  orang_tua_uuid: '',
  posyandu_uuid: '',
  nama_balita: '',
  nik_balita: '',
  jenis_kelamin: 'L',
  tanggal_lahir: '',
  berat_lahir_kg: 3.1,
  panjang_lahir_cm: 49.0
});

const columns = [
  { key: 'nama_balita', label: 'Nama Balita' },
  { key: 'jenis_kelamin', label: 'JK' },
  { key: 'tanggal_lahir', label: 'Tanggal Lahir & Usia' },
  { key: 'nama_orang_tua', label: 'Orang Tua / Wali' },
  { key: 'nama_posyandu', label: 'Posyandu' },
  { key: 'actions', label: 'Aksi' }
];

const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return rows.value;
  return rows.value.filter(
    (r) =>
      r.nama_balita?.toLowerCase().includes(q) ||
      r.nama_orang_tua?.toLowerCase().includes(q)
  );
});

async function fetchAll() {
  loading.value = true;
  try {
    const [bRes, uRes, pyRes] = await Promise.all([
      masterService.listBalita(),
      masterService.listUsers({ role: 'masyarakat' }),
      masterService.listPosyandu()
    ]);
    rows.value = bRes.data || [];
    parents.value = uRes.data || [];
    posyanduList.value = pyRes.data || [];
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingUuid.value = null;
  form.orang_tua_uuid = parents.value[0]?.uuid || '';
  form.posyandu_uuid = auth.user?.posyandu_uuid || posyanduList.value[0]?.uuid || '';
  form.nama_balita = '';
  form.nik_balita = '';
  form.jenis_kelamin = 'L';
  form.tanggal_lahir = '';
  form.berat_lahir_kg = 3.1;
  form.panjang_lahir_cm = 49.0;
  modalOpen.value = true;
}

function openEdit(row) {
  editingUuid.value = row.uuid;
  form.orang_tua_uuid = row.orang_tua_uuid;
  form.posyandu_uuid = row.posyandu_uuid;
  form.nama_balita = row.nama_balita;
  form.nik_balita = row.nik_balita || '';
  form.jenis_kelamin = row.jenis_kelamin;
  form.tanggal_lahir = row.tanggal_lahir;
  form.berat_lahir_kg = row.berat_lahir_kg ? Number(row.berat_lahir_kg) : '';
  form.panjang_lahir_cm = row.panjang_lahir_cm ? Number(row.panjang_lahir_cm) : '';
  modalOpen.value = true;
}

async function handleSave() {
  saving.value = true;
  try {
    const payload = {
      ...form,
      nik_balita: form.nik_balita || null,
      berat_lahir_kg: form.berat_lahir_kg ? Number(form.berat_lahir_kg) : null,
      panjang_lahir_cm: form.panjang_lahir_cm ? Number(form.panjang_lahir_cm) : null
    };
    if (editingUuid.value) {
      await masterService.updateBalita(editingUuid.value, payload);
      toast.success('Profil balita berhasil diperbarui.');
    } else {
      await masterService.createBalita(payload);
      toast.success('Balita baru berhasil didaftarkan.');
    }
    modalOpen.value = false;
    await fetchAll();
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan data balita.');
  } finally {
    saving.value = false;
  }
}

onMounted(fetchAll);
</script>

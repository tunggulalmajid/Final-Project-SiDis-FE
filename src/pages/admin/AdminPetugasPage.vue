<template>
  <DashboardLayout title="Manajemen Akun Petugas & Pengguna">
    <div class="space-y-5">
      <div class="flex justify-end">
        <BaseButton @click="openCreate">
          <Plus class="w-4 h-4" />
          <span>Tambah Akun Petugas</span>
        </BaseButton>
      </div>

      <DataTable :columns="columns" :rows="rows" :loading="loading">
        <template #cell-role="{ row }">
          <StatusBadge :label="formatRoleLabel(row.role)" variant="info" />
        </template>
        <template #cell-unit="{ row }">
          {{ row.nama_puskesmas || row.nama_posyandu || 'Global' }}
        </template>
      </DataTable>
    </div>

    <BaseModal :open="modalOpen" title="Buat Akun Petugas / Pengguna" @close="modalOpen = false">
      <form @submit.prevent="handleCreate" class="space-y-4">
        <BaseInput v-model="form.nama_lengkap" label="Nama Lengkap" required />
        <BaseInput v-model="form.email" type="email" label="Email" required />
        <BaseInput v-model="form.no_hp" label="No. HP" />
        <BaseInput v-model="form.password" type="password" label="Kata Sandi" placeholder="Minimal 8 karakter" required />

        <div class="space-y-1.5">
          <label class="block text-sm font-semibold text-midnight-harbor">Peran (Role) *</label>
          <select
            v-model="form.role"
            class="w-full bg-canvas-white border border-sea-fog rounded-input px-4 py-3 text-sm text-midnight-harbor"
          >
            <option value="kader">Kader Posyandu</option>
            <option value="puskesmas">Petugas Puskesmas</option>
            <option value="admin">Admin Sistem</option>
            <option value="masyarakat">Masyarakat</option>
          </select>
        </div>

        <div v-if="form.role === 'puskesmas'" class="space-y-1.5">
          <label class="block text-sm font-semibold text-midnight-harbor">Puskesmas Pembina</label>
          <select
            v-model="form.puskesmas_uuid"
            class="w-full bg-canvas-white border border-sea-fog rounded-input px-4 py-3 text-sm text-midnight-harbor"
          >
            <option value="">Pilih Puskesmas...</option>
            <option v-for="pk in puskesmasList" :key="pk.uuid" :value="pk.uuid">{{ pk.nama_puskesmas }}</option>
          </select>
        </div>

        <div v-if="form.role === 'kader' || form.role === 'masyarakat'" class="space-y-1.5">
          <label class="block text-sm font-semibold text-midnight-harbor">Unit Posyandu</label>
          <select
            v-model="form.posyandu_uuid"
            class="w-full bg-canvas-white border border-sea-fog rounded-input px-4 py-3 text-sm text-midnight-harbor"
          >
            <option value="">Pilih Posyandu...</option>
            <option v-for="py in posyanduList" :key="py.uuid" :value="py.uuid">{{ py.nama_posyandu }}</option>
          </select>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <BaseButton variant="outline" @click="modalOpen = false">Batal</BaseButton>
          <BaseButton type="submit" :loading="saving">Buat Akun</BaseButton>
        </div>
      </form>
    </BaseModal>
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { Plus } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import DataTable from '@/components/common/DataTable.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import BaseModal from '@/components/common/BaseModal.vue';
import { masterService } from '@/services/masterService';
import { useToastStore } from '@/stores/toastStore';
import { formatRoleLabel } from '@/utils/formatters';

const toast = useToastStore();
const rows = ref([]);
const puskesmasList = ref([]);
const posyanduList = ref([]);
const loading = ref(false);
const saving = ref(false);
const modalOpen = ref(false);

const form = reactive({
  nama_lengkap: '',
  email: '',
  no_hp: '',
  password: '',
  role: 'kader',
  puskesmas_uuid: '',
  posyandu_uuid: ''
});

const columns = [
  { key: 'nama_lengkap', label: 'Nama' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Peran' },
  { key: 'unit', label: 'Unit Penugasan' }
];

async function fetchAll() {
  loading.value = true;
  try {
    const [uRes, pkRes, pyRes] = await Promise.all([
      masterService.listUsers(),
      masterService.listPuskesmas(),
      masterService.listPosyandu()
    ]);
    rows.value = uRes.data || [];
    puskesmasList.value = pkRes.data || [];
    posyanduList.value = pyRes.data || [];
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  Object.assign(form, {
    nama_lengkap: '',
    email: '',
    no_hp: '',
    password: '',
    role: 'kader',
    puskesmas_uuid: '',
    posyandu_uuid: ''
  });
  modalOpen.value = true;
}

async function handleCreate() {
  saving.value = true;
  try {
    await masterService.createUser({
      ...form,
      puskesmas_uuid: form.role === 'puskesmas' && form.puskesmas_uuid ? form.puskesmas_uuid : null,
      posyandu_uuid: (form.role === 'kader' || form.role === 'masyarakat') && form.posyandu_uuid ? form.posyandu_uuid : null
    });
    toast.success('Akun petugas berhasil dibuat.');
    modalOpen.value = false;
    await fetchAll();
  } catch (err) {
    toast.error(err.message || 'Gagal membuat akun.');
  } finally {
    saving.value = false;
  }
}

onMounted(fetchAll);
</script>

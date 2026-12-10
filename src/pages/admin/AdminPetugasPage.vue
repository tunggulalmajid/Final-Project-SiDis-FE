<template>
  <DashboardLayout title="Manajemen Akun Petugas & Pengguna">
    <div class="space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div class="w-full sm:w-72">
            <BaseInput
              v-model="search"
              placeholder="Cari nama atau email akun..."
              @keyup.enter="fetchUsersPage(1)"
            >
              <template #prefix>
                <Search class="w-4 h-4 text-pale-steel" />
              </template>
            </BaseInput>
          </div>
          <div class="w-full sm:w-56">
            <BaseSelect
              v-model="filterRole"
              placeholder="Semua Peran"
              :options="filterRoleOptions"
              :searchable="false"
              @change="fetchUsersPage(1)"
            />
          </div>
        </div>

        <BaseButton @click="openCreate">
          <Plus class="w-4 h-4" />
          <span>Tambah Akun Petugas</span>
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
        @page-change="fetchUsersPage"
      >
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

        <BaseSelect
          v-model="form.role"
          label="Peran (Role)"
          :options="roleOptions"
          :searchable="false"
          required
        />

        <BaseSelect
          v-if="form.role === 'puskesmas'"
          v-model="form.puskesmas_uuid"
          label="Puskesmas Pembina"
          placeholder="Pilih Puskesmas..."
          :options="puskesmasOptions"
        />

        <BaseSelect
          v-if="form.role === 'kader' || form.role === 'masyarakat'"
          v-model="form.posyandu_uuid"
          label="Unit Posyandu"
          placeholder="Pilih Posyandu..."
          :options="posyanduOptions"
        />

        <div class="flex justify-end gap-2 pt-2">
          <BaseButton variant="outline" @click="modalOpen = false">Batal</BaseButton>
          <BaseButton type="submit" :loading="saving">Buat Akun</BaseButton>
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
import { formatRoleLabel } from '@/utils/formatters';

const toast = useToastStore();
const rows = ref([]);
const puskesmasList = ref([]);
const posyanduList = ref([]);
const roleOptions = [
  { label: 'Kader Posyandu', value: 'kader' },
  { label: 'Petugas Puskesmas', value: 'puskesmas' },
  { label: 'Admin Sistem', value: 'admin' },
  { label: 'Masyarakat', value: 'masyarakat' }
];
const filterRoleOptions = [
  { label: 'Semua Peran', value: '' },
  ...roleOptions
];
const puskesmasOptions = computed(() =>
  puskesmasList.value.map((pk) => ({ label: pk.nama_puskesmas, value: pk.uuid }))
);
const posyanduOptions = computed(() =>
  posyanduList.value.map((py) => ({ label: py.nama_posyandu, value: py.uuid }))
);
const loading = ref(false);
const saving = ref(false);
const modalOpen = ref(false);
const search = ref('');
const filterRole = ref('');
const currentPage = ref(1);
const pageSize = 10;
const totalItems = ref(0);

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

async function fetchUsersPage(page = currentPage.value) {
  loading.value = true;
  currentPage.value = page;
  try {
    const params = { page, limit: pageSize };
    if (search.value.trim()) params.q = search.value.trim();
    if (filterRole.value) params.role = filterRole.value;
    const uRes = await masterService.listUsers(params);
    rows.value = uRes.data || [];
    totalItems.value = uRes.meta?.total ?? rows.value.length;
  } finally {
    loading.value = false;
  }
}

watch(search, (val) => {
  if (!val) fetchUsersPage(1);
});

async function fetchAll() {
  loading.value = true;
  try {
    const [, pkRes, pyRes] = await Promise.all([
      fetchUsersPage(1),
      masterService.listPuskesmas(),
      masterService.listPosyandu()
    ]);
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

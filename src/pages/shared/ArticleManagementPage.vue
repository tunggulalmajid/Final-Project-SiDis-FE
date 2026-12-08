<template>
  <DashboardLayout title="Manajemen Artikel Edukasi">
    <div class="space-y-5">
      <div class="flex justify-end">
        <BaseButton @click="openCreate">
          <Plus class="w-4 h-4" />
          <span>Tulis Artikel Baru</span>
        </BaseButton>
      </div>

      <DataTable
        :columns="columns"
        :rows="articles"
        :loading="loading"
        empty-title="Belum ada artikel"
        empty-description="Buat artikel edukasi gizi dan kesehatan untuk masyarakat."
      >
        <template #cell-kategori="{ row }">
          {{ formatKategoriArtikel(row.kategori) }}
        </template>
        <template #cell-status_publikasi="{ row }">
          <StatusBadge :label="row.status_publikasi" :status="row.status_publikasi" />
        </template>
        <template #cell-actions="{ row }">
          <div class="flex gap-2">
            <BaseButton size="sm" variant="outline" @click="openEdit(row)">Edit</BaseButton>
            <BaseButton size="sm" variant="ghost" @click="handleDelete(row.uuid)">Hapus</BaseButton>
          </div>
        </template>
      </DataTable>
    </div>

    <BaseModal :open="modalOpen" :title="editingUuid ? 'Sunting Artikel' : 'Tulis Artikel Edukasi'" @close="modalOpen = false">
      <form @submit.prevent="handleSave" class="space-y-4">
        <BaseInput v-model="form.judul" label="Judul Artikel" required />

        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-midnight-harbor">Kategori</label>
            <select
              v-model="form.kategori"
              class="w-full bg-canvas-white border border-sea-fog rounded-input px-4 py-3 text-sm text-midnight-harbor"
            >
              <option value="gizi_balita">Gizi Balita</option>
              <option value="pencegahan_stunting">Pencegahan Stunting</option>
              <option value="imunisasi">Imunisasi</option>
              <option value="tumbuh_kembang">Tumbuh Kembang</option>
              <option value="kesehatan_ibu">Kesehatan Ibu</option>
            </select>
          </div>
          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-midnight-harbor">Status Publikasi</label>
            <select
              v-model="form.status_publikasi"
              class="w-full bg-canvas-white border border-sea-fog rounded-input px-4 py-3 text-sm text-midnight-harbor"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <BaseInput v-model="form.ringkasan" label="Ringkasan Singkat" />

        <div class="space-y-1.5">
          <label class="block text-sm font-semibold text-midnight-harbor">Konten Artikel *</label>
          <textarea
            v-model="form.konten"
            rows="6"
            required
            class="w-full bg-canvas-white border border-sea-fog rounded-card px-4 py-3 text-sm text-midnight-harbor"
          />
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <BaseButton variant="outline" @click="modalOpen = false">Batal</BaseButton>
          <BaseButton type="submit" :loading="saving">Simpan Artikel</BaseButton>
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
import { contentService } from '@/services/contentService';
import { useToastStore } from '@/stores/toastStore';
import { formatKategoriArtikel } from '@/utils/formatters';

const toast = useToastStore();
const articles = ref([]);
const loading = ref(false);
const saving = ref(false);
const modalOpen = ref(false);
const editingUuid = ref(null);

const form = reactive({
  judul: '',
  kategori: 'pencegahan_stunting',
  ringkasan: '',
  konten: '',
  status_publikasi: 'published'
});

const columns = [
  { key: 'judul', label: 'Judul' },
  { key: 'kategori', label: 'Kategori' },
  { key: 'nama_penulis', label: 'Penulis' },
  { key: 'status_publikasi', label: 'Status' },
  { key: 'actions', label: 'Aksi' }
];

async function fetchArticles() {
  loading.value = true;
  try {
    const res = await contentService.listArticles();
    articles.value = res.data || [];
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingUuid.value = null;
  form.judul = '';
  form.kategori = 'pencegahan_stunting';
  form.ringkasan = '';
  form.konten = '';
  form.status_publikasi = 'published';
  modalOpen.value = true;
}

async function openEdit(row) {
  editingUuid.value = row.uuid;
  try {
    const res = await contentService.getArticle(row.uuid);
    const detail = res.data;
    form.judul = detail.judul;
    form.kategori = detail.kategori;
    form.ringkasan = detail.ringkasan || '';
    form.konten = detail.konten || '';
    form.status_publikasi = detail.status_publikasi;
    modalOpen.value = true;
  } catch (err) {
    toast.error(err.message || 'Gagal memuat detail artikel.');
  }
}

async function handleSave() {
  saving.value = true;
  try {
    if (editingUuid.value) {
      await contentService.updateArticle(editingUuid.value, form);
      toast.success('Artikel diperbarui.');
    } else {
      await contentService.createArticle(form);
      toast.success('Artikel baru berhasil dibuat.');
    }
    modalOpen.value = false;
    await fetchArticles();
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan artikel.');
  } finally {
    saving.value = false;
  }
}

async function handleDelete(uuid) {
  if (!window.confirm('Hapus artikel ini?')) return;
  try {
    await contentService.deleteArticle(uuid);
    toast.success('Artikel dihapus.');
    await fetchArticles();
  } catch (err) {
    toast.error(err.message || 'Gagal menghapus artikel.');
  }
}

onMounted(fetchArticles);
</script>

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
        <template #cell-judul="{ row }">
          <div class="flex items-center gap-3">
            <img
              v-if="row.thumbnail_url"
              :src="resolveMediaUrl(row.thumbnail_url)"
              :alt="row.judul"
              class="w-12 h-12 rounded-badge object-cover border border-sea-fog shrink-0"
            />
            <div v-else class="w-12 h-12 rounded-badge bg-ice-tint flex items-center justify-center shrink-0">
              <ImageIcon class="w-5 h-5 text-signal-blue" />
            </div>
            <span class="font-semibold text-midnight-harbor line-clamp-2">{{ row.judul }}</span>
          </div>
        </template>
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

    <BaseModal
      :open="modalOpen"
      size="xl"
      :title="editingUuid ? 'Sunting Artikel' : 'Tulis Artikel Edukasi'"
      @close="modalOpen = false"
    >
      <form @submit.prevent="handleSave" class="space-y-4">
        <BaseInput v-model="form.judul" label="Judul Artikel" required />

        <!-- Upload Thumbnail Foto -->
        <div class="space-y-2">
          <label class="block text-sm font-semibold text-midnight-harbor">
            Foto Thumbnail Artikel
          </label>
          <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-card border border-sea-fog bg-ice-tint/40">
            <div class="w-36 h-24 rounded-badge overflow-hidden bg-canvas-white border border-sea-fog flex items-center justify-center shrink-0">
              <img
                v-if="form.thumbnail_url"
                :src="resolveMediaUrl(form.thumbnail_url)"
                alt="Preview Thumbnail"
                class="w-full h-full object-cover"
              />
              <ImageIcon v-else class="w-7 h-7 text-pale-steel" />
            </div>
            <div class="flex-1 space-y-2">
              <div class="flex flex-wrap items-center gap-2">
                <label class="inline-flex items-center gap-2 px-4 py-2 rounded-button bg-signal-blue text-canvas-white text-sm font-semibold cursor-pointer hover:shadow-md transition-all">
                  <Upload class="w-4 h-4" />
                  <span>{{ uploadingThumb ? 'Mengunggah...' : 'Pilih Foto Thumbnail' }}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    class="hidden"
                    :disabled="uploadingThumb"
                    @change="handleThumbnailUpload"
                  />
                </label>
                <BaseButton
                  v-if="form.thumbnail_url"
                  size="sm"
                  variant="outline"
                  @click="form.thumbnail_url = ''"
                >
                  <Trash2 class="w-4 h-4" />
                  <span>Hapus Foto</span>
                </BaseButton>
              </div>
              <p class="text-xs text-slate-channel">Format JPG, PNG, atau WEBP (maksimal 5 MB).</p>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          <label class="block text-sm font-semibold text-midnight-harbor">
            Konten Artikel <span class="text-signal-blue">*</span>
          </label>
          <TiptapEditor v-model="form.konten" />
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
import { Plus, Upload, Trash2, ImageIcon } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import DataTable from '@/components/common/DataTable.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import BaseModal from '@/components/common/BaseModal.vue';
import TiptapEditor from '@/components/common/TiptapEditor.vue';
import { contentService } from '@/services/contentService';
import { useToastStore } from '@/stores/toastStore';
import { formatKategoriArtikel, resolveMediaUrl } from '@/utils/formatters';

const toast = useToastStore();
const articles = ref([]);
const loading = ref(false);
const saving = ref(false);
const uploadingThumb = ref(false);
const modalOpen = ref(false);
const editingUuid = ref(null);

const form = reactive({
  judul: '',
  kategori: 'pencegahan_stunting',
  ringkasan: '',
  konten: '',
  thumbnail_url: '',
  status_publikasi: 'published'
});

const columns = [
  { key: 'judul', label: 'Artikel' },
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
  form.thumbnail_url = '';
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
    form.thumbnail_url = detail.thumbnail_url || '';
    form.status_publikasi = detail.status_publikasi;
    modalOpen.value = true;
  } catch (err) {
    toast.error(err.message || 'Gagal memuat detail artikel.');
  }
}

async function handleThumbnailUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  uploadingThumb.value = true;
  try {
    const res = await contentService.uploadThumbnail(file);
    form.thumbnail_url = res.data?.thumbnail_url || '';
    toast.success('Thumbnail berhasil diunggah.');
  } catch (err) {
    toast.error(err.message || 'Gagal mengunggah thumbnail.');
  } finally {
    uploadingThumb.value = false;
    event.target.value = '';
  }
}

async function handleSave() {
  const plainText = form.konten.replace(/<[^>]*>/g, '').trim();
  if (plainText.length < 10 && !form.konten.includes('<img') && !form.konten.includes('<iframe')) {
    toast.error('Konten artikel minimal 10 karakter.');
    return;
  }
  saving.value = true;
  try {
    const payload = {
      ...form,
      thumbnail_url: form.thumbnail_url || null
    };
    if (editingUuid.value) {
      await contentService.updateArticle(editingUuid.value, payload);
      toast.success('Artikel diperbarui.');
    } else {
      await contentService.createArticle(payload);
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

<template>
  <component :is="layoutComponent" title="Artikel Edukasi Kesehatan">
    <div :class="inDashboard ? '' : 'max-w-[1200px] mx-auto px-5 py-12'">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 class="text-2xl font-extrabold text-midnight-harbor">Artikel Edukasi Kesehatan</h2>
          <p class="text-sm text-slate-channel mt-1">Panduan gizi balita, imunisasi, dan pencegahan stunting.</p>
        </div>
        <div class="w-full md:w-80">
          <BaseInput v-model="search" placeholder="Cari judul artikel..." @keyup.enter="fetchArticles">
            <template #prefix>
              <Search class="w-4 h-4 text-pale-steel" />
            </template>
          </BaseInput>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 mb-8">
        <button
          v-for="cat in categories"
          :key="cat.value"
          type="button"
          @click="selectCategory(cat.value)"
          :class="[
            'px-4 py-2 rounded-pill text-xs font-semibold transition-colors cursor-pointer border',
            kategori === cat.value
              ? 'bg-ice-tint text-midnight-harbor border-signal-blue font-bold'
              : 'bg-canvas-white text-slate-channel border-sea-fog hover:bg-ice-tint/50'
          ]"
        >
          {{ cat.label }}
        </button>
      </div>

      <div v-if="loading" class="text-center py-12 text-slate-channel text-sm">Memuat artikel...</div>
      <div v-else-if="articles.length === 0">
        <BaseCard bordered>
          <EmptyState title="Artikel tidak ditemukan" description="Coba ubah kata kunci pencarian atau pilih kategori lain." />
        </BaseCard>
      </div>
      <div v-else class="space-y-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <RouterLink
            v-for="art in articles"
            :key="art.uuid"
            :to="`${basePath}/${art.slug || art.uuid}`"
            class="group bg-canvas-white rounded-card border border-sea-fog shadow-xl overflow-hidden flex flex-col transition-transform hover:-translate-y-0.5"
          >
            <div class="h-44 bg-ice-tint flex items-center justify-center overflow-hidden">
              <img
                v-if="art.thumbnail_url"
                :src="resolveMediaUrl(art.thumbnail_url)"
                :alt="art.judul"
                class="w-full h-full object-cover"
              />
              <BookOpen v-else class="w-10 h-10 text-signal-blue" />
            </div>
            <div class="p-5 flex-1 flex flex-col">
              <span class="self-start bg-ice-tint text-signal-blue text-xs font-semibold px-2.5 py-1 rounded-badge">
                {{ formatKategoriArtikel(art.kategori) }}
              </span>
              <h3 class="text-lg font-bold text-midnight-harbor mt-3 group-hover:text-signal-blue transition-colors">
                {{ art.judul }}
              </h3>
              <p class="text-sm text-slate-channel mt-2 line-clamp-2 flex-1">{{ art.ringkasan }}</p>
              <p class="text-xs text-pale-steel mt-4 pt-3 border-t border-sea-fog">
                {{ art.nama_penulis || 'Tim Kesehatan' }} · {{ formatDate(art.published_at || art.created_at) }}
              </p>
            </div>
          </RouterLink>
        </div>

        <div v-if="totalArticles > pageSize" class="rounded-card border border-sea-fog shadow-xl overflow-hidden">
          <BasePagination
            :current-page="currentPage"
            :total-items="totalArticles"
            :page-size="pageSize"
            @update:current-page="onPageChange"
          />
        </div>
      </div>
    </div>
  </component>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { Search, BookOpen } from 'lucide-vue-next';
import PublicLayout from '@/components/layouts/PublicLayout.vue';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import EmptyState from '@/components/common/EmptyState.vue';
import BasePagination from '@/components/common/BasePagination.vue';
import { contentService } from '@/services/contentService';
import { formatDate, formatKategoriArtikel, resolveMediaUrl } from '@/utils/formatters';

const route = useRoute();
const inDashboard = computed(() => Boolean(route.meta?.inDashboard));
const layoutComponent = computed(() => (inDashboard.value ? DashboardLayout : PublicLayout));
const basePath = computed(() => (inDashboard.value ? '/masyarakat/artikel' : '/artikel'));

const articles = ref([]);
const loading = ref(false);
const kategori = ref('');
const search = ref('');
const currentPage = ref(1);
const pageSize = 9;
const totalArticles = ref(0);

const categories = [
  { label: 'Semua', value: '' },
  { label: 'Gizi Balita', value: 'gizi_balita' },
  { label: 'Pencegahan Stunting', value: 'pencegahan_stunting' },
  { label: 'Imunisasi', value: 'imunisasi' },
  { label: 'Tumbuh Kembang', value: 'tumbuh_kembang' },
  { label: 'Kesehatan Ibu', value: 'kesehatan_ibu' }
];

async function fetchArticles(page = currentPage.value) {
  loading.value = true;
  currentPage.value = page;
  try {
    const params = { page, limit: pageSize };
    if (kategori.value) params.kategori = kategori.value;
    if (search.value.trim()) params.q = search.value.trim();
    const res = await contentService.listArticles(params);
    articles.value = res.data || [];
    totalArticles.value = res.meta?.total ?? articles.value.length;
  } finally {
    loading.value = false;
  }
}

function onPageChange(page) {
  fetchArticles(page);
}

function selectCategory(val) {
  kategori.value = val;
  fetchArticles(1);
}

watch(search, (val) => {
  if (!val) fetchArticles();
});

onMounted(fetchArticles);
</script>

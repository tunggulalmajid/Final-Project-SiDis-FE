<template>
  <component :is="layoutComponent" title="Baca Artikel Edukasi">
    <div :class="inDashboard ? 'max-w-3xl' : 'max-w-3xl mx-auto px-5 py-12'">
      <RouterLink :to="backPath" class="inline-flex items-center gap-2 text-sm font-semibold text-signal-blue hover:underline mb-6">
        <ArrowLeft class="w-4 h-4" />
        <span>Kembali ke Daftar Artikel</span>
      </RouterLink>

      <BaseCard v-if="article">
        <div v-if="article.thumbnail_url" class="-mx-5 -mt-5 mb-6 overflow-hidden rounded-t-card border-b border-sea-fog">
          <img
            :src="resolveMediaUrl(article.thumbnail_url)"
            :alt="article.judul"
            class="w-full max-h-80 object-cover"
          />
        </div>

        <span class="inline-block bg-ice-tint text-signal-blue text-xs font-semibold px-3 py-1 rounded-badge">
          {{ formatKategoriArtikel(article.kategori) }}
        </span>
        <h1 class="text-3xl font-extrabold text-midnight-harbor mt-4 leading-tight">
          {{ article.judul }}
        </h1>
        <p class="text-sm text-slate-channel mt-3 pb-5 border-b border-sea-fog">
          Ditulis oleh <strong class="text-midnight-harbor">{{ article.nama_penulis || 'Tim Kesehatan' }}</strong>
          · {{ formatDate(article.published_at || article.created_at) }}
        </p>

        <div class="mt-6 article-prose" v-html="sanitizedContent" />
      </BaseCard>
      <BaseCard v-else-if="!loading" bordered>
        <EmptyState title="Artikel tidak ditemukan" description="Artikel mungkin telah diarsipkan atau tautan tidak valid." />
      </BaseCard>
    </div>
  </component>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { ArrowLeft } from 'lucide-vue-next';
import DOMPurify from 'dompurify';
import PublicLayout from '@/components/layouts/PublicLayout.vue';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import EmptyState from '@/components/common/EmptyState.vue';
import { contentService } from '@/services/contentService';
import { formatDate, formatKategoriArtikel, resolveMediaUrl } from '@/utils/formatters';

const route = useRoute();
const inDashboard = computed(() => Boolean(route.meta?.inDashboard));
const layoutComponent = computed(() => (inDashboard.value ? DashboardLayout : PublicLayout));
const backPath = computed(() => (inDashboard.value ? '/masyarakat/artikel' : '/artikel'));

const article = ref(null);
const loading = ref(true);

const sanitizedContent = computed(() => {
  const raw = article.value?.konten || '';
  if (!raw) return '';
  return DOMPurify.sanitize(raw, {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'src', 'width', 'height', 'data-youtube-video']
  });
});

onMounted(async () => {
  try {
    const res = await contentService.getArticle(route.params.slugOrUuid);
    article.value = res.data;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <PublicLayout>
    <!-- Hero Section -->
    <section
      class="py-16 lg:py-24 px-5 h-screen flex flex-col justify-center items-center"
    >
      <div class="max-w-[1200px] mx-auto text-center">
        <div class="mb-6">
          <SegmentedToggle
            v-model="audienceMode"
            :options="[
              { label: 'Untuk Orang Tua', value: 'parent' },
              { label: 'Untuk Tenaga Kesehatan', value: 'health' },
            ]"
          />
        </div>

        <h1
          class="text-4xl sm:text-5xl lg:text-[64px] font-extrabold text-midnight-harbor leading-[1.1] tracking-tight max-w-4xl mx-auto"
        >
          Pantau Tumbuh Kembang Anak Lebih Presisi
        </h1>

        <p
          class="mt-5 text-lg text-slate-channel max-w-2xl mx-auto leading-relaxed"
        >
          <template v-if="audienceMode === 'parent'">
            Cek status gizi balita secara instan mengacu standar WHO, pantau KMS
            digital, dan ajukan konsultasi langsung dengan Puskesmas.
          </template>
          <template v-else>
            Catat penimbangan Posyandu dengan kalkulasi Z-Score otomatis, kelola
            rujukan stunting, dan pantau rekapitulasi wilayah secara real-time.
          </template>
        </p>

        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a href="#kalkulator">
            <BaseButton size="lg">
              <Calculator class="w-5 h-5" />
              <span>Cek Status Gizi Sekarang</span>
            </BaseButton>
          </a>
          <RouterLink to="/register">
            <BaseButton variant="outline" size="lg">
              <span>Daftar Akun Orang Tua</span>
              <ArrowRight class="w-4 h-4" />
            </BaseButton>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Quick Nutrition Calculator Section -->
    <section id="kalkulator" class="scroll-mt-20 py-12 px-5 bg-ice-tint/40">
      <div class="max-w-[1200px] mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-6">
            <BaseCard>
              <div class="flex items-center gap-2.5 mb-2">
                <div
                  class="w-9 h-9 rounded-full bg-ice-tint flex items-center justify-center"
                >
                  <Scale class="w-5 h-5 text-signal-blue" />
                </div>
                <h2 class="text-2xl font-bold text-midnight-harbor">
                  Kalkulator Status Gizi Cepat
                </h2>
              </div>
              <p class="text-sm text-slate-channel mb-6">
                Masukkan jenis kelamin, tanggal lahir, berat badan, dan tinggi
                badan balita (0–60 bulan).
              </p>

              <form @submit.prevent="handleCalculate" class="space-y-4">
                <div>
                  <label
                    class="block text-sm font-semibold text-midnight-harbor mb-2"
                    >Jenis Kelamin</label
                  >
                  <SegmentedToggle
                    v-model="calcForm.jenis_kelamin"
                    :options="[
                      { label: 'Laki-laki', value: 'L' },
                      { label: 'Perempuan', value: 'P' },
                    ]"
                  />
                </div>

                <BaseInput
                  v-model="calcForm.tanggal_lahir"
                  type="date"
                  label="Tanggal Lahir Balita"
                  required
                />

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <BaseInput
                    v-model="calcForm.berat_badan_kg"
                    type="number"
                    step="0.1"
                    min="1"
                    max="50"
                    label="Berat Badan"
                    placeholder="Contoh: 10.5"
                    unit="kg"
                    required
                  />
                  <BaseInput
                    v-model="calcForm.tinggi_badan_cm"
                    type="number"
                    step="0.1"
                    min="30"
                    max="140"
                    label="Tinggi / Panjang Badan"
                    placeholder="Contoh: 82.0"
                    unit="cm"
                    required
                  />
                </div>

                <BaseButton type="submit" block :loading="calcLoading">
                  <Sparkles class="w-4 h-4" />
                  <span>Hitung Status Gizi</span>
                </BaseButton>
              </form>
            </BaseCard>
          </div>

          <div class="lg:col-span-6">
            <BaseCard v-if="calcResult">
              <div
                class="flex items-center justify-between pb-4 border-b border-sea-fog"
              >
                <div>
                  <p
                    class="text-xs font-semibold uppercase tracking-wider text-pale-steel"
                  >
                    Hasil Analisis Antropometri
                  </p>
                  <h3 class="text-2xl font-extrabold text-midnight-harbor mt-1">
                    Usia {{ calcResult.usia_bulan }} Bulan
                  </h3>
                </div>
                <StatusBadge
                  :label="
                    calcResult.is_alert
                      ? 'Perlu Pemantauan'
                      : 'Pertumbuhan Baik'
                  "
                  :variant="calcResult.is_alert ? 'attention' : 'healthy'"
                />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
                <div class="p-4 rounded-2xl bg-ice-tint/70">
                  <p class="text-xs font-semibold text-slate-channel">
                    BB / Umur
                  </p>
                  <p class="text-2xl font-extrabold text-midnight-harbor mt-1">
                    {{ calcResult.z_score_bb_u }} SD
                  </p>
                  <div class="mt-2">
                    <StatusBadge
                      :label="calcResult.status_gizi_bb_u"
                      :status="calcResult.status_gizi_bb_u"
                    />
                  </div>
                </div>

                <div class="p-4 rounded-2xl bg-ice-tint/70">
                  <p class="text-xs font-semibold text-slate-channel">
                    TB / Umur
                  </p>
                  <p class="text-2xl font-extrabold text-midnight-harbor mt-1">
                    {{ calcResult.z_score_tb_u }} SD
                  </p>
                  <div class="mt-2">
                    <StatusBadge
                      :label="calcResult.status_gizi_tb_u"
                      :status="calcResult.status_gizi_tb_u"
                    />
                  </div>
                </div>

                <div class="p-4 rounded-2xl bg-ice-tint/70">
                  <p class="text-xs font-semibold text-slate-channel">
                    BB / TB
                  </p>
                  <p class="text-2xl font-extrabold text-midnight-harbor mt-1">
                    {{ calcResult.z_score_bb_tb }} SD
                  </p>
                  <div class="mt-2">
                    <StatusBadge
                      :label="calcResult.status_gizi_bb_tb"
                      :status="calcResult.status_gizi_bb_tb"
                    />
                  </div>
                </div>
              </div>

              <div
                class="mt-5 pt-4 border-t border-sea-fog flex items-center justify-between gap-3 flex-wrap"
              >
                <p class="text-xs text-slate-channel">
                  Masuk ke akun orang tua untuk menyimpan riwayat &amp;
                  konsultasi ke Puskesmas.
                </p>
                <RouterLink to="/login">
                  <BaseButton variant="ghost" size="sm">
                    <span>Masuk &amp; Simpan</span>
                    <ArrowRight class="w-4 h-4" />
                  </BaseButton>
                </RouterLink>
              </div>
            </BaseCard>

            <BaseCard v-else tinted>
              <div class="py-8 text-center">
                <div
                  class="w-14 h-14 rounded-full bg-canvas-white flex items-center justify-center mx-auto mb-4 shadow-md"
                >
                  <Activity class="w-7 h-7 text-signal-blue" />
                </div>
                <h3 class="text-xl font-bold text-midnight-harbor">
                  Standar Permenkes No. 2/2020 &amp; WHO
                </h3>
                <p
                  class="text-sm text-slate-channel mt-2 max-w-md mx-auto leading-relaxed"
                >
                  Hasil kalkulasi akan menampilkan Z-Score dan klasifikasi untuk
                  tiga indeks utama: Berat Badan/Umur (BB/U), Tinggi Badan/Umur
                  (TB/U), dan Berat Badan/Tinggi Badan (BB/TB).
                </p>
              </div>
            </BaseCard>
          </div>
        </div>
      </div>
    </section>

    <!-- Latest Education Articles -->
    <section id="artikel" class="scroll-mt-20 py-16 px-5">
      <div class="max-w-[1200px] mx-auto">
        <div
          class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
        >
          <div>
            <h2 class="text-3xl font-extrabold text-midnight-harbor">
              Artikel Edukasi Terkini
            </h2>
            <p class="text-sm text-slate-channel mt-1">
              Informasi terkurasi seputar gizi seimbang, pencegahan stunting,
              dan tumbuh kembang anak.
            </p>
          </div>
          <RouterLink to="/artikel">
            <BaseButton variant="ghost" size="sm">
              <span>Lihat Semua Artikel</span>
              <ArrowRight class="w-4 h-4" />
            </BaseButton>
          </RouterLink>
        </div>

        <div class="flex flex-wrap gap-2 mb-6">
          <button
            v-for="cat in categories"
            :key="cat.value"
            type="button"
            @click="selectCategory(cat.value)"
            :class="[
              'px-4 py-2 rounded-pill text-xs font-semibold transition-colors cursor-pointer border',
              selectedCategory === cat.value
                ? 'bg-ice-tint text-midnight-harbor border-signal-blue font-bold'
                : 'bg-canvas-white text-slate-channel border-sea-fog hover:bg-ice-tint/50',
            ]"
          >
            {{ cat.label }}
          </button>
        </div>

        <div
          v-if="articles.length > 0"
          class="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <RouterLink
            v-for="art in articles.slice(0, 3)"
            :key="art.uuid"
            :to="`/artikel/${art.slug || art.uuid}`"
            class="group bg-canvas-white rounded-card border border-sea-fog shadow-xl overflow-hidden flex flex-col transition-transform hover:-translate-y-0.5"
          >
            <div
              class="h-44 bg-ice-tint flex items-center justify-center overflow-hidden"
            >
              <img
                v-if="art.thumbnail_url"
                :src="resolveMediaUrl(art.thumbnail_url)"
                :alt="art.judul"
                class="w-full h-full object-cover"
              />
              <BookOpen v-else class="w-10 h-10 text-signal-blue" />
            </div>
            <div class="p-5 flex-1 flex flex-col">
              <span
                class="self-start bg-ice-tint text-signal-blue text-xs font-semibold px-2.5 py-1 rounded-badge"
              >
                {{ formatKategoriArtikel(art.kategori) }}
              </span>
              <h3
                class="text-lg font-bold text-midnight-harbor mt-3 group-hover:text-signal-blue transition-colors line-clamp-2"
              >
                {{ art.judul }}
              </h3>
              <p class="text-sm text-slate-channel mt-2 line-clamp-2 flex-1">
                {{ art.ringkasan }}
              </p>
              <p
                class="text-xs text-pale-steel mt-4 pt-3 border-t border-sea-fog"
              >
                Oleh {{ art.nama_penulis || "Tim Kesehatan" }}
              </p>
            </div>
          </RouterLink>
        </div>
        <BaseCard v-else bordered>
          <EmptyState
            title="Artikel belum tersedia"
            description="Artikel edukasi yang dipublikasikan akan tampil di sini."
          />
        </BaseCard>
      </div>
    </section>

    <!-- Dark CTA Banner -->
    <section class="bg-banner-surface py-16 px-5">
      <div
        class="max-w-[1200px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-8"
      >
        <div class="max-w-2xl">
          <h2
            class="text-3xl lg:text-5xl font-extrabold text-banner-text leading-tight"
          >
            Mulai Pantau Tumbuh Kembang Anak Bersama Posyandu
          </h2>
          <p class="text-lg text-banner-subtext mt-4">
            Terhubung langsung dengan kader Posyandu dan tenaga medis Puskesmas
            di wilayah Anda.
          </p>
          <div class="mt-6 flex items-center gap-3">
            <div class="flex -space-x-2">
              <span
                class="w-8 h-8 rounded-full bg-signal-blue border-2 border-banner-surface flex items-center justify-center text-xs font-bold text-on-accent"
                >A</span
              >
              <span
                class="w-8 h-8 rounded-full bg-active-teal border-2 border-banner-surface flex items-center justify-center text-xs font-bold text-on-accent"
                >S</span
              >
              <span
                class="w-8 h-8 rounded-full bg-ice-tint border-2 border-banner-surface flex items-center justify-center text-xs font-bold text-midnight-harbor"
                >R</span
              >
            </div>
            <span class="text-sm text-banner-subtext font-semibold"
              >Terintegrasi untuk keluarga &amp; tenaga kesehatan</span
            >
          </div>
        </div>

        <RouterLink to="/register">
          <BaseButton size="lg">
            <span>Daftar Gratis Sekarang</span>
            <ArrowRight class="w-5 h-5" />
          </BaseButton>
        </RouterLink>
      </div>
    </section>
  </PublicLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { RouterLink } from "vue-router";
import {
  Calculator,
  ArrowRight,
  Scale,
  Sparkles,
  Activity,
  BookOpen,
} from "lucide-vue-next";
import PublicLayout from "@/components/layouts/PublicLayout.vue";
import BaseButton from "@/components/common/BaseButton.vue";
import BaseCard from "@/components/common/BaseCard.vue";
import BaseInput from "@/components/common/BaseInput.vue";
import SegmentedToggle from "@/components/common/SegmentedToggle.vue";
import StatusBadge from "@/components/common/StatusBadge.vue";
import EmptyState from "@/components/common/EmptyState.vue";
import { measurementService } from "@/services/measurementService";
import { contentService } from "@/services/contentService";
import { useToastStore } from "@/stores/toastStore";
import { formatKategoriArtikel, resolveMediaUrl } from "@/utils/formatters";

const toast = useToastStore();
const audienceMode = ref("parent");
const calcLoading = ref(false);
const calcResult = ref(null);
const articles = ref([]);
const selectedCategory = ref("");

const categories = [
  { label: "Semua", value: "" },
  { label: "Gizi Balita", value: "gizi_balita" },
  { label: "Pencegahan Stunting", value: "pencegahan_stunting" },
  { label: "Imunisasi", value: "imunisasi" },
  { label: "Tumbuh Kembang", value: "tumbuh_kembang" },
];

const calcForm = reactive({
  jenis_kelamin: "L",
  tanggal_lahir: "2025-01-15",
  berat_badan_kg: 10.2,
  tinggi_badan_cm: 80.5,
});

async function handleCalculate() {
  calcLoading.value = true;
  try {
    const res = await measurementService.calculateNutrition({
      ...calcForm,
      simpan_riwayat: false,
    });
    calcResult.value = res.data?.kalkulasi || null;
  } catch (err) {
    toast.error(err.message || "Gagal menghitung status gizi.");
  } finally {
    calcLoading.value = false;
  }
}

async function fetchArticles() {
  try {
    const res = await contentService.listArticles(
      selectedCategory.value ? { kategori: selectedCategory.value } : {},
    );
    articles.value = res.data || [];
  } catch {
    articles.value = [];
  }
}

function selectCategory(val) {
  selectedCategory.value = val;
  fetchArticles();
}

onMounted(fetchArticles);
</script>

<template>
  <div class="min-h-screen flex flex-col bg-canvas-white text-midnight-harbor">
    <!-- Sticky Public Header -->
    <header class="sticky top-0 z-40 bg-canvas-white/95 backdrop-blur-sm border-b border-sea-fog">
      <div class="max-w-[1200px] mx-auto px-5 h-18 flex items-center justify-between gap-4">
        <RouterLink to="/" class="flex items-center gap-2 text-2xl font-extrabold text-signal-blue tracking-tight">
          <HeartPulse class="w-7 h-7 text-signal-blue" />
          <span>posyandu+</span>
        </RouterLink>

        <nav class="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-channel">
          <RouterLink to="/#kalkulator" class="hover:text-midnight-harbor transition-colors">
            Cek Status Gizi
          </RouterLink>
          <RouterLink to="/#artikel" class="hover:text-midnight-harbor transition-colors">
            Artikel Edukasi
          </RouterLink>
          <RouterLink v-if="!auth.isAuthenticated" to="/login" class="hover:text-midnight-harbor transition-colors">
            Masuk
          </RouterLink>
        </nav>

        <div class="flex items-center gap-3">
          <ThemeToggle />
          <RouterLink v-if="auth.isAuthenticated" :to="auth.getDashboardPath()">
            <BaseButton size="sm">
              <LayoutDashboard class="w-4 h-4" />
              <span>Buka Dasbor</span>
            </BaseButton>
          </RouterLink>
          <template v-else>
            <RouterLink to="/login" class="md:hidden text-sm font-semibold text-slate-channel px-3 py-2">
              Masuk
            </RouterLink>
            <RouterLink to="/register">
              <BaseButton size="sm">Daftar Sekarang</BaseButton>
            </RouterLink>
          </template>
        </div>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer 4 Kolom -->
    <footer class="bg-canvas-white border-t border-sea-fog py-14">
      <div class="max-w-[1200px] mx-auto px-5 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <div class="flex items-center gap-2 text-xl font-extrabold text-signal-blue">
            <HeartPulse class="w-6 h-6 text-signal-blue" />
            <span>posyandu+</span>
          </div>
          <p class="text-sm text-slate-channel mt-3 leading-relaxed">
            Platform terintegrasi pemantauan tumbuh kembang balita, KMS digital, dan konsultasi gizi Puskesmas.
          </p>
        </div>

        <div>
          <h4 class="text-sm font-bold text-midnight-harbor mb-3">Layanan Utama</h4>
          <ul class="space-y-2 text-sm text-slate-channel">
            <li><RouterLink to="/#kalkulator" class="hover:text-midnight-harbor">Kalkulator Gizi WHO</RouterLink></li>
            <li><RouterLink to="/artikel" class="hover:text-midnight-harbor">Artikel Edukasi</RouterLink></li>
            <li><RouterLink to="/login" class="hover:text-midnight-harbor">KMS Digital Balita</RouterLink></li>
          </ul>
        </div>

        <div>
          <h4 class="text-sm font-bold text-midnight-harbor mb-3">Peran Pengguna</h4>
          <ul class="space-y-2 text-sm text-slate-channel">
            <li>Orang Tua / Masyarakat</li>
            <li>Kader Posyandu</li>
            <li>Petugas Puskesmas</li>
            <li>Administrator Wilayah</li>
          </ul>
        </div>

        <div>
          <h4 class="text-sm font-bold text-midnight-harbor mb-3">Standar Rujukan</h4>
          <p class="text-sm text-slate-channel leading-relaxed">
            Kalkulasi Z-Score mengacu pada Standar Antropometri Anak Permenkes RI No. 2 Tahun 2020 &amp; WHO.
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router';
import { HeartPulse, LayoutDashboard } from 'lucide-vue-next';
import BaseButton from '@/components/common/BaseButton.vue';
import ThemeToggle from '@/components/common/ThemeToggle.vue';
import { useAuthStore } from '@/stores/authStore';

const auth = useAuthStore();
</script>

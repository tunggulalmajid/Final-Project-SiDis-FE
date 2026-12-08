<template>
  <DashboardLayout title="Dasbor Orang Tua">
    <div class="space-y-6">
      <!-- Jadwal Terdekat Highlight -->
      <BaseCard v-if="nextSchedule" tinted>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="w-11 h-11 rounded-2xl bg-canvas-white flex items-center justify-center shrink-0 shadow-md">
              <CalendarDays class="w-6 h-6 text-signal-blue" />
            </div>
            <div>
              <span class="text-xs font-semibold uppercase tracking-wider text-signal-blue">Jadwal Posyandu Terdekat</span>
              <h2 class="text-lg font-bold text-midnight-harbor mt-0.5">{{ nextSchedule.judul_kegiatan }}</h2>
              <p class="text-sm text-slate-channel">
                {{ formatDate(nextSchedule.tanggal_kegiatan) }} · {{ nextSchedule.waktu_mulai?.slice(0, 5) }} - {{ nextSchedule.waktu_selesai?.slice(0, 5) }}
                <span v-if="nextSchedule.lokasi_detail">· {{ nextSchedule.lokasi_detail }}</span>
              </p>
            </div>
          </div>
          <StatusBadge :label="nextSchedule.status" :status="nextSchedule.status" />
        </div>
      </BaseCard>

      <!-- Anak Tertaut -->
      <div>
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-bold text-midnight-harbor">Profil Anak Terdaftar</h2>
          <RouterLink to="/masyarakat/kalkulator-gizi">
            <BaseButton size="sm" variant="outline">
              <Calculator class="w-4 h-4" />
              <span>Cek Gizi Mandiri</span>
            </BaseButton>
          </RouterLink>
        </div>

        <div v-if="balitaList.length === 0">
          <BaseCard bordered>
            <EmptyState
              title="Belum ada data anak tertaut"
              description="Hubungi Kader Posyandu Anda untuk mendaftarkan profil balita dan menautkannya ke akun Anda."
            />
          </BaseCard>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <BaseCard v-for="b in balitaList" :key="b.uuid">
            <div class="flex items-center gap-3.5">
              <div class="w-10 h-10 rounded-full bg-ice-tint flex items-center justify-center text-sm font-bold text-midnight-harbor shrink-0">
                {{ getInitials(b.nama_balita) }}
              </div>
              <div class="min-w-0">
                <h3 class="text-base font-bold text-midnight-harbor truncate">{{ b.nama_balita }}</h3>
                <p class="text-sm text-slate-channel truncate">
                  {{ calcAgeMonthsLabel(b.tanggal_lahir) }} · {{ b.nama_posyandu }}
                </p>
              </div>
            </div>

            <div class="mt-5 pt-4 border-t border-sea-fog flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-active-teal">
                {{ b.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan' }}
              </span>
              <RouterLink
                :to="{ path: '/masyarakat/kms', query: { balita: b.uuid } }"
                class="inline-flex items-center gap-1 text-sm font-semibold text-signal-blue hover:underline"
              >
                <span>Lihat KMS</span>
                <ArrowRight class="w-4 h-4" />
              </RouterLink>
            </div>
          </BaseCard>
        </div>
      </div>

      <!-- Pintasan Cepat -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <BaseCard bordered>
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-bold text-midnight-harbor">Konsultasi Tumbuh Kembang</h3>
              <p class="text-sm text-slate-channel mt-1">Ajukan pertanyaan atau keluhan langsung ke Puskesmas.</p>
            </div>
            <RouterLink to="/masyarakat/konsultasi">
              <BaseButton size="sm">Ajukan</BaseButton>
            </RouterLink>
          </div>
        </BaseCard>

        <BaseCard bordered>
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-bold text-midnight-harbor">Artikel Edukasi Kesehatan</h3>
              <p class="text-sm text-slate-channel mt-1">Baca panduan MPASI, imunisasi, dan pencegahan stunting.</p>
            </div>
            <RouterLink to="/masyarakat/artikel">
              <BaseButton size="sm" variant="outline">Baca</BaseButton>
            </RouterLink>
          </div>
        </BaseCard>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { CalendarDays, Calculator, ArrowRight } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import EmptyState from '@/components/common/EmptyState.vue';
import { masterService } from '@/services/masterService';
import { measurementService } from '@/services/measurementService';
import { formatDate, calcAgeMonthsLabel, getInitials } from '@/utils/formatters';

const balitaList = ref([]);
const schedules = ref([]);

const nextSchedule = computed(() =>
  schedules.value.find((s) => s.status === 'terjadwal' || s.status === 'berlangsung') || schedules.value[0] || null
);

onMounted(async () => {
  try {
    const [bRes, sRes] = await Promise.all([
      masterService.listBalita(),
      measurementService.listSchedules()
    ]);
    balitaList.value = bRes.data || [];
    schedules.value = sRes.data || [];
  } catch {
    // Handled by interceptor
  }
});
</script>

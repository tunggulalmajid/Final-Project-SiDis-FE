<template>
  <DashboardLayout title="Dasbor Kader Posyandu">
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <BaseCard>
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Total Balita Binaan</p>
              <p class="text-[32px] font-extrabold text-midnight-harbor mt-1">{{ balitaList.length }}</p>
            </div>
            <div class="w-11 h-11 rounded-2xl bg-ice-tint flex items-center justify-center">
              <Baby class="w-6 h-6 text-signal-blue" />
            </div>
          </div>
        </BaseCard>

        <BaseCard>
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Jadwal Aktif</p>
              <p class="text-[32px] font-extrabold text-midnight-harbor mt-1">{{ activeSchedules.length }}</p>
            </div>
            <div class="w-11 h-11 rounded-2xl bg-ice-tint flex items-center justify-center">
              <CalendarDays class="w-6 h-6 text-active-teal" />
            </div>
          </div>
        </BaseCard>

        <BaseCard>
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Tiket Rujukan Aktif</p>
              <p class="text-[32px] font-extrabold text-midnight-harbor mt-1">{{ consultations.length }}</p>
            </div>
            <div class="w-11 h-11 rounded-2xl bg-ice-tint flex items-center justify-center">
              <MessageSquareHeart class="w-6 h-6 text-signal-blue" />
            </div>
          </div>
        </BaseCard>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <BaseCard bordered>
          <h3 class="text-lg font-bold text-midnight-harbor">Catat Pengukuran Antropometri</h3>
          <p class="text-sm text-slate-channel mt-1 mb-4">
            Input berat &amp; tinggi badan balita dengan kalkulasi status gizi WHO otomatis.
          </p>
          <RouterLink to="/kader/pengukuran">
            <BaseButton size="sm">
              <Ruler class="w-4 h-4" />
              <span>Mulai Catat Pengukuran</span>
            </BaseButton>
          </RouterLink>
        </BaseCard>

        <BaseCard bordered>
          <h3 class="text-lg font-bold text-midnight-harbor">Manajemen Data Balita</h3>
          <p class="text-sm text-slate-channel mt-1 mb-4">
            Daftarkan balita baru dan tautkan ke akun orang tua/wali.
          </p>
          <RouterLink to="/kader/balita">
            <BaseButton size="sm" variant="outline">
              <Baby class="w-4 h-4" />
              <span>Kelola Balita</span>
            </BaseButton>
          </RouterLink>
        </BaseCard>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { Baby, CalendarDays, MessageSquareHeart, Ruler } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import { masterService } from '@/services/masterService';
import { measurementService } from '@/services/measurementService';
import { consultationService } from '@/services/consultationService';

const balitaList = ref([]);
const schedules = ref([]);
const consultations = ref([]);

const activeSchedules = computed(() =>
  schedules.value.filter((s) => s.status === 'terjadwal' || s.status === 'berlangsung')
);

onMounted(async () => {
  try {
    const [b, s, c] = await Promise.all([
      masterService.listBalita(),
      measurementService.listSchedules(),
      consultationService.listConsultations()
    ]);
    balitaList.value = b.data || [];
    schedules.value = s.data || [];
    consultations.value = c.data || [];
  } catch {}
});
</script>

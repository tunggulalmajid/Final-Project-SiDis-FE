<template>
  <DashboardLayout title="Dasbor Administrator Sistem">
    <div class="space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Total Puskesmas</p>
          <p class="text-[32px] font-extrabold text-midnight-harbor mt-1">{{ counts.puskesmas }}</p>
        </BaseCard>
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Total Posyandu</p>
          <p class="text-[32px] font-extrabold text-signal-blue mt-1">{{ counts.posyandu }}</p>
        </BaseCard>
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Total Pengguna</p>
          <p class="text-[32px] font-extrabold text-midnight-harbor mt-1">{{ counts.users }}</p>
        </BaseCard>
        <BaseCard>
          <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Total Balita</p>
          <p class="text-[32px] font-extrabold text-active-teal mt-1">{{ counts.balita }}</p>
        </BaseCard>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <BaseCard bordered>
          <h3 class="text-base font-bold text-midnight-harbor">Master Puskesmas</h3>
          <p class="text-sm text-slate-channel mt-1 mb-4">Kelola data Puskesmas pembina per kecamatan.</p>
          <RouterLink to="/admin/puskesmas"><BaseButton size="sm">Kelola Puskesmas</BaseButton></RouterLink>
        </BaseCard>
        <BaseCard bordered>
          <h3 class="text-base font-bold text-midnight-harbor">Master Posyandu</h3>
          <p class="text-sm text-slate-channel mt-1 mb-4">Kelola unit Posyandu di tingkat desa/kelurahan.</p>
          <RouterLink to="/admin/posyandu"><BaseButton size="sm" variant="outline">Kelola Posyandu</BaseButton></RouterLink>
        </BaseCard>
        <BaseCard bordered>
          <h3 class="text-base font-bold text-midnight-harbor">Akun Petugas</h3>
          <p class="text-sm text-slate-channel mt-1 mb-4">Buat akun petugas Puskesmas, Kader, dan Admin.</p>
          <RouterLink to="/admin/petugas"><BaseButton size="sm" variant="outline">Kelola Petugas</BaseButton></RouterLink>
        </BaseCard>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { reactive, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import { masterService } from '@/services/masterService';

const counts = reactive({ puskesmas: 0, posyandu: 0, users: 0, balita: 0 });

onMounted(async () => {
  try {
    const [pk, py, u, b] = await Promise.all([
      masterService.listPuskesmas(),
      masterService.listPosyandu(),
      masterService.listUsers(),
      masterService.listBalita()
    ]);
    counts.puskesmas = pk.data?.length || 0;
    counts.posyandu = py.data?.length || 0;
    counts.users = u.data?.length || 0;
    counts.balita = b.data?.length || 0;
  } catch {}
});
</script>

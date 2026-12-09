<template>
  <div class="relative min-h-screen flex items-center justify-center bg-ice-tint/40 px-4 py-12">
    <div class="fixed top-5 right-5 z-20">
      <ThemeToggle />
    </div>
    <div class="w-full max-w-[480px] bg-canvas-white rounded-card border border-sea-fog shadow-xl p-8">
      <div class="text-center mb-7">
        <RouterLink to="/" class="inline-flex items-center gap-2 text-2xl font-extrabold text-signal-blue">
          <HeartPulse class="w-7 h-7 text-signal-blue" />
          <span>posyandu+</span>
        </RouterLink>
        <h1 class="text-2xl font-extrabold text-midnight-harbor mt-4">Daftar Akun Orang Tua</h1>
        <p class="text-sm text-slate-channel mt-1">
          Pantau KMS digital dan jadwal Posyandu anak Anda.
        </p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-4">
        <BaseInput v-model="form.nik" label="NIK (16 Digit)" placeholder="3509xxxxxxxxxxxx" required />
        <BaseInput v-model="form.nama_lengkap" label="Nama Lengkap" placeholder="Siti Aminah" required />
        <BaseInput v-model="form.email" type="email" label="Email" placeholder="ibu@example.com" required />
        <BaseInput v-model="form.no_hp" label="Nomor HP / WhatsApp" placeholder="081234567890" required />

        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label class="block text-sm font-semibold text-midnight-harbor">
              Unit Posyandu Terdekat <span class="text-signal-blue">*</span>
            </label>
            <button
              v-if="posyanduError"
              type="button"
              @click="loadPosyandu"
              class="text-xs font-semibold text-signal-blue hover:underline cursor-pointer"
            >
              Muat Ulang
            </button>
          </div>
          <select
            v-model="form.posyandu_uuid"
            required
            class="w-full bg-canvas-white border border-sea-fog rounded-input px-5 py-3 text-base text-midnight-harbor focus:outline-none focus:border-signal-blue"
          >
            <option value="" disabled>
              {{ posyanduLoading ? 'Memuat daftar Posyandu...' : 'Pilih Posyandu...' }}
            </option>
            <option v-for="py in posyanduList" :key="py.uuid" :value="py.uuid">
              {{ py.nama_posyandu }} — {{ py.desa_kelurahan }}
            </option>
          </select>
          <p v-if="posyanduError" class="text-xs font-semibold text-midnight-harbor">
            {{ posyanduError }}
          </p>
        </div>

        <BaseInput
          v-model="form.password"
          type="password"
          label="Kata Sandi"
          placeholder="Minimal 8 karakter"
          required
        />

        <BaseButton type="submit" block :loading="auth.loading">
          <UserPlus class="w-4 h-4" />
          <span>Daftar Sekarang</span>
        </BaseButton>
      </form>

      <p class="text-center text-sm text-slate-channel mt-6">
        Sudah memiliki akun?
        <RouterLink to="/login" class="font-bold text-signal-blue hover:underline">
          Masuk di sini
        </RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { HeartPulse, UserPlus } from 'lucide-vue-next';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import ThemeToggle from '@/components/common/ThemeToggle.vue';
import { masterService } from '@/services/masterService';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';

const auth = useAuthStore();
const toast = useToastStore();
const router = useRouter();
const posyanduList = ref([]);
const posyanduLoading = ref(false);
const posyanduError = ref('');

const form = reactive({
  nik: '',
  nama_lengkap: '',
  email: '',
  no_hp: '',
  posyandu_uuid: '',
  password: ''
});

async function loadPosyandu() {
  posyanduLoading.value = true;
  posyanduError.value = '';
  try {
    const res = await masterService.listPosyandu();
    posyanduList.value = res.data || [];
  } catch (err) {
    posyanduList.value = [];
    posyanduError.value = err.message || 'Gagal memuat daftar Posyandu.';
  } finally {
    posyanduLoading.value = false;
  }
}

onMounted(loadPosyandu);

async function handleRegister() {
  try {
    await auth.register(form);
    toast.success('Registrasi berhasil! Silakan masuk menggunakan akun Anda.');
    router.push('/login');
  } catch (err) {
    toast.error(err.message || 'Registrasi gagal.');
  }
}
</script>

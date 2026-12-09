<template>
  <div class="relative min-h-screen flex items-center justify-center bg-ice-tint/40 px-4 py-12">
    <div class="fixed top-5 right-5 z-20">
      <ThemeToggle />
    </div>
    <div class="w-full max-w-[440px] bg-canvas-white rounded-card border border-sea-fog shadow-xl p-8">
      <div class="text-center mb-7">
        <RouterLink to="/" class="inline-flex items-center gap-2 text-2xl font-extrabold text-signal-blue">
          <HeartPulse class="w-7 h-7 text-signal-blue" />
          <span>posyandu+</span>
        </RouterLink>
        <h1 class="text-2xl font-extrabold text-midnight-harbor mt-4">Masuk ke Akun Anda</h1>
        <p class="text-sm text-slate-channel mt-1">
          Akses layanan pemantauan tumbuh kembang sesuai peran Anda.
        </p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <BaseInput
          v-model="email"
          type="email"
          label="Email"
          placeholder="nama@posyandu.id"
          required
        />
        <BaseInput
          v-model="password"
          type="password"
          label="Kata Sandi"
          placeholder="Masukkan kata sandi"
          required
        />

        <BaseButton type="submit" block :loading="auth.loading">
          <LogIn class="w-4 h-4" />
          <span>Masuk</span>
        </BaseButton>
      </form>

      <!-- Demo Quick Fill -->
      <div class="mt-6 pt-5 border-t border-sea-fog">
        <p class="text-xs font-semibold text-pale-steel mb-2.5">Isi Cepat Akun Demo (Password: Password123!):</p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="demo in demoAccounts"
            :key="demo.email"
            type="button"
            @click="fillDemo(demo.email)"
            class="px-3 py-1.5 rounded-pill bg-ice-tint text-xs font-semibold text-midnight-harbor hover:bg-light-mist cursor-pointer"
          >
            {{ demo.label }}
          </button>
        </div>
      </div>

      <p class="text-center text-sm text-slate-channel mt-6">
        Belum punya akun orang tua?
        <RouterLink to="/register" class="font-bold text-signal-blue hover:underline">
          Daftar Sekarang
        </RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { RouterLink, useRouter, useRoute } from 'vue-router';
import { HeartPulse, LogIn } from 'lucide-vue-next';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import ThemeToggle from '@/components/common/ThemeToggle.vue';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';

const auth = useAuthStore();
const toast = useToastStore();
const router = useRouter();
const route = useRoute();

const email = ref('');
const password = ref('');

const demoAccounts = [
  { label: 'Masyarakat', email: 'ortu1@posyandu.id' },
  { label: 'Kader', email: 'kader1@posyandu.id' },
  { label: 'Puskesmas', email: 'puskesmas1@posyandu.id' },
  { label: 'Admin', email: 'admin@posyandu.id' }
];

function fillDemo(demoEmail) {
  email.value = demoEmail;
  password.value = 'Password123!';
}

async function handleLogin() {
  try {
    const data = await auth.login(email.value, password.value);
    toast.success(`Selamat datang, ${data.user.nama_lengkap}!`);
    const redirect = route.query.redirect;
    router.push(typeof redirect === 'string' ? redirect : auth.getDashboardPath(data.user.role));
  } catch (err) {
    toast.error(err.message || 'Email atau kata sandi salah.');
  }
}
</script>

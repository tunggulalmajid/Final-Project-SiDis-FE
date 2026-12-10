<template>
  <DashboardLayout title="Profil & Keamanan Akun">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left: Ringkasan & Update Data Diri -->
      <div class="lg:col-span-7 space-y-6">
        <BaseCard>
          <div class="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-sea-fog">
            <div class="w-14 h-14 rounded-full bg-ice-tint border border-sea-fog flex items-center justify-center text-lg font-extrabold text-midnight-harbor shrink-0">
              {{ getInitials(auth.user?.nama_lengkap) }}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-xl font-extrabold text-midnight-harbor truncate">
                  {{ auth.user?.nama_lengkap }}
                </h2>
                <StatusBadge :label="formatRoleLabel(auth.role)" variant="info" />
              </div>
              <p class="text-sm text-slate-channel mt-0.5 truncate">{{ auth.user?.email }}</p>
              <p v-if="unitLabel" class="text-xs font-semibold text-active-teal mt-1">
                Unit Penugasan: {{ unitLabel }}
              </p>
            </div>
          </div>

          <form @submit.prevent="handleProfileSubmit" class="mt-5 space-y-4">
            <div class="flex items-center gap-2 mb-1">
              <UserCog class="w-5 h-5 text-signal-blue" />
              <h3 class="text-lg font-bold text-midnight-harbor">Perbarui Data Diri</h3>
            </div>

            <BaseInput
              v-model="profileForm.nama_lengkap"
              label="Nama Lengkap"
              placeholder="Masukkan nama lengkap"
              required
            />
            <BaseInput
              v-model="profileForm.email"
              type="email"
              label="Email"
              placeholder="nama@posyandu.id"
              required
            />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BaseInput
                v-model="profileForm.no_hp"
                label="Nomor HP / WhatsApp"
                placeholder="0812xxxxxxxx"
              />
              <BaseInput
                v-model="profileForm.nik"
                label="NIK (16 Digit)"
                placeholder="3509xxxxxxxxxxxx"
                hint="Opsional, isi 16 digit angka jika ada."
              />
            </div>

            <div class="pt-2 flex justify-end">
              <BaseButton type="submit" :loading="savingProfile">
                <Save class="w-4 h-4" />
                <span>Simpan Perubahan Profil</span>
              </BaseButton>
            </div>
          </form>
        </BaseCard>
      </div>

      <!-- Right: Ubah Kata Sandi -->
      <div class="lg:col-span-5">
        <BaseCard>
          <div class="flex items-center gap-2 mb-1">
            <KeyRound class="w-5 h-5 text-signal-blue" />
            <h3 class="text-lg font-bold text-midnight-harbor">Ubah Kata Sandi</h3>
          </div>
          <p class="text-sm text-slate-channel mb-5">
            Gunakan kata sandi yang kuat minimal 8 karakter untuk menjaga keamanan akun Anda.
          </p>

          <form @submit.prevent="handlePasswordSubmit" class="space-y-4">
            <div v-if="passwordError" class="p-3 rounded-badge bg-ice-tint border border-midnight-harbor text-xs font-semibold text-midnight-harbor">
              {{ passwordError }}
            </div>

            <BaseInput
              v-model="passwordForm.current_password"
              :type="showPasswords ? 'text' : 'password'"
              label="Kata Sandi Saat Ini"
              placeholder="Masukkan kata sandi lama"
              required
            />
            <BaseInput
              v-model="passwordForm.new_password"
              :type="showPasswords ? 'text' : 'password'"
              label="Kata Sandi Baru"
              placeholder="Minimal 8 karakter"
              required
            />
            <BaseInput
              v-model="passwordForm.confirm_password"
              :type="showPasswords ? 'text' : 'password'"
              label="Konfirmasi Kata Sandi Baru"
              placeholder="Ulangi kata sandi baru"
              :error="passwordMismatchError"
              required
            />

            <label class="inline-flex items-center gap-2 text-xs font-semibold text-slate-channel cursor-pointer select-none">
              <input type="checkbox" v-model="showPasswords" class="w-4 h-4 accent-signal-blue" />
              <span>Tampilkan kata sandi</span>
            </label>

            <BaseButton type="submit" block :loading="savingPassword">
              <ShieldCheck class="w-4 h-4" />
              <span>Perbarui Kata Sandi</span>
            </BaseButton>
          </form>
        </BaseCard>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { UserCog, Save, KeyRound, ShieldCheck } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { formatRoleLabel, getInitials } from '@/utils/formatters';

const auth = useAuthStore();
const toast = useToastStore();

const savingProfile = ref(false);
const savingPassword = ref(false);
const showPasswords = ref(false);
const passwordError = ref('');

const profileForm = reactive({
  nama_lengkap: '',
  email: '',
  no_hp: '',
  nik: ''
});

const passwordForm = reactive({
  current_password: '',
  new_password: '',
  confirm_password: ''
});

const unitLabel = computed(() => {
  if (auth.user?.nama_puskesmas) return auth.user.nama_puskesmas;
  if (auth.user?.nama_posyandu) return auth.user.nama_posyandu;
  return '';
});

const passwordMismatchError = computed(() => {
  if (passwordForm.confirm_password && passwordForm.new_password !== passwordForm.confirm_password) {
    return 'Konfirmasi kata sandi baru tidak cocok.';
  }
  return '';
});

function syncProfileForm(u) {
  if (!u) return;
  profileForm.nama_lengkap = u.nama_lengkap || '';
  profileForm.email = u.email || '';
  profileForm.no_hp = u.no_hp || '';
  profileForm.nik = u.nik || '';
}

async function handleProfileSubmit() {
  savingProfile.value = true;
  try {
    await auth.updateProfile({
      nama_lengkap: profileForm.nama_lengkap.trim(),
      email: profileForm.email.trim(),
      no_hp: profileForm.no_hp.trim() || null,
      nik: profileForm.nik.trim() || null
    });
    toast.success('Data profil berhasil diperbarui.');
  } catch (err) {
    toast.error(err.message || 'Gagal memperbarui profil.');
  } finally {
    savingProfile.value = false;
  }
}

async function handlePasswordSubmit() {
  passwordError.value = '';
  if (passwordForm.new_password.length < 8) {
    passwordError.value = 'Kata sandi baru minimal 8 karakter.';
    toast.error(passwordError.value);
    return;
  }
  if (passwordForm.new_password !== passwordForm.confirm_password) {
    passwordError.value = 'Konfirmasi kata sandi baru tidak cocok.';
    toast.error(passwordError.value);
    return;
  }

  savingPassword.value = true;
  try {
    await auth.updatePassword({ ...passwordForm });
    toast.success('Kata sandi berhasil diperbarui.');
    passwordForm.current_password = '';
    passwordForm.new_password = '';
    passwordForm.confirm_password = '';
  } catch (err) {
    passwordError.value = err.message || 'Gagal memperbarui kata sandi.';
    toast.error(passwordError.value);
  } finally {
    savingPassword.value = false;
  }
}

onMounted(async () => {
  syncProfileForm(auth.user);
  const fresh = await auth.fetchMe();
  if (fresh) syncProfileForm(fresh);
});
</script>

<template>
  <DashboardLayout title="Konsultasi Tumbuh Kembang">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Form Pengajuan -->
      <div class="lg:col-span-5">
        <BaseCard>
          <h2 class="text-xl font-bold text-midnight-harbor mb-1">Ajukan Konsultasi</h2>
          <p class="text-sm text-slate-channel mb-5">
            Sistem otomatis melampirkan data pengukuran antropometri terakhir anak Anda.
          </p>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <BaseSelect
              v-model="form.balita_uuid"
              label="Pilih Balita"
              placeholder="Pilih balita..."
              :options="balitaOptions"
              required
            />

            <div class="space-y-1.5">
              <label class="block text-sm font-semibold text-midnight-harbor">
                Keluhan Utama / Pertanyaan <span class="text-signal-blue">*</span>
              </label>
              <textarea
                v-model="form.keluhan_utama"
                rows="4"
                required
                placeholder="Ceritakan keluhan tumbuh kembang atau asupan makan anak..."
                class="w-full bg-canvas-white border border-sea-fog rounded-card px-4 py-3 text-sm text-midnight-harbor placeholder:text-pale-steel focus:outline-none focus:border-signal-blue"
              />
            </div>

            <BaseButton type="submit" block :loading="submitting">
              <Send class="w-4 h-4" />
              <span>Kirim Tiket Konsultasi</span>
            </BaseButton>
          </form>
        </BaseCard>
      </div>

      <!-- Daftar Tiket -->
      <div class="lg:col-span-7 space-y-4">
        <h2 class="text-xl font-bold text-midnight-harbor">Riwayat Tiket Konsultasi</h2>

        <BaseCard v-if="consultations.length === 0" bordered>
          <EmptyState
            title="Belum ada tiket konsultasi"
            description="Ajukan konsultasi di sebelah kiri untuk terhubung dengan petugas Puskesmas."
          />
        </BaseCard>

        <BaseCard v-for="item in consultations" :key="item.uuid">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sea-fog">
            <div>
              <span class="text-xs font-bold text-signal-blue">{{ item.kode_tiket }}</span>
              <h3 class="text-base font-bold text-midnight-harbor">{{ item.nama_balita }}</h3>
            </div>
            <StatusBadge :label="item.status_tiket" :status="item.status_tiket" />
          </div>

          <p class="text-sm text-midnight-harbor mt-3">{{ item.keluhan_utama }}</p>

          <div v-if="item.jadwal_konsultasi" class="mt-3 p-3 rounded-2xl bg-ice-tint/70 text-xs text-midnight-harbor space-y-1">
            <p><strong>Jadwal:</strong> {{ formatDateTime(item.jadwal_konsultasi) }} ({{ item.metode_konsultasi }})</p>
            <p v-if="item.catatan_konfirmasi"><strong>Catatan Petugas:</strong> {{ item.catatan_konfirmasi }}</p>
          </div>

          <div class="mt-3 flex items-center justify-between text-xs text-pale-steel">
            <span>Diajukan: {{ formatDateTime(item.created_at) }}</span>
            <button
              v-if="item.status_tiket === 'selesai'"
              type="button"
              @click="openDetail(item.uuid)"
              class="font-semibold text-signal-blue hover:underline cursor-pointer"
            >
              Lihat Hasil Tindak Lanjut →
            </button>
          </div>
        </BaseCard>

        <div v-if="totalConsultations > pageSize" class="rounded-card border border-sea-fog shadow-xl overflow-hidden">
          <BasePagination
            :current-page="currentPage"
            :total-items="totalConsultations"
            :page-size="pageSize"
            @update:current-page="onPageChange"
          />
        </div>
      </div>
    </div>

    <BaseModal :open="detailModal" title="Hasil Tindak Lanjut Medis" @close="detailModal = false">
      <div v-if="selectedDetail?.tindak_lanjut" class="space-y-3 text-sm">
        <div>
          <p class="text-xs font-semibold text-pale-steel">Diagnosis Ringkas</p>
          <p class="font-semibold text-midnight-harbor mt-0.5">{{ selectedDetail.tindak_lanjut.diagnosis_ringkas }}</p>
        </div>
        <div>
          <p class="text-xs font-semibold text-pale-steel">Rekomendasi Intervensi</p>
          <p class="text-midnight-harbor mt-0.5">{{ selectedDetail.tindak_lanjut.rekomendasi_intervensi }}</p>
        </div>
        <div class="flex gap-3 pt-2">
          <StatusBadge
            :label="selectedDetail.tindak_lanjut.pemberian_pmt_pemulihan ? 'Diberikan PMT Pemulihan' : 'Tanpa PMT Pemulihan'"
            variant="info"
          />
          <StatusBadge
            :label="selectedDetail.tindak_lanjut.perlu_rujukan_rs ? 'Perlu Rujukan RS' : 'Tidak Perlu Rujukan RS'"
            :variant="selectedDetail.tindak_lanjut.perlu_rujukan_rs ? 'attention' : 'healthy'"
          />
        </div>
      </div>
    </BaseModal>
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { Send } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseSelect from '@/components/common/BaseSelect.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import EmptyState from '@/components/common/EmptyState.vue';
import BaseModal from '@/components/common/BaseModal.vue';
import BasePagination from '@/components/common/BasePagination.vue';
import { masterService } from '@/services/masterService';
import { consultationService } from '@/services/consultationService';
import { useToastStore } from '@/stores/toastStore';
import { formatDateTime } from '@/utils/formatters';

const toast = useToastStore();
const balitaList = ref([]);
const balitaOptions = computed(() =>
  balitaList.value.map((b) => ({ label: b.nama_balita, value: b.uuid }))
);
const consultations = ref([]);
const currentPage = ref(1);
const pageSize = 5;
const totalConsultations = ref(0);
const submitting = ref(false);
const detailModal = ref(false);
const selectedDetail = ref(null);

const form = reactive({
  balita_uuid: '',
  keluhan_utama: ''
});

async function fetchConsultations(page = currentPage.value) {
  currentPage.value = page;
  const cRes = await consultationService.listConsultations({ page, limit: pageSize });
  consultations.value = cRes.data || [];
  totalConsultations.value = cRes.meta?.total ?? consultations.value.length;
}

async function onPageChange(page) {
  await fetchConsultations(page);
}

async function fetchData() {
  const [bRes] = await Promise.all([
    masterService.listBalita(),
    fetchConsultations(1)
  ]);
  balitaList.value = bRes.data || [];
  if (balitaList.value.length > 0 && !form.balita_uuid) {
    form.balita_uuid = balitaList.value[0].uuid;
  }
}

async function handleSubmit() {
  submitting.value = true;
  try {
    await consultationService.createConsultation(form);
    toast.success('Tiket konsultasi berhasil dikirim ke Puskesmas.');
    form.keluhan_utama = '';
    await fetchData();
  } catch (err) {
    toast.error(err.message || 'Gagal mengajukan konsultasi.');
  } finally {
    submitting.value = false;
  }
}

async function openDetail(uuid) {
  try {
    const res = await consultationService.getConsultation(uuid);
    selectedDetail.value = res.data;
    detailModal.value = true;
  } catch (err) {
    toast.error(err.message || 'Gagal memuat detail tindak lanjut.');
  }
}

onMounted(fetchData);
</script>

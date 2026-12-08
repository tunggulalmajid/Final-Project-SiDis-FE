<template>
  <DashboardLayout title="Catat Pengukuran Antropometri">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div class="lg:col-span-6">
        <BaseCard>
          <h2 class="text-xl font-bold text-midnight-harbor mb-1">Formulir Penimbangan Resmi</h2>
          <p class="text-sm text-slate-channel mb-5">
            Dilindungi Redis Distributed Lock untuk mencegah pencatatan ganda pada tanggal yang sama.
          </p>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div class="space-y-1.5">
              <label class="block text-sm font-semibold text-midnight-harbor">Pilih Balita *</label>
              <select
                v-model="form.balita_uuid"
                required
                class="w-full bg-canvas-white border border-sea-fog rounded-input px-4 py-3 text-sm text-midnight-harbor"
              >
                <option value="" disabled>Pilih balita...</option>
                <option v-for="b in balitaList" :key="b.uuid" :value="b.uuid">
                  {{ b.nama_balita }} ({{ calcAgeMonthsLabel(b.tanggal_lahir) }})
                </option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block text-sm font-semibold text-midnight-harbor">Jadwal Posyandu (Opsional)</label>
              <select
                v-model="form.jadwal_uuid"
                class="w-full bg-canvas-white border border-sea-fog rounded-input px-4 py-3 text-sm text-midnight-harbor"
              >
                <option value="">Penimbangan Langsung / Non-Jadwal</option>
                <option v-for="s in schedules" :key="s.uuid" :value="s.uuid">
                  {{ s.judul_kegiatan }} ({{ formatDate(s.tanggal_kegiatan) }})
                </option>
              </select>
            </div>

            <BaseInput v-model="form.tanggal_ukur" type="date" label="Tanggal Pengukuran" required />

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BaseInput v-model="form.berat_badan_kg" type="number" step="0.01" label="Berat Badan" unit="kg" required />
              <BaseInput v-model="form.tinggi_badan_cm" type="number" step="0.1" label="Tinggi Badan" unit="cm" required />
            </div>

            <div>
              <label class="block text-sm font-semibold text-midnight-harbor mb-2">Cara Pengukuran</label>
              <SegmentedToggle
                v-model="form.cara_ukur"
                :options="[
                  { label: 'Berdiri', value: 'berdiri' },
                  { label: 'Telentang', value: 'telentang' }
                ]"
              />
            </div>

            <div class="space-y-1.5">
              <label class="block text-sm font-semibold text-midnight-harbor">Catatan Kader (Opsional)</label>
              <textarea
                v-model="form.catatan_kader"
                rows="2"
                placeholder="Catatan kondisi anak saat penimbangan..."
                class="w-full bg-canvas-white border border-sea-fog rounded-card px-4 py-3 text-sm text-midnight-harbor"
              />
            </div>

            <BaseButton type="submit" block :loading="saving">
              <Save class="w-4 h-4" />
              <span>Simpan Pengukuran &amp; Hitung Z-Score</span>
            </BaseButton>
          </form>
        </BaseCard>
      </div>

      <div class="lg:col-span-6 space-y-5">
        <BaseCard v-if="savedResult">
          <div class="flex items-center justify-between pb-4 border-b border-sea-fog">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-pale-steel">Hasil Tersimpan</p>
              <h3 class="text-2xl font-extrabold text-midnight-harbor">Usia {{ savedResult.usia_bulan }} Bulan</h3>
            </div>
            <StatusBadge
              :label="isRisk ? 'Perlu Rujukan / Pemantauan' : 'Status Gizi Normal'"
              :variant="isRisk ? 'attention' : 'healthy'"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            <div class="p-3.5 rounded-2xl bg-ice-tint/70">
              <p class="text-xs text-slate-channel">BB/U</p>
              <p class="text-xl font-extrabold text-midnight-harbor">{{ savedResult.z_score_bb_u }} SD</p>
              <StatusBadge class="mt-2" :label="savedResult.status_gizi_bb_u" :status="savedResult.status_gizi_bb_u" />
            </div>
            <div class="p-3.5 rounded-2xl bg-ice-tint/70">
              <p class="text-xs text-slate-channel">TB/U</p>
              <p class="text-xl font-extrabold text-midnight-harbor">{{ savedResult.z_score_tb_u }} SD</p>
              <StatusBadge class="mt-2" :label="savedResult.status_gizi_tb_u" :status="savedResult.status_gizi_tb_u" />
            </div>
            <div class="p-3.5 rounded-2xl bg-ice-tint/70">
              <p class="text-xs text-slate-channel">BB/TB</p>
              <p class="text-xl font-extrabold text-midnight-harbor">{{ savedResult.z_score_bb_tb }} SD</p>
              <StatusBadge class="mt-2" :label="savedResult.status_gizi_bb_tb" :status="savedResult.status_gizi_bb_tb" />
            </div>
          </div>

          <div v-if="isRisk" class="mt-5 p-4 rounded-2xl bg-ice-tint border border-midnight-harbor flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p class="text-sm font-bold text-midnight-harbor">Terdeteksi Risiko Gangguan Gizi</p>
              <p class="text-xs text-slate-channel">Ajukan rujukan konsultasi langsung ke Puskesmas pembina.</p>
            </div>
            <BaseButton size="sm" :loading="referring" @click="submitReferral">
              Ajukan Rujukan
            </BaseButton>
          </div>
        </BaseCard>

        <BaseCard v-else tinted>
          <p class="text-sm text-slate-channel leading-relaxed">
            Setelah pengukuran disimpan, sistem secara otomatis mengambil data tanggal lahir balita via <strong>gRPC</strong>, menghitung indeks BB/U, TB/U, dan BB/TB, serta mempublikasikan notifikasi peringatan risiko gizi melalui <strong>RabbitMQ</strong> bila diperlukan.
          </p>
        </BaseCard>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { Save } from 'lucide-vue-next';
import DashboardLayout from '@/components/layouts/DashboardLayout.vue';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import SegmentedToggle from '@/components/common/SegmentedToggle.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { masterService } from '@/services/masterService';
import { measurementService } from '@/services/measurementService';
import { consultationService } from '@/services/consultationService';
import { useToastStore } from '@/stores/toastStore';
import { formatDate, calcAgeMonthsLabel } from '@/utils/formatters';

const toast = useToastStore();
const balitaList = ref([]);
const schedules = ref([]);
const saving = ref(false);
const referring = ref(false);
const savedResult = ref(null);
const lastMeasuredBalitaUuid = ref('');

const form = reactive({
  balita_uuid: '',
  jadwal_uuid: '',
  tanggal_ukur: new Date().toISOString().slice(0, 10),
  berat_badan_kg: '',
  tinggi_badan_cm: '',
  cara_ukur: 'berdiri',
  catatan_kader: ''
});

const isRisk = computed(() => {
  if (!savedResult.value) return false;
  return (
    Number(savedResult.value.z_score_tb_u) < -2 ||
    Number(savedResult.value.z_score_bb_tb) < -2 ||
    Number(savedResult.value.z_score_bb_u) < -2
  );
});

async function handleSubmit() {
  saving.value = true;
  try {
    const res = await measurementService.recordMeasurement({
      balita_uuid: form.balita_uuid,
      jadwal_uuid: form.jadwal_uuid || null,
      tanggal_ukur: form.tanggal_ukur,
      berat_badan_kg: Number(form.berat_badan_kg),
      tinggi_badan_cm: Number(form.tinggi_badan_cm),
      cara_ukur: form.cara_ukur,
      catatan_kader: form.catatan_kader || null
    });
    savedResult.value = res.data;
    lastMeasuredBalitaUuid.value = form.balita_uuid;
    toast.success('Pengukuran berhasil dicatat dan status gizi dihitung.');
  } catch (err) {
    toast.error(err.message || 'Gagal mencatat pengukuran.');
  } finally {
    saving.value = false;
  }
}

async function submitReferral() {
  referring.value = true;
  try {
    await consultationService.createConsultation({
      balita_uuid: lastMeasuredBalitaUuid.value,
      keluhan_utama: `Rujukan Kader: TB/U ${savedResult.value.status_gizi_tb_u} (${savedResult.value.z_score_tb_u} SD), BB/TB ${savedResult.value.status_gizi_bb_tb}.`
    });
    toast.success('Tiket rujukan berhasil dikirim ke Puskesmas.');
  } catch (err) {
    toast.error(err.message || 'Gagal mengirim rujukan.');
  } finally {
    referring.value = false;
  }
}

onMounted(async () => {
  const [bRes, sRes] = await Promise.all([
    masterService.listBalita(),
    measurementService.listSchedules()
  ]);
  balitaList.value = bRes.data || [];
  schedules.value = sRes.data || [];
  if (balitaList.value.length > 0) {
    form.balita_uuid = balitaList.value[0].uuid;
  }
});
</script>

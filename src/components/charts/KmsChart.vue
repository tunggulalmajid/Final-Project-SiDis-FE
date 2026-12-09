<template>
  <div class="w-full h-72">
    <Line v-if="measurements.length > 0" :data="chartData" :options="chartOptions" />
    <div v-else class="h-full flex items-center justify-center text-sm text-slate-channel">
      Belum ada riwayat pengukuran untuk ditampilkan pada grafik KMS.
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Line } from 'vue-chartjs';
import { useThemeStore } from '@/stores/themeStore';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const props = defineProps({
  measurements: { type: Array, default: () => [] },
  mode: { type: String, default: 'bb' } // 'bb' | 'tb'
});

const themeStore = useThemeStore();

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

const chartData = computed(() => {
  void themeStore.isDark;
  const signalBlue = cssVar('--color-signal-blue');
  const activeTeal = cssVar('--color-active-teal');
  const iceTint = cssVar('--color-ice-tint');

  const isWeight = props.mode === 'bb';
  const lineColor = isWeight ? signalBlue : activeTeal;

  return {
    labels: props.measurements.map((m) => `${m.usia_bulan} bln`),
    datasets: [
      {
        label: isWeight ? 'Berat Badan (kg)' : 'Tinggi Badan (cm)',
        data: props.measurements.map((m) =>
          isWeight ? Number(m.berat_badan_kg) : Number(m.tinggi_badan_cm)
        ),
        borderColor: lineColor,
        backgroundColor: iceTint,
        borderWidth: 3,
        pointRadius: 5,
        pointHoverRadius: 7,
        pointBackgroundColor: lineColor,
        tension: 0.3,
        fill: true
      }
    ]
  };
});

const chartOptions = computed(() => {
  void themeStore.isDark;
  const midnight = cssVar('--color-midnight-harbor');
  const slate = cssVar('--color-slate-channel');
  const seaFog = cssVar('--color-sea-fog');

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: midnight,
          font: { family: 'Figtree', weight: '600', size: 13 }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: slate, font: { family: 'Figtree', size: 12 } }
      },
      y: {
        grid: { color: seaFog },
        ticks: { color: slate, font: { family: 'Figtree', size: 12 } }
      }
    }
  };
});
</script>

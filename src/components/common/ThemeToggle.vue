<template>
  <button
    type="button"
    @click="themeStore.toggleTheme()"
    :title="themeStore.isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'"
    :aria-label="themeStore.isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'"
    class="p-2.5 rounded-full border border-sea-fog bg-canvas-white text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor transition-colors cursor-pointer"
  >
    <Sun v-if="themeStore.isDark" class="w-4 h-4 text-signal-blue" />
    <Moon v-else class="w-4 h-4" />
  </button>
</template>

<script setup>
import { Sun, Moon } from 'lucide-vue-next';
import { useThemeStore } from '@/stores/themeStore';

const themeStore = useThemeStore();
</script>

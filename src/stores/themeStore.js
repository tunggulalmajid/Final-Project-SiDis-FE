import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

const STORAGE_KEY = 'posyandu_theme';

export const useThemeStore = defineStore('theme', () => {
  const theme = ref('light');
  const isDark = computed(() => theme.value === 'dark');

  function applyTheme(value) {
    theme.value = value;
    if (value === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEY, value);
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      applyTheme(saved);
      return;
    }
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)')?.matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }

  function toggleTheme() {
    applyTheme(isDark.value ? 'light' : 'dark');
  }

  return { theme, isDark, initTheme, toggleTheme };
});

import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useToastStore = defineStore('toast', () => {
  const toasts = ref([]);

  function show(message, type = 'info', duration = 4000) {
    const id = Date.now() + Math.random();
    toasts.value.push({ id, message, type });
    if (duration > 0) {
      setTimeout(() => remove(id), duration);
    }
  }

  function success(message) {
    show(message, 'success');
  }

  function error(message) {
    show(message, 'error', 5500);
  }

  function info(message) {
    show(message, 'info');
  }

  function remove(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  return { toasts, show, success, error, info, remove };
});

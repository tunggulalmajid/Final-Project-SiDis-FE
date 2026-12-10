import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authService } from '@/services/authService';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('posyandu_token') || null);
  const user = ref(JSON.parse(localStorage.getItem('posyandu_user') || 'null'));
  const loading = ref(false);

  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const role = computed(() => user.value?.role || null);

  function getDashboardPath(userRole = role.value) {
    switch (userRole) {
      case 'admin':
        return '/admin/dashboard';
      case 'puskesmas':
        return '/puskesmas/dashboard';
      case 'kader':
        return '/kader/dashboard';
      case 'masyarakat':
        return '/masyarakat/dashboard';
      default:
        return '/';
    }
  }

  async function login(email, password) {
    loading.value = true;
    try {
      const res = await authService.login({ email, password });
      token.value = res.data.access_token;
      user.value = res.data.user;
      localStorage.setItem('posyandu_token', token.value);
      localStorage.setItem('posyandu_user', JSON.stringify(user.value));
      return res.data;
    } finally {
      loading.value = false;
    }
  }

  async function register(payload) {
    loading.value = true;
    try {
      return await authService.register(payload);
    } finally {
      loading.value = false;
    }
  }

  async function fetchMe() {
    if (!token.value) return null;
    try {
      const res = await authService.getProfile();
      user.value = res.data;
      localStorage.setItem('posyandu_user', JSON.stringify(user.value));
      return user.value;
    } catch {
      clearSession();
      return null;
    }
  }

  async function updateProfile(payload) {
    loading.value = true;
    try {
      const res = await authService.updateProfile(payload);
      user.value = { ...user.value, ...res.data };
      localStorage.setItem('posyandu_user', JSON.stringify(user.value));
      return res.data;
    } finally {
      loading.value = false;
    }
  }

  async function updatePassword(payload) {
    loading.value = true;
    try {
      return await authService.updatePassword(payload);
    } finally {
      loading.value = false;
    }
  }

  function clearSession() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('posyandu_token');
    localStorage.removeItem('posyandu_user');
  }

  async function logout() {
    try {
      if (token.value) await authService.logout();
    } catch {
      // Ignore network error on logout
    } finally {
      clearSession();
    }
  }

  return {
    token,
    user,
    loading,
    isAuthenticated,
    role,
    getDashboardPath,
    login,
    register,
    fetchMe,
    updateProfile,
    updatePassword,
    logout,
    clearSession
  };
});

import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

const routes = [
  // Public & Auth
  { path: '/', name: 'landing', component: () => import('@/pages/public/LandingPage.vue'), meta: { guestOnly: true } },
  { path: '/artikel', name: 'public-articles', component: () => import('@/pages/public/PublicArticlesPage.vue') },
  { path: '/artikel/:slugOrUuid', name: 'article-detail', component: () => import('@/pages/public/ArticleDetailPage.vue') },
  { path: '/login', name: 'login', component: () => import('@/pages/auth/LoginPage.vue'), meta: { guestOnly: true } },
  { path: '/register', name: 'register', component: () => import('@/pages/auth/RegisterPage.vue'), meta: { guestOnly: true } },

  // Masyarakat
  { path: '/masyarakat/dashboard', name: 'masyarakat-dashboard', component: () => import('@/pages/masyarakat/MasyarakatDashboard.vue'), meta: { requiresAuth: true, roles: ['masyarakat'] } },
  { path: '/masyarakat/kms', name: 'masyarakat-kms', component: () => import('@/pages/masyarakat/KmsDigitalPage.vue'), meta: { requiresAuth: true, roles: ['masyarakat', 'kader', 'puskesmas', 'admin'] } },
  { path: '/masyarakat/kalkulator-gizi', name: 'masyarakat-kalkulator', component: () => import('@/pages/masyarakat/KalkulatorGiziPage.vue'), meta: { requiresAuth: true, roles: ['masyarakat', 'kader'] } },
  { path: '/masyarakat/konsultasi', name: 'masyarakat-konsultasi', component: () => import('@/pages/masyarakat/MasyarakatKonsultasiPage.vue'), meta: { requiresAuth: true, roles: ['masyarakat'] } },
  { path: '/masyarakat/artikel', name: 'masyarakat-artikel', component: () => import('@/pages/public/PublicArticlesPage.vue'), meta: { requiresAuth: true, roles: ['masyarakat'], inDashboard: true } },
  { path: '/masyarakat/artikel/:slugOrUuid', name: 'masyarakat-artikel-detail', component: () => import('@/pages/public/ArticleDetailPage.vue'), meta: { requiresAuth: true, roles: ['masyarakat'], inDashboard: true } },

  // Kader Posyandu
  { path: '/kader/dashboard', name: 'kader-dashboard', component: () => import('@/pages/kader/KaderDashboard.vue'), meta: { requiresAuth: true, roles: ['kader'] } },
  { path: '/kader/balita', name: 'kader-balita', component: () => import('@/pages/kader/KaderBalitaPage.vue'), meta: { requiresAuth: true, roles: ['kader', 'admin'] } },
  { path: '/kader/pengukuran', name: 'kader-pengukuran', component: () => import('@/pages/kader/KaderPengukuranPage.vue'), meta: { requiresAuth: true, roles: ['kader', 'admin'] } },
  { path: '/kader/jadwal', name: 'kader-jadwal', component: () => import('@/pages/kader/KaderJadwalPage.vue'), meta: { requiresAuth: true, roles: ['kader', 'puskesmas', 'admin'] } },

  // Puskesmas
  { path: '/puskesmas/dashboard', name: 'puskesmas-dashboard', component: () => import('@/pages/puskesmas/PuskesmasDashboard.vue'), meta: { requiresAuth: true, roles: ['puskesmas'] } },
  { path: '/puskesmas/konsultasi', name: 'puskesmas-konsultasi', component: () => import('@/pages/puskesmas/PuskesmasKonsultasiPage.vue'), meta: { requiresAuth: true, roles: ['puskesmas'] } },
  { path: '/puskesmas/artikel', name: 'puskesmas-artikel', component: () => import('@/pages/shared/ArticleManagementPage.vue'), meta: { requiresAuth: true, roles: ['puskesmas', 'admin'] } },
  { path: '/puskesmas/laporan', name: 'puskesmas-laporan', component: () => import('@/pages/shared/RegionalReportPage.vue'), meta: { requiresAuth: true, roles: ['puskesmas', 'admin'] } },

  // Admin
  { path: '/admin/dashboard', name: 'admin-dashboard', component: () => import('@/pages/admin/AdminDashboard.vue'), meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/puskesmas', name: 'admin-puskesmas', component: () => import('@/pages/admin/AdminPuskesmasPage.vue'), meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/posyandu', name: 'admin-posyandu', component: () => import('@/pages/admin/AdminPosyanduPage.vue'), meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/petugas', name: 'admin-petugas', component: () => import('@/pages/admin/AdminPetugasPage.vue'), meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/artikel', name: 'admin-artikel', component: () => import('@/pages/shared/ArticleManagementPage.vue'), meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/laporan', name: 'admin-laporan', component: () => import('@/pages/shared/RegionalReportPage.vue'), meta: { requiresAuth: true, roles: ['admin'] } },

  // Shared Profile (All Roles)
  { path: '/profile', name: 'profile', component: () => import('@/pages/shared/ProfilePage.vue'), meta: { requiresAuth: true, roles: ['admin', 'puskesmas', 'kader', 'masyarakat'] } },

  { path: '/:pathMatch(.*)*', redirect: '/' }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to) {
    if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth',
        top: 72
      };
    }
    return { top: 0, behavior: 'smooth' };
  }
});

router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return auth.getDashboardPath();
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } };
  }

  if (to.meta.roles && !to.meta.roles.includes(auth.role)) {
    return auth.isAuthenticated ? auth.getDashboardPath() : '/login';
  }

  return true;
});

export default router;

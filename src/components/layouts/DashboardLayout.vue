<template>
  <div class="min-h-screen flex bg-canvas-white text-midnight-harbor">
    <!-- Mobile Sidebar Overlay -->
    <div
      v-if="mobileOpen"
      class="fixed inset-0 z-40 bg-midnight-harbor/30 lg:hidden"
      @click="mobileOpen = false"
    />

    <!-- Fixed Sidebar (260px) -->
    <aside
      :class="[
        'fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] shrink-0 bg-canvas-white border-r border-sea-fog flex flex-col transition-transform duration-200',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
    >
      <div class="h-18 px-6 flex items-center justify-between border-b border-sea-fog">
        <RouterLink :to="auth.getDashboardPath()" class="flex items-center gap-2 text-2xl font-extrabold text-signal-blue tracking-tight">
          <HeartPulse class="w-7 h-7 text-signal-blue" />
          <span>posyandu+</span>
        </RouterLink>
        <button
          type="button"
          class="lg:hidden p-1.5 text-slate-channel hover:text-midnight-harbor cursor-pointer"
          @click="mobileOpen = false"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <nav class="flex-1 overflow-y-auto p-4 space-y-1.5">
        <RouterLink
          v-for="item in menuItems"
          :key="item.to"
          :to="item.to"
          @click="mobileOpen = false"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition-colors',
            route.path === item.to || route.path.startsWith(item.to + '/')
              ? 'bg-ice-tint text-midnight-harbor font-bold'
              : 'text-slate-channel font-semibold hover:bg-ice-tint/50 hover:text-midnight-harbor'
          ]"
        >
          <component
            :is="item.icon"
            :class="[
              'w-5 h-5 shrink-0',
              route.path === item.to || route.path.startsWith(item.to + '/')
                ? 'text-signal-blue'
                : 'text-slate-channel'
            ]"
          />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="p-4 border-t border-sea-fog">
        <RouterLink
          to="/profile"
          @click="mobileOpen = false"
          :class="[
            'flex items-center gap-3 px-3 py-2 mb-2 rounded-2xl transition-colors',
            route.path === '/profile' ? 'bg-ice-tint' : 'bg-ice-tint/70 hover:bg-ice-tint'
          ]"
        >
          <div class="w-9 h-9 rounded-full bg-ice-tint border border-sea-fog flex items-center justify-center text-xs font-bold text-midnight-harbor shrink-0">
            {{ getInitials(auth.user?.nama_lengkap) }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-bold text-midnight-harbor truncate">{{ auth.user?.nama_lengkap }}</p>
            <p class="text-xs text-slate-channel truncate">{{ formatRoleLabel(auth.role) }}</p>
          </div>
          <UserCog class="w-4 h-4 text-signal-blue shrink-0" />
        </RouterLink>
        <button
          type="button"
          @click="handleLogout"
          class="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor transition-colors cursor-pointer"
        >
          <LogOut class="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col min-w-0">
      <header class="sticky top-0 z-30 h-18 bg-canvas-white/95 backdrop-blur-sm border-b border-sea-fog px-5 lg:px-8 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            class="lg:hidden p-2 rounded-button border border-sea-fog text-slate-channel hover:bg-ice-tint cursor-pointer"
            @click="mobileOpen = true"
          >
            <Menu class="w-5 h-5" />
          </button>
          <h1 class="text-xl lg:text-2xl font-extrabold text-midnight-harbor truncate">
            {{ title }}
          </h1>
        </div>

        <div class="flex items-center gap-3">
          <ThemeToggle />
          <span class="hidden sm:inline-flex items-center gap-1.5 bg-ice-tint text-slate-channel text-xs font-semibold px-3 py-1.5 rounded-pill">
            <ShieldCheck class="w-3.5 h-3.5 text-signal-blue" />
            {{ formatRoleLabel(auth.role) }}
          </span>

          <!-- Notification Bell (FR-12) -->
          <div class="relative">
            <button
              type="button"
              @click="toggleNotif"
              class="relative p-2.5 rounded-full border border-sea-fog text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor transition-colors cursor-pointer"
              aria-label="Notifikasi"
            >
              <Bell class="w-5 h-5" />
              <span
                v-if="notifStore.unreadCount > 0"
                class="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-signal-blue"
              />
            </button>

            <div
              v-if="notifOpen"
              class="absolute right-0 mt-2 w-80 sm:w-96 bg-canvas-white border border-sea-fog rounded-card shadow-xl z-50 overflow-hidden"
            >
              <div class="flex items-center justify-between px-4 py-3 border-b border-sea-fog">
                <span class="text-sm font-bold text-midnight-harbor">
                  Notifikasi ({{ notifStore.unreadCount }})
                </span>
                <button
                  v-if="notifStore.unreadCount > 0"
                  type="button"
                  @click="notifStore.markAllRead()"
                  class="text-xs font-semibold text-signal-blue hover:underline cursor-pointer"
                >
                  Tandai semua dibaca
                </button>
              </div>
              <div class="max-h-80 overflow-y-auto divide-y divide-sea-fog">
                <div v-if="notifStore.items.length === 0" class="p-6 text-center text-sm text-slate-channel">
                  Belum ada notifikasi.
                </div>
                <button
                  v-for="n in notifStore.items"
                  :key="n.uuid"
                  type="button"
                  @click="notifStore.markRead(n.uuid)"
                  :class="[
                    'w-full text-left p-4 hover:bg-ice-tint/50 transition-colors cursor-pointer',
                    !n.is_read ? 'bg-ice-tint/40' : ''
                  ]"
                >
                  <div class="flex items-start justify-between gap-2">
                    <p class="text-sm font-bold text-midnight-harbor">{{ n.judul }}</p>
                    <span v-if="!n.is_read" class="w-2 h-2 rounded-full bg-signal-blue shrink-0 mt-1.5" />
                  </div>
                  <p class="text-xs text-slate-channel mt-1 leading-relaxed">{{ n.pesan }}</p>
                  <p class="text-[11px] text-pale-steel mt-1.5">{{ formatDateTime(n.created_at) }}</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1 p-5 lg:p-8 max-w-[1200px] w-full mx-auto">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  HeartPulse,
  LayoutDashboard,
  Baby,
  Ruler,
  CalendarDays,
  Activity,
  Calculator,
  MessageSquareHeart,
  BookOpen,
  BarChart3,
  Building2,
  MapPin,
  Users,
  Bell,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  UserCog
} from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import ThemeToggle from '@/components/common/ThemeToggle.vue';
import { formatDateTime, formatRoleLabel, getInitials } from '@/utils/formatters';

defineProps({
  title: { type: String, default: 'Dasbor' }
});

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const notifStore = useNotificationStore();

const mobileOpen = ref(false);
const notifOpen = ref(false);

const menuItems = computed(() => {
  const role = auth.role;
  if (role === 'masyarakat') {
    return [
      { label: 'Dasbor Orang Tua', to: '/masyarakat/dashboard', icon: LayoutDashboard },
      { label: 'KMS Digital Anak', to: '/masyarakat/kms', icon: Activity },
      { label: 'Kalkulator Gizi', to: '/masyarakat/kalkulator-gizi', icon: Calculator },
      { label: 'Konsultasi Puskesmas', to: '/masyarakat/konsultasi', icon: MessageSquareHeart },
      { label: 'Artikel Edukasi', to: '/masyarakat/artikel', icon: BookOpen }
    ];
  }
  if (role === 'kader') {
    return [
      { label: 'Dasbor Kader', to: '/kader/dashboard', icon: LayoutDashboard },
      { label: 'Data Balita', to: '/kader/balita', icon: Baby },
      { label: 'Catat Pengukuran', to: '/kader/pengukuran', icon: Ruler },
      { label: 'Jadwal Posyandu', to: '/kader/jadwal', icon: CalendarDays }
    ];
  }
  if (role === 'puskesmas') {
    return [
      { label: 'Dasbor Puskesmas', to: '/puskesmas/dashboard', icon: LayoutDashboard },
      { label: 'Antrean Konsultasi', to: '/puskesmas/konsultasi', icon: MessageSquareHeart },
      { label: 'Jadwal Posyandu', to: '/kader/jadwal', icon: CalendarDays },
      { label: 'Artikel Edukasi', to: '/puskesmas/artikel', icon: BookOpen },
      { label: 'Laporan Wilayah', to: '/puskesmas/laporan', icon: BarChart3 }
    ];
  }
  return [
    { label: 'Dasbor Admin', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Data Puskesmas', to: '/admin/puskesmas', icon: Building2 },
    { label: 'Data Posyandu', to: '/admin/posyandu', icon: MapPin },
    { label: 'Akun Petugas', to: '/admin/petugas', icon: Users },
    { label: 'Artikel Edukasi', to: '/admin/artikel', icon: BookOpen },
    { label: 'Laporan Global', to: '/admin/laporan', icon: BarChart3 }
  ];
});

function toggleNotif() {
  notifOpen.value = !notifOpen.value;
  if (notifOpen.value) notifStore.fetchNotifications();
}

async function handleLogout() {
  await auth.logout();
  router.push('/login');
}

onMounted(() => {
  if (auth.isAuthenticated) {
    notifStore.fetchNotifications();
  }
});
</script>

import { defineStore } from 'pinia';
import { ref } from 'vue';
import { contentService } from '@/services/contentService';

export const useNotificationStore = defineStore('notification', () => {
  const items = ref([]);
  const unreadCount = ref(0);
  const loading = ref(false);

  async function fetchNotifications() {
    loading.value = true;
    try {
      const res = await contentService.listNotifications();
      items.value = res.data?.items || [];
      unreadCount.value = res.data?.unread_count || 0;
    } catch {
      // Silent fail for background polling
    } finally {
      loading.value = false;
    }
  }

  async function markRead(uuid) {
    await contentService.markNotificationRead(uuid);
    const target = items.value.find((i) => i.uuid === uuid);
    if (target && !target.is_read) {
      target.is_read = true;
      unreadCount.value = Math.max(0, unreadCount.value - 1);
    }
  }

  async function markAllRead() {
    await contentService.markAllNotificationsRead();
    items.value = items.value.map((i) => ({ ...i, is_read: true }));
    unreadCount.value = 0;
  }

  return { items, unreadCount, loading, fetchNotifications, markRead, markAllRead };
});

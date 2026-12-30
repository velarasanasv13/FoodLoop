import { api, isDemoMode } from './api';
import { demoStore } from './demoData';

export const notificationService = {
  async getAll() {
    if (isDemoMode()) return demoStore.getNotifications();
    return api.get('/notifications');
  },

  async markAsRead(id) {
    if (isDemoMode()) return demoStore.markNotificationRead(id);
    return api.put(`/notifications/${id}/read`);
  },
};

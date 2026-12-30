import { api, isDemoMode } from './api';
import { demoStore } from './demoData';

export const deliveryService = {
  async getMyDeliveries() {
    if (isDemoMode()) {
      return demoStore.getDeliveries();
    }
    return api.get('/deliveries/my-deliveries');
  },

  async getAvailableTasks() {
    if (isDemoMode()) {
      const list = await demoStore.getDeliveries();
      return list.filter((d) => !d.volunteerId && d.status === 'ASSIGNED');
    }
    return api.get('/deliveries/available');
  },

  async getById(id) {
    if (isDemoMode()) return demoStore.getDeliveryById(id);
    return api.get(`/deliveries/${id}`);
  },

  async updateStatus(id, status, notes = '', user = null) {
    if (isDemoMode()) return demoStore.updateDeliveryStatus(id, status, user);
    return api.put(`/deliveries/${id}/status`, { status, notes });
  },
};

import { api, isDemoMode } from './api';
import { demoStore } from './demoData';

export const requestService = {
  async create(payload, user) {
    if (isDemoMode()) return demoStore.createRequest(payload, user);
    return api.post('/requests', payload);
  },

  async getMyRequests() {
    if (isDemoMode()) return demoStore.getRequests();
    return api.get('/requests/my-requests');
  },

  async getForDonation(donationId) {
    if (isDemoMode()) {
      const all = await demoStore.getRequests();
      return all.filter((r) => String(r.donationId) === String(donationId));
    }
    return api.get(`/donations/${donationId}/requests`);
  },

  async approve(id) {
    if (isDemoMode()) return demoStore.updateRequestStatus(id, 'APPROVED');
    return api.put(`/requests/${id}/approve`);
  },

  async reject(id, reason = '') {
    if (isDemoMode()) return demoStore.updateRequestStatus(id, 'REJECTED');
    return api.put(`/requests/${id}/reject`, reason ? { reason } : undefined);
  },

  async cancel(id) {
    if (isDemoMode()) return demoStore.updateRequestStatus(id, 'CANCELLED');
    return api.put(`/requests/${id}/cancel`);
  },
};

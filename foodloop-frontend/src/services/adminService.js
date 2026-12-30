import { api, isDemoMode } from './api';
import { demoStore } from './demoData';

export const adminService = {
  async getDashboard() {
    if (isDemoMode()) return demoStore.getDashboardStats();
    return api.get('/admin/dashboard');
  },

  async getUsers(params = {}) {
    if (isDemoMode()) return demoStore.getUsers();
    return api.get('/admin/users', params);
  },

  async getDonations() {
    if (isDemoMode()) return demoStore.getDonations();
    return api.get('/donations');
  },

  async getRequests() {
    if (isDemoMode()) return demoStore.getRequests();
    return api.get('/admin/requests');
  },

  async getDeliveries() {
    if (isDemoMode()) return demoStore.getDeliveries();
    return api.get('/admin/deliveries');
  },

  async getReports(params = {}) {
    if (isDemoMode()) return demoStore.getReports();
    return api.get('/admin/reports', params);
  },

  async verifyNgo(id, approved = true) {
    if (isDemoMode()) return demoStore.verifyNgo(id, approved);
    return api.put(`/admin/ngos/${id}/verify`, { approved });
  },
};

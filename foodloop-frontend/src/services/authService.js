import { api, clearAuthToken, isDemoMode, setAuthToken, setDemoMode } from './api';
import { demoStore } from './demoData';

export const authService = {
  async register(payload) {
    if (isDemoMode()) {
      return {
        message: 'Registration preview complete.',
        user: { id: Date.now(), ...payload, verified: payload.role !== 'NGO' },
      };
    }
    const data = await api.post('/auth/register', payload, { skipAuthRedirect: true });
    if (data?.token || data?.accessToken) {
      setAuthToken(data.token || data.accessToken);
    }
    return data;
  },

  async login(credentials) {
    setDemoMode(false);
    const data = await api.post('/auth/login', credentials, { skipAuthRedirect: true });
    if (data?.token || data?.accessToken) {
      setAuthToken(data.token || data.accessToken);
    }
    return data;
  },

  async loginDemo(role) {
    setDemoMode(true);
    try {
      sessionStorage.setItem('foodloop_demo_role', role);
    } catch {
      // ignore
    }
    const user = await demoStore.loginByRole(role);
    return { user, token: null };
  },

  async logout() {
    if (isDemoMode()) {
      setDemoMode(false);
      clearAuthToken();
      return null;
    }
    try {
      await api.post('/auth/logout', undefined, { skipAuthRedirect: true });
    } finally {
      clearAuthToken();
    }
    return null;
  },

  async getMe() {
    if (isDemoMode()) {
      const savedRole = sessionStorage.getItem('foodloop_demo_role') || 'DONOR';
      return demoStore.loginByRole(savedRole);
    }
    return api.get('/auth/me', undefined, { skipAuthRedirect: true });
  },

  async forgotPassword(email) {
    if (isDemoMode()) {
      return { message: `Password reset preview link prepared for ${email}.` };
    }
    return api.post('/auth/forgot-password', { email }, { skipAuthRedirect: true });
  },
};

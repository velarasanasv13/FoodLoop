import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isDemoMode, setUnauthorizedHandler } from '../services/api';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const ROLE_HOME_ROUTES = {
  ADMIN: '/admin/dashboard',
  DONOR: '/donor/dashboard',
  NGO: '/ngo/dashboard',
  VOLUNTEER: '/volunteer/dashboard',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoModeState] = useState(() => isDemoMode());

  const clearSession = useCallback(() => {
    setUser(null);
    setDemoModeState(false);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
    });
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const hasSessionMarker =
          isDemoMode() || sessionStorage.getItem('foodloop_has_session') === 'true';
        if (!hasSessionMarker) {
          if (active) setLoading(false);
          return;
        }
        const me = await authService.getMe();
        if (active && me) {
          setUser(me.user || me);
          setDemoModeState(isDemoMode());
        }
      } catch {
        if (active) {
          setUser(null);
          sessionStorage.removeItem('foodloop_has_session');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials, rememberSession = false) => {
    const res = await authService.login(credentials);
    const loggedInUser = res?.user || res;
    setUser(loggedInUser);
    setDemoModeState(false);
    if (rememberSession) {
      sessionStorage.setItem('foodloop_has_session', 'true');
    } else {
      sessionStorage.removeItem('foodloop_has_session');
    }
    return loggedInUser;
  }, []);

  const loginDemo = useCallback(async (role) => {
    const res = await authService.loginDemo(role);
    setUser(res.user);
    setDemoModeState(true);
    sessionStorage.setItem('foodloop_has_session', 'true');
    return res.user;
  }, []);

  const register = useCallback(async (payload) => {
    return authService.register(payload);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      sessionStorage.removeItem('foodloop_has_session');
      setUser(null);
      setDemoModeState(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      demoMode,
      isAuthenticated: Boolean(user),
      role: user?.role || null,
      dashboardHome: user?.role ? ROLE_HOME_ROUTES[user.role] || '/' : '/login',
      login,
      loginDemo,
      register,
      logout,
    }),
    [user, loading, demoMode, login, loginDemo, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider');
  return ctx;
}

/**
 * Centralized native Fetch API client for FoodLoop.
 * Base URL: http://localhost:8080/api (override with VITE_API_BASE_URL)
 *
 * Security note:
 * - Supports HttpOnly cookie sessions via `credentials: 'include'` (recommended for production).
 * - Also supports in-memory bearer tokens for local Spring Boot development.
 *   In-memory tokens are cleared on page reload (never stored blindly in localStorage),
 *   limiting XSS token-theft exposure. When "Remember session" is checked on login,
 *   the app optionally mirrors only a short-lived marker to sessionStorage if the backend
 *   does not issue an HttpOnly cookie.
 */

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '/api' : 'http://localhost:8080/api')
).replace(/\/$/, '');

const DEMO_FLAG_KEY = 'foodloop_demo_mode';

let inMemoryToken = null;
let unauthorizedHandler = null;

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function setAuthToken(token) {
  inMemoryToken = token || null;
}

export function getAuthToken() {
  return inMemoryToken;
}

export function clearAuthToken() {
  inMemoryToken = null;
}

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export function isDemoMode() {
  try {
    return sessionStorage.getItem(DEMO_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setDemoMode(enabled) {
  try {
    if (enabled) {
      sessionStorage.setItem(DEMO_FLAG_KEY, 'true');
    } else {
      sessionStorage.removeItem(DEMO_FLAG_KEY);
      sessionStorage.removeItem('foodloop_demo_role');
    }
  } catch {
    // Ignore storage errors in private browsing modes
  }
}

function buildUrl(endpoint, params) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const raw = `${API_BASE_URL}${path}`;
  const base = raw.startsWith('http://') || raw.startsWith('https://') ? undefined : window.location.origin;
  const url = new URL(raw, base);

  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
}

export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body = undefined,
    params = undefined,
    headers = {},
    signal = undefined,
    skipAuthRedirect = false,
  } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (!isFormData && body !== undefined && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (inMemoryToken && !requestHeaders.Authorization) {
    requestHeaders.Authorization = `Bearer ${inMemoryToken}`;
  }

  const fetchConfig = {
    method,
    headers: requestHeaders,
    credentials: 'include',
    signal,
  };

  if (body !== undefined) {
    fetchConfig.body = isFormData ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(buildUrl(endpoint, params), fetchConfig);
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(
      'Unable to connect right now. Please check your connection and try again.',
      0,
      { networkError: true, cause: err.message }
    );
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      (typeof data === 'string' && data.trim()) ||
      `Request failed with status ${response.status}`;

    if (response.status === 401 && !skipAuthRedirect && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }

    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const api = {
  get: (endpoint, params, options = {}) =>
    apiRequest(endpoint, { ...options, method: 'GET', params }),
  post: (endpoint, body, options = {}) =>
    apiRequest(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options = {}) =>
    apiRequest(endpoint, { ...options, method: 'PUT', body }),
  patch: (endpoint, body, options = {}) =>
    apiRequest(endpoint, { ...options, method: 'PATCH', body }),
  delete: (endpoint, options = {}) =>
    apiRequest(endpoint, { ...options, method: 'DELETE' }),
};

export function resolveImageUrl(imagePath, fallback) {
  if (!imagePath) return fallback;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:') || imagePath.startsWith('blob:')) {
    return imagePath;
  }
  const serverOrigin = API_BASE_URL.startsWith('http')
    ? API_BASE_URL.replace(/\/api$/, '')
    : '';
  return `${serverOrigin}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
}

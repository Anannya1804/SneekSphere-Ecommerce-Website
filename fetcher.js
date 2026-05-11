const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

let _token = null;
let _refreshPromise = null;

export const setAuthToken = (token) => {
  _token = token;
};

export const getAuthToken = () => _token;

/**
 * Attempt to refresh the access token using the httpOnly refresh cookie.
 * Returns the new token or null on failure.
 */
const attemptRefresh = async () => {
  // Deduplicate concurrent refresh calls
  if (_refreshPromise) return _refreshPromise;

  _refreshPromise = (async () => {
    try {
      const res = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) return null;
      const data = await res.json();
      const newToken = data.data?.token || data.token;
      if (newToken) {
        _token = newToken;
        return newToken;
      }
      return null;
    } catch {
      return null;
    } finally {
      _refreshPromise = null;
    }
  })();

  return _refreshPromise;
};

/**
 * Enhanced fetch wrapper with credentials, auth header, and auto-refresh on 401.
 */
export const fetcher = async (endpoint, options = {}) => {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (_token) {
    headers["Authorization"] = `Bearer ${_token}`;
  }

  const isAbsolute = endpoint.startsWith("http");
  const url = isAbsolute ? endpoint : `${BASE_URL}${endpoint}`;

  let response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  // Auto-refresh on "Token expired"
  if (response.status === 401) {
    const cloned = response.clone();
    let body;
    try { body = await cloned.json(); } catch { body = {}; }

    if (body.message === 'Token expired') {
      const newToken = await attemptRefresh();
      if (newToken) {
        // Retry original request with new token
        headers["Authorization"] = `Bearer ${newToken}`;
        response = await fetch(url, {
          ...options,
          headers,
          credentials: 'include',
        });
      }
    }
  }

  let data;
  const contentType = response.headers.get("content-type");

  if (contentType && contentType.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = new Error(data?.message || `HTTP error! status: ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};

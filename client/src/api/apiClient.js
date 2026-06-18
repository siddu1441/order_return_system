import axios from 'axios';

let _store = null;

/**
 * Call this once from main.jsx to inject the Redux store
 * so the interceptor can read the token without circular imports.
 */
export function setStore(store) {
  _store = store;
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ── Request Interceptor ─────────────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    if (_store) {
      const token = _store.getState().auth.token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response Interceptor ────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401 && _store) {
      const state = _store.getState();
      // Only auto-logout if user was already authenticated (expired token).
      // Skip if there's no token (e.g. during a login attempt) to let
      // the auth slice handle the error normally.
      if (state.auth.token) {
        import('../features/auth/authSlice').then(({ logout }) => {
          _store.dispatch(logout());
        });
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;

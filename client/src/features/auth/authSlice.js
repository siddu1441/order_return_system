import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../../api/apiClient';

// ── Helpers ─────────────────────────────────────────────────
function loadAuthState() {
  try {
    const token = localStorage.getItem('auth_token');
    const user = JSON.parse(localStorage.getItem('auth_user'));
    if (token && user) {
      return { token, user };
    }
  } catch {
    // Corrupted storage — ignore
  }
  return { token: null, user: null };
}

function saveAuthState(token, user) {
  try {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
  } catch {
    // Storage full or private mode — silently fail
  }
}

function clearAuthState() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
}

// ── Async Thunk ─────────────────────────────────────────────
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      return response.data; // { token, user }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Login failed. Please check your credentials.';
      return rejectWithValue(message);
    }
  },
);

// ── Slice ───────────────────────────────────────────────────
const persisted = loadAuthState();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: persisted.user,
    token: persisted.token,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
      clearAuthState();
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
        saveAuthState(action.payload.token, action.payload.user);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'An unexpected error occurred.';
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;

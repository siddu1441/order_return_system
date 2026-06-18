import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../../api/apiClient';

// ── Async Thunks ────────────────────────────────────────────
export const fetchReturns = createAsyncThunk(
  'returns/fetchReturns',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/returns');
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Failed to fetch returns.',
      );
    }
  },
);

export const fetchReturnById = createAsyncThunk(
  'returns/fetchReturnById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/returns/${id}`);
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Failed to fetch return details.',
      );
    }
  },
);

export const createReturn = createAsyncThunk(
  'returns/createReturn',
  async ({ order_id, reason, condition }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/returns', {
        order_id,
        reason,
        condition,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Failed to create return request.',
      );
    }
  },
);

export const updateReturnStatus = createAsyncThunk(
  'returns/updateReturnStatus',
  async ({ id, status, admin_notes }, { rejectWithValue }) => {
    try {
      const response = await apiClient.patch(`/returns/${id}`, {
        status,
        admin_notes,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Failed to update return status.',
      );
    }
  },
);

// ── Slice ───────────────────────────────────────────────────
const returnsSlice = createSlice({
  name: 'returns',
  initialState: {
    items: [],
    selectedReturn: null,
    status: 'idle',
    error: null,
  },
  reducers: {
    clearSelectedReturn(state) {
      state.selectedReturn = null;
    },
    clearReturnsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchReturns
      .addCase(fetchReturns.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchReturns.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchReturns.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // fetchReturnById
      .addCase(fetchReturnById.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchReturnById.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.selectedReturn = action.payload;
      })
      .addCase(fetchReturnById.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // createReturn
      .addCase(createReturn.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(createReturn.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items.unshift(action.payload);
      })
      .addCase(createReturn.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // updateReturnStatus
      .addCase(updateReturnStatus.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(updateReturnStatus.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const updated = action.payload;
        state.selectedReturn = updated;
        const idx = state.items.findIndex((r) => r.id === updated.id);
        if (idx !== -1) state.items[idx] = updated;
      })
      .addCase(updateReturnStatus.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { clearSelectedReturn, clearReturnsError } = returnsSlice.actions;
export default returnsSlice.reducer;

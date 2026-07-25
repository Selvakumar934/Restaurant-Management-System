import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchOrders = createAsyncThunk('orders/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const response = await api.get('/orders', { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
  }
});

export const createOrder = createAsyncThunk('orders/create', async (orderData, { rejectWithValue }) => {
  try {
    const response = await api.post('/orders', orderData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create order');
  }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState: { orders: [], currentOrder: null, total: 0, page: 1, loading: false, error: null },
  reducers: {
    setCurrentOrder: (state, action) => { state.currentOrder = action.payload; },
    addOrder: (state, action) => { state.orders.unshift(action.payload); },
    updateOrderStatus: (state, action) => {
      const idx = state.orders.findIndex((o) => o._id === action.payload._id);
      if (idx !== -1) state.orders[idx] = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.data?.orders || [];
        state.total = action.payload.pagination?.total || 0;
        state.page = action.payload.pagination?.page || 1;
      })
      .addCase(fetchOrders.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createOrder.fulfilled, (state, action) => { state.orders.unshift(action.payload.data?.order); });
  },
});

export const { setCurrentOrder, addOrder, updateOrderStatus } = orderSlice.actions;
export default orderSlice.reducer;

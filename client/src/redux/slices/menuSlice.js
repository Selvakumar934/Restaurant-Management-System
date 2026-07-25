import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchMenuItems = createAsyncThunk(
  'menu/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get('/menu', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch menu');
    }
  }
);

export const fetchMenuCategories = createAsyncThunk(
  'menu/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/menu/categories');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const createMenuItem = createAsyncThunk(
  'menu/create',
  async (menuData, { rejectWithValue }) => {
    try {
      const response = await api.post('/menu', menuData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create menu item');
    }
  }
);

export const updateMenuItem = createAsyncThunk(
  'menu/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/menu/${id}`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update menu item');
    }
  }
);

export const deleteMenuItem = createAsyncThunk(
  'menu/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/menu/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete menu item');
    }
  }
);

const menuSlice = createSlice({
  name: 'menu',
  initialState: {
    items: [],
    categories: [],
    featuredItems: [],
    loading: false,
    error: null,
    filters: {
      category: null,
      search: '',
      vegetarian: false,
      vegan: false,
      glutenFree: false,
    },
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        category: null,
        search: '',
        vegetarian: false,
        vegan: false,
        glutenFree: false,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMenuItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMenuItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || action.payload || [];
      })
      .addCase(fetchMenuItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMenuCategories.fulfilled, (state, action) => {
        state.categories = action.payload?.data || action.payload || [];
      })
      .addCase(createMenuItem.fulfilled, (state, action) => {
        state.items.push(action.payload?.data || action.payload);
      })
      .addCase(updateMenuItem.fulfilled, (state, action) => {
        const updated = action.payload?.data || action.payload;
        const index = state.items.findIndex((item) => item._id === updated._id);
        if (index !== -1) state.items[index] = updated;
      })
      .addCase(deleteMenuItem.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item._id !== action.payload);
      });
  },
});

export const { setFilters, clearFilters } = menuSlice.actions;
export default menuSlice.reducer;

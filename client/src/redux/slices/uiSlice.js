import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarCollapsed: false,
    darkMode: localStorage.getItem('darkMode') === 'true',
    notifications: [],
    loading: false,
  },
  reducers: {
    toggleSidebar: (state) => { state.sidebarCollapsed = !state.sidebarCollapsed; },
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
      document.documentElement.classList.toggle('dark', state.darkMode);
    },
    addNotification: (state, action) => { state.notifications.unshift(action.payload); },
    clearNotifications: (state) => { state.notifications = []; },
    setLoading: (state, action) => { state.loading = action.payload; },
  },
});

export const { toggleSidebar, toggleDarkMode, addNotification, clearNotifications, setLoading } = uiSlice.actions;
export default uiSlice.reducer;

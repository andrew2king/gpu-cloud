import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface NotificationState {
  open: boolean;
  message: string;
  severity?: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  variant?: 'standard' | 'filled' | 'outlined';
  autoHideDuration?: number | null;
}

export interface UIState {
  notification: NotificationState | null;
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  loading: boolean;
  loadingMessage?: string;
}

const initialState: UIState = {
  notification: null,
  sidebarOpen: true,
  theme: 'light',
  loading: false,
  loadingMessage: undefined,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showNotification: (state, action: PayloadAction<Omit<NotificationState, 'open'>>) => {
      state.notification = {
        open: true,
        ...action.payload,
      };
    },
    clearNotification: (state) => {
      state.notification = null;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
    },
    setLoading: (state, action: PayloadAction<{ loading: boolean; message?: string }>) => {
      state.loading = action.payload.loading;
      state.loadingMessage = action.payload.message;
    },
    showLoading: (state, action: PayloadAction<string>) => {
      state.loading = true;
      state.loadingMessage = action.payload;
    },
    hideLoading: (state) => {
      state.loading = false;
      state.loadingMessage = undefined;
    },
  },
});

export const {
  showNotification,
  clearNotification,
  toggleSidebar,
  setSidebarOpen,
  setTheme,
  setLoading,
  showLoading,
  hideLoading,
} = uiSlice.actions;

export default uiSlice.reducer;
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import gpuRentalReducer from './slices/gpuRentalSlice';
import serverlessGpuReducer from './slices/serverlessGpuSlice';
import modelServicesReducer from './slices/modelServicesSlice';
import billingReducer from './slices/billingSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    gpuRental: gpuRentalReducer,
    serverlessGpu: serverlessGpuReducer,
    modelServices: modelServicesReducer,
    billing: billingReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
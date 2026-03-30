import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface GpuRentalState {
  gpus: any[];
  currentGpu: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: GpuRentalState = {
  gpus: [],
  currentGpu: null,
  loading: false,
  error: null,
};

const gpuRentalSlice = createSlice({
  name: 'gpuRental',
  initialState,
  reducers: {
    fetchGpusStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchGpusSuccess: (state, action: PayloadAction<any[]>) => {
      state.gpus = action.payload;
      state.loading = false;
    },
    fetchGpusFailure: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setCurrentGpu: (state, action: PayloadAction<any>) => {
      state.currentGpu = action.payload;
    },
  },
});

export const { fetchGpusStart, fetchGpusSuccess, fetchGpusFailure, setCurrentGpu } = gpuRentalSlice.actions;
export default gpuRentalSlice.reducer;
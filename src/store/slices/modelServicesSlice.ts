import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ModelServicesState {
  services: any[];
  currentService: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: ModelServicesState = {
  services: [],
  currentService: null,
  loading: false,
  error: null,
};

const modelServicesSlice = createSlice({
  name: 'modelServices',
  initialState,
  reducers: {
    fetchServicesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchServicesSuccess: (state, action: PayloadAction<any[]>) => {
      state.services = action.payload;
      state.loading = false;
    },
    fetchServicesFailure: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setCurrentService: (state, action: PayloadAction<any>) => {
      state.currentService = action.payload;
    },
  },
});

export const { 
  fetchServicesStart, 
  fetchServicesSuccess, 
  fetchServicesFailure, 
  setCurrentService 
} = modelServicesSlice.actions;
export default modelServicesSlice.reducer;
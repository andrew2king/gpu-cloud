import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ServerlessGpuState {
  functions: any[];
  currentFunction: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: ServerlessGpuState = {
  functions: [],
  currentFunction: null,
  loading: false,
  error: null,
};

const serverlessGpuSlice = createSlice({
  name: 'serverlessGpu',
  initialState,
  reducers: {
    fetchFunctionsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchFunctionsSuccess: (state, action: PayloadAction<any[]>) => {
      state.functions = action.payload;
      state.loading = false;
    },
    fetchFunctionsFailure: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setCurrentFunction: (state, action: PayloadAction<any>) => {
      state.currentFunction = action.payload;
    },
  },
});

export const { 
  fetchFunctionsStart, 
  fetchFunctionsSuccess, 
  fetchFunctionsFailure, 
  setCurrentFunction 
} = serverlessGpuSlice.actions;
export default serverlessGpuSlice.reducer;
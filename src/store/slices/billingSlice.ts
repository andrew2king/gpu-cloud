import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface BillingState {
  bills: any[];
  currentBill: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: BillingState = {
  bills: [],
  currentBill: null,
  loading: false,
  error: null,
};

const billingSlice = createSlice({
  name: 'billing',
  initialState,
  reducers: {
    fetchBillsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchBillsSuccess: (state, action: PayloadAction<any[]>) => {
      state.bills = action.payload;
      state.loading = false;
    },
    fetchBillsFailure: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setCurrentBill: (state, action: PayloadAction<any>) => {
      state.currentBill = action.payload;
    },
  },
});

export const { 
  fetchBillsStart, 
  fetchBillsSuccess, 
  fetchBillsFailure, 
  setCurrentBill 
} = billingSlice.actions;
export default billingSlice.reducer;
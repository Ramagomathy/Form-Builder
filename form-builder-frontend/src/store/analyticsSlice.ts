import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface AnalyticsState {
  showAnalytics: boolean;
  advancedAnalytics: boolean;
}

const initialState: AnalyticsState = {
  showAnalytics: false, // Basic analytics disabled by default
  advancedAnalytics: false, // Advanced analytics disabled by default
};

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    setShowAnalytics: (state, action: PayloadAction<boolean>) => {
      state.showAnalytics = action.payload;
      // If disabling basic analytics, also disable advanced
      if (!action.payload) {
        state.advancedAnalytics = false;
      }
    },
    enableAnalytics: (state) => {
      state.showAnalytics = true;
    },
    disableAnalytics: (state) => {
      state.showAnalytics = false;
      state.advancedAnalytics = false;
    },
    enableAdvancedAnalytics: (state) => {
      state.advancedAnalytics = true;
    },
    disableAdvancedAnalytics: (state) => {
      state.advancedAnalytics = false;
    },
  },
});

export const { 
  setShowAnalytics, 
  enableAnalytics, 
  disableAnalytics,
  enableAdvancedAnalytics,
  disableAdvancedAnalytics
} = analyticsSlice.actions;
export default analyticsSlice.reducer;


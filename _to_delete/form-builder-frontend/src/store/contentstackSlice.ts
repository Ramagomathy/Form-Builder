import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ContentstackEnvironment {
  name: string;
  uid: string;
  servers: Array<{
    name: string;
  }>;
}

interface ContentstackState {
  isConnected: boolean;
  apiKey: string;
  managementToken: string;
  region: string;
  stackName: string;
  environments: ContentstackEnvironment[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ContentstackState = {
  isConnected: false,
  apiKey: '',
  managementToken: '',
  region: 'us',
  stackName: '',
  environments: [],
  isLoading: false,
  error: null,
};

const contentstackSlice = createSlice({
  name: 'contentstack',
  initialState,
  reducers: {
    setConnection: (
      state,
      action: PayloadAction<{
        apiKey: string;
        managementToken: string;
        region: string;
        stackName: string;
      }>
    ) => {
      state.apiKey = action.payload.apiKey;
      state.managementToken = action.payload.managementToken;
      state.region = action.payload.region;
      state.stackName = action.payload.stackName;
      state.isConnected = true;
      state.error = null;
    },

    setEnvironments: (state, action: PayloadAction<ContentstackEnvironment[]>) => {
      state.environments = action.payload;
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    disconnect: (state) => {
      state.isConnected = false;
      state.apiKey = '';
      state.managementToken = '';
      state.region = 'us';
      state.stackName = '';
      state.environments = [];
      state.error = null;
    },
  },
});

export const {
  setConnection,
  setEnvironments,
  setLoading,
  setError,
  disconnect,
} = contentstackSlice.actions;

export default contentstackSlice.reducer;


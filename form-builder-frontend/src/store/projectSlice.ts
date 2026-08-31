import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ProjectEnvironment } from '../api/projectApi';

export type { ProjectEnvironment };

interface ProjectState {
  isConnected: boolean;
  projectName: string;
  projectKey: string;
  accessToken: string;
  region: string;
  environments: ProjectEnvironment[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ProjectState = {
  isConnected: false,
  projectName: '',
  projectKey: '',
  accessToken: '',
  region: 'us',
  environments: [],
  isLoading: false,
  error: null,
};

const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    setConnection: (
      state,
      action: PayloadAction<{
        projectName: string;
        projectKey: string;
        accessToken: string;
        region: string;
      }>
    ) => {
      state.projectName = action.payload.projectName;
      state.projectKey = action.payload.projectKey;
      state.accessToken = action.payload.accessToken;
      state.region = action.payload.region;
      state.isConnected = true;
      state.error = null;
    },

    setEnvironments: (state, action: PayloadAction<ProjectEnvironment[]>) => {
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
      state.projectName = '';
      state.projectKey = '';
      state.accessToken = '';
      state.region = 'us';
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
} = projectSlice.actions;

export default projectSlice.reducer;

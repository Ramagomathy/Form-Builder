import { configureStore } from '@reduxjs/toolkit';
import pagesReducer from './pagesSlice';
import projectReducer from './projectSlice';
import formReducer from './formSlice';
import analyticsReducer from './analyticsSlice';

export const store = configureStore({
  reducer: {
    pages: pagesReducer,
    project: projectReducer,
    form: formReducer,
    analytics: analyticsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

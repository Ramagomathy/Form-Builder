// Central export file for Redux store
export { store } from './store';
export type { RootState, AppDispatch } from './store';
export { useAppDispatch, useAppSelector } from './hooks';
export { setFormType, setFormDetails, resetForm } from './formSlice';


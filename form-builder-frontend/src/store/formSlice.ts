import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface FormState {
  currentForm: {
    uid: string | null;
    title: string;
    description: string;
    isMultiple: boolean;
    type: 'single' | 'multiple';
    page_count?: number;
    analytics: boolean;
    advanced_analytics: boolean;
  };
}

// Load persisted form data from localStorage
const loadPersistedFormData = (): FormState => {
  try {
    const persistedForm = localStorage.getItem('formBuilderCurrentForm');
    if (persistedForm) {
      const parsedForm = JSON.parse(persistedForm);
      console.log('📦 Loaded form data from localStorage:', parsedForm);
      return {
        currentForm: {
          uid: parsedForm.uid || null,
          title: parsedForm.title || '',
          description: parsedForm.description || '',
          isMultiple: parsedForm.isMultiple || false,
          type: parsedForm.type || 'single',
          page_count: parsedForm.page_count || 0,
          analytics: parsedForm.analytics || false,
          advanced_analytics: parsedForm.advanced_analytics || false,
        },
      };
    }
  } catch (error) {
    console.error('Failed to load persisted form data:', error);
  }
  
  // Return default initial state if nothing is persisted
  return {
    currentForm: {
      uid: null,
      title: '',
      description: '',
      isMultiple: false,
      type: 'single',
      page_count: 0,
      analytics: false,
      advanced_analytics: false,
    },
  };
};

const initialState: FormState = loadPersistedFormData();

// Helper function to save form data to localStorage
const saveFormToLocalStorage = (formData: FormState['currentForm']) => {
  try {
    localStorage.setItem('formBuilderCurrentForm', JSON.stringify(formData));
  } catch (error) {
    console.error('Failed to save form data to localStorage:', error);
  }
};

const formSlice = createSlice({
  name: 'form',
  initialState,
  reducers: {
    setFormType: (state, action: PayloadAction<'single' | 'multiple'>) => {
      state.currentForm.type = action.payload as 'single' | 'multiple';
      state.currentForm.isMultiple = action.payload === 'multiple';
      saveFormToLocalStorage(state.currentForm);
    },
    setFormDetails: (
      state,
      action: PayloadAction<{
        uid: string;
        title: string;
        description: string;
        type: 'single' | 'multiple';
        page_count?: number;
      }>
    ) => {
      state.currentForm.uid = action.payload.uid || null;
      state.currentForm.title = action.payload.title;
      state.currentForm.description = action.payload.description;
      state.currentForm.type = action.payload.type;
      state.currentForm.isMultiple = action.payload.type === 'multiple';
      state.currentForm.page_count = action.payload.page_count || 0;
      saveFormToLocalStorage(state.currentForm);
    },
    resetForm: (state) => {
      state.currentForm = {
        uid: null,
        title: '',
        description: '',
        isMultiple: false,
        type: 'single',
        analytics: false,
        advanced_analytics: false,
        page_count: 0,
      };
      // Clear localStorage when resetting
      localStorage.removeItem('formBuilderCurrentForm');
      console.log('🗑️ Cleared form data from localStorage');
    },
  },
});

export const { setFormType, setFormDetails, resetForm } = formSlice.actions;
export default formSlice.reducer;


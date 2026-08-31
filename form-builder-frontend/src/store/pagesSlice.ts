import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FormComponent } from '../context/FormContext';

export interface Page {
  id: string;
  title: string;
  components: FormComponent[];
}

interface PagesState {
  pages: Page[];
  currentPageId: string;
  hasUnsavedChanges: boolean;
  lastSavedState: string; // JSON string of pages for comparison
}

// Initialize with default page
const defaultPage: Page = {
  id: 'page-1',
  title: 'Page 1',
  components: [
    {
      id: `title-${Date.now()}`,
      label: 'Form Title',
      value: 'title',
      htmlElement: 'h2',
    },
    {
      id: `description-${Date.now() + 1}`,
      label: 'This is a brief description of your form. You can edit this text.',
      value: 'description',
      htmlElement: 'p',
    },
    {
      id: `button-${Date.now() + 2}`,
      label: 'Submit',
      value: 'button',
      htmlElement: 'button',
      buttonType: 'primary',
    },
  ],
};

// Load persisted pages data from localStorage
const loadPersistedPagesData = (): PagesState => {
  try {
    const persistedPages = localStorage.getItem('formBuilderPages');
    if (persistedPages) {
      const parsedData = JSON.parse(persistedPages);
      console.log('📦 Loaded pages data from localStorage:', parsedData);
      return {
        pages: parsedData.pages || [defaultPage],
        currentPageId: parsedData.currentPageId || 'page-1',
        hasUnsavedChanges: parsedData.hasUnsavedChanges !== undefined ? parsedData.hasUnsavedChanges : true,
        lastSavedState: parsedData.lastSavedState || '',
      };
    }
  } catch (error) {
    console.error('Failed to load persisted pages data:', error);
  }
  
  // Return default initial state if nothing is persisted
  return {
    pages: [defaultPage],
    currentPageId: 'page-1',
    hasUnsavedChanges: true,
    lastSavedState: '',
  };
};

const initialState: PagesState = loadPersistedPagesData();

// Helper function to save pages data to localStorage
const savePagesToLocalStorage = (pagesState: PagesState) => {
  try {
    localStorage.setItem('formBuilderPages', JSON.stringify(pagesState));
  } catch (error) {
    console.error('Failed to save pages data to localStorage:', error);
  }
};

const pagesSlice = createSlice({
  name: 'pages',
  initialState,
  reducers: {
    addPage: (state) => {
      const pageNumber = state.pages.length + 1;
      const newPage: Page = {
        id: `page-${pageNumber}`,
        title: `Page ${pageNumber}`,
        components: [],
      };
      state.pages.push(newPage);
      state.currentPageId = newPage.id;
      state.hasUnsavedChanges = true;
      savePagesToLocalStorage(state);
    },
    
    deletePage: (state, action: PayloadAction<string>) => {
      if (state.pages.length > 1) {
        const pageIndex = state.pages.findIndex(p => p.id === action.payload);
        if (pageIndex !== -1) {
          state.pages.splice(pageIndex, 1);
          
          state.pages.forEach((page, index) => {
            const newPageNumber = index + 1;
            page.id = `page-${newPageNumber}`;
            page.title = `Page ${newPageNumber}`;
          });
          
            if (state.currentPageId === action.payload) {
            state.currentPageId = state.pages[0].id;
          } else {
            const currentIndex = pageIndex > 0 ? pageIndex - 1 : 0;
            if (currentIndex < state.pages.length) {
              state.currentPageId = state.pages[currentIndex].id;
            }
          }   
          state.hasUnsavedChanges = true;
          savePagesToLocalStorage(state);
        }
      }
    },
    
    setCurrentPage: (state, action: PayloadAction<string>) => {
      state.currentPageId = action.payload;
      savePagesToLocalStorage(state);
    },
    
    updatePageTitle: (state, action: PayloadAction<{ pageId: string; title: string }>) => {
      const page = state.pages.find(p => p.id === action.payload.pageId);
      if (page) {
        page.title = action.payload.title;
        state.hasUnsavedChanges = true;
        savePagesToLocalStorage(state);
      }
    },
    
    updatePageComponents: (state, action: PayloadAction<{ pageId: string; components: FormComponent[] }>) => {
      const page = state.pages.find(p => p.id === action.payload.pageId);
      if (page) {
        page.components = action.payload.components;
        state.hasUnsavedChanges = true;
        savePagesToLocalStorage(state);
      }
    },
    
    setPages: (state, action: PayloadAction<Page[]>) => {
      state.pages = action.payload;
      // Set currentPageId to the first page if pages exist
      if (action.payload.length > 0) {
        state.currentPageId = action.payload[0].id;
      }
      // When loading pages from API, mark as no unsaved changes and save state
      state.hasUnsavedChanges = false;
      state.lastSavedState = JSON.stringify(action.payload);
      savePagesToLocalStorage(state);
    },

    markAsSaved: (state) => {
      state.hasUnsavedChanges = false;
      state.lastSavedState = JSON.stringify(state.pages);
      savePagesToLocalStorage(state);
    },

    markAsChanged: (state) => {
      state.hasUnsavedChanges = true;
      savePagesToLocalStorage(state);
    },

    resetPages: (state) => {
      state.pages = [defaultPage];
      state.currentPageId = 'page-1';
      state.hasUnsavedChanges = true;
      state.lastSavedState = '';
      // Clear localStorage when resetting
      localStorage.removeItem('formBuilderPages');
      console.log('🗑️ Cleared pages data from localStorage');
    },
  },
});

export const {
  addPage,
  deletePage,
  setCurrentPage,
  updatePageTitle,
  updatePageComponents,
  setPages,
  markAsSaved,
  markAsChanged,
  resetPages,
} = pagesSlice.actions;

export default pagesSlice.reducer;


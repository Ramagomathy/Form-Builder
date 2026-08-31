/**
 * Form Service
 * Handles form data operations and rendering logic
 */

import {
  allForms,
  getFormById,
  getAllForms,
  getFormsByType,
  type FormData,
  type FormComponent,
  type FormPage,
  stackConfig
} from '../mocks/formMocks';

/**
 * Get stack configuration
 */
export const getStackConfig = () => {
  return stackConfig;
};

/**
 * Get all available forms
 */
export const fetchAllForms = async (): Promise<FormData[]> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));
  return getAllForms();
};

/**
 * Get form by ID
 */
export const fetchFormById = async (formId: string): Promise<FormData | null> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 300));
  const form = getFormById(formId);
  return form || null;
};

/**
 * Get forms by type
 */
export const fetchFormsByType = async (type: 'single' | 'multiple'): Promise<FormData[]> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 400));
  return getFormsByType(type);
};

/**
 * Publish form to the form-builder backend
 */
export const publishForm = async (formData: FormData): Promise<{
  success: boolean;
  message: string;
  data?: FormData;
}> => {
  // Simulate API call to the form-builder backend
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  console.log('Publishing Form Data:', formData);
  
  // In a real implementation, this would call the form-builder backend
  // For now, we'll just return success
  return {
    success: true,
    message: 'Form published successfully',
    data: {
      ...formData,
      timestamp: new Date().toISOString(),
      status: 'published'
    }
  };
};

/**
 * Save form as draft
 */
export const saveDraft = async (formData: FormData): Promise<{
  success: boolean;
  message: string;
  data?: FormData;
}> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 800));
  
  return {
    success: true,
    message: 'Form saved as draft',
    data: {
      ...formData,
      timestamp: new Date().toISOString(),
      status: 'draft'
    }
  };
};

/**
 * Validate form data
 */
export const validateForm = (formData: Partial<FormData>): {
  valid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];
  
  if (!formData.form?.title) {
    errors.push('Form title is required');
  }
  
  if (!formData.pages || formData.pages.length === 0) {
    errors.push('Form must have at least one page');
  }
  
  if (formData.pages) {
    formData.pages.forEach((page, pageIndex) => {
      if (!page.title) {
        errors.push(`Page ${pageIndex + 1} is missing a title`);
      }
      
      if (!page.components || page.components.length === 0) {
        errors.push(`Page ${pageIndex + 1} must have at least one component`);
      }
    });
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Get form metadata
 */
export const getFormMetadata = (formId: string) => {
  const form = getFormById(formId);
  if (!form) return null;
  
  return {
    id: form.form.id,
    title: form.form.title,
    description: form.form.description,
    type: form.form.type,
    pageCount: form.pages.length,
    componentCount: form.pages.reduce((total, page) => total + page.components.length, 0),
    status: form.status,
    version: form.version,
    lastUpdated: form.timestamp
  };
};

/**
 * Get form statistics
 */
export const getFormStatistics = () => {
  const forms = getAllForms();
  
  return {
    totalForms: forms.length,
    singlePageForms: forms.filter(f => f.form.type === 'single').length,
    multiPageForms: forms.filter(f => f.form.type === 'multiple').length,
    publishedForms: forms.filter(f => f.status === 'published').length,
    draftForms: forms.filter(f => f.status === 'draft').length,
    totalPages: forms.reduce((total, form) => total + form.pages.length, 0),
    totalComponents: forms.reduce((total, form) => 
      total + form.pages.reduce((pageTotal, page) => 
        pageTotal + page.components.length, 0
      ), 0
    )
  };
};

/**
 * Export form as JSON
 */
export const exportFormAsJSON = (formId: string): string | null => {
  const form = getFormById(formId);
  if (!form) return null;
  
  return JSON.stringify(form, null, 2);
};

/**
 * Import form from JSON
 */
export const importFormFromJSON = (jsonString: string): {
  success: boolean;
  data?: FormData;
  error?: string;
} => {
  try {
    const formData = JSON.parse(jsonString) as FormData;
    const validation = validateForm(formData);
    
    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors.join(', ')
      };
    }
    
    return {
      success: true,
      data: formData
    };
  } catch (error) {
    return {
      success: false,
      error: 'Invalid JSON format'
    };
  }
};

// Export form mocks for direct use
export { allForms, checkBalanceForm, transferFundsForm, applyLoanForm, openAccountForm } from '../mocks/formMocks';


/**
 * API functions for fetching forms and managing fields
 * API functions for fetching forms and managing fields
 * 
 * These functions handle retrieving form data and CRUD operations for fields.
 */

import { formTemplates, type FormTemplate } from '../templates/formTemplates';
import type { FormData } from '../templates/formDataTemplates';
import type { FormComponent } from '../context/FormContext';

/**
 * Get all available forms/templates
 * @returns Promise<FormTemplate[]>
 */
export const getForms = async (): Promise<FormTemplate[]> => {

  const url = new URL(`${import.meta.env.VITE_API_URL}/forms`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
       'Content-Type': 'application/json',
       'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
       'user_id': import.meta.env.VITE_USER_ID,
       },
  });

  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('API Error:', errorText);
    throw new Error('Failed to fetch forms');
  }

  const data = await response.json();

  
  if (data.data && Array.isArray(data.data)) {
    console.log('📋 Retrieved forms:', data.data.length);
  } else {
    console.warn(' No forms array in response');
  }

  return data.data || [];
};

/**
 * Get a specific form by ID
 * @param formId - The ID of the form to fetch
 * @returns Promise<FormTemplate | null>
 */
export const getFormById = async (formId: string): Promise<FormTemplate | null> => {
  console.log(`Fetching form with ID: ${formId}`);

  // TODO: Replace with actual API call
  // Example:
  // const response = await fetch(`/api/forms/${formId}`, {
  //   method: 'GET',
  //   headers: { 'Content-Type': 'application/json' },
  // });
  // 
  // if (!response.ok) {
  //   throw new Error('Failed to fetch form');
  // }
  // 
  // return await response.json();

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 200));

  const form = formTemplates.find((f) => f.uid === formId) || null;

  if (form) {
    console.log('Form found:');
    console.log(JSON.stringify(form, null, 2));
  } else {
    console.log('Form not found');
  }

  return form;
};

/**
 * Search forms by query string
 * @param query - Search query string
 * @returns Promise<FormTemplate[]>
 */
export const searchForms = async (query: string): Promise<FormTemplate[]> => {
  console.log(`Searching forms with query: "${query}"`);

  // TODO: Replace with actual API call
  // Example:
  // const response = await fetch(`/api/forms/search?q=${encodeURIComponent(query)}`, {
  //   method: 'GET',
  //   headers: { 'Content-Type': 'application/json' },
  // });
  // 
  // if (!response.ok) {
  //   throw new Error('Failed to search forms');
  // }
  // 
  // return await response.json();

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 200));

  const lowerQuery = query.toLowerCase();
  const filteredForms = formTemplates.filter(
    (form) =>
      form.title.toLowerCase().includes(lowerQuery) ||
      form.description.toLowerCase().includes(lowerQuery)
  );

  console.log(`Found ${filteredForms.length} matching forms`);

  return filteredForms;
};

/**
 * Get complete form data including pages and components
 * @param formId - The ID of the form to fetch
 * @returns Promise<FormData | null>
 */
export const getFormData = async (formId: string): Promise<FormData | null> => {
  console.log(`Fetching complete form data for ID: ${formId}`);

  const response = await fetch(`${import.meta.env.VITE_API_URL}/forms/${formId}`, {
    method: 'GET',
    headers: { 
      'Content-Type': 'application/json',
      'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
      'user_id': import.meta.env.VITE_USER_ID,
     },
  });
  const data = await response.json();
  console.log(data.form);
  return data;
};
interface GetAllFieldsResponse {
  fields: FormComponent[];
  count: number;
  formId: string;
  pageId?: string;
}

interface GetFieldByIdResponse {
  field: FormComponent;
  formId: string;
  pageId: string;
}

interface PageFieldsData {
  form_uid: string;
  page_id: string;
  components: FormComponent[];
  updatedAt: string;
}

export const getAllFields = async (
  formId: string,
  pageId?: string
): Promise<GetAllFieldsResponse> => {
  console.log('Get All Fields:', { formId, pageId });

  let url = `${import.meta.env.VITE_API_URL}/fields/${formId}`;
  if (pageId) {
    url += `/${pageId}`;
  }

  const response = await fetch(url, {
    method: 'GET',
    headers: { 
      'Content-Type': 'application/json',
      'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
      'user_id': import.meta.env.VITE_USER_ID,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch fields');
  }

  const apiResponse = await response.json();
  console.log("Raw API response:", apiResponse);

  const responseData = apiResponse.data;
  let pageData: PageFieldsData | null = null;

  if (responseData.components) {
    pageData = responseData;
  } else if (responseData.data && Array.isArray(responseData.data) && responseData.data.length > 0) {
    if (pageId) {
      pageData = responseData.data.find((page: PageFieldsData) => page.page_id === pageId) || responseData.data[0];
    } else {
      pageData = responseData.data[0];
    }
  }
  
  const transformedResponse: GetAllFieldsResponse = {
    fields: pageData?.components || [],
    count: pageData?.components?.length || 0,
    formId: pageData?.form_uid || formId,
    pageId: pageData?.page_id,
  };

  console.log('Transformed fields response:', transformedResponse);

  return transformedResponse;
};

/**
 * Get a specific field by ID
 * @param fieldId - The field UID to fetch
 * @param formId - The form UID (optional, for context)
 * @param pageId - The page UID (optional, for context)
 * @returns Promise<GetFieldByIdResponse>
 */
export const getFieldById = async (
  fieldId: string,
  formId?: string,
  pageId?: string
): Promise<GetFieldByIdResponse> => {
  console.log('Get Field By ID:', { fieldId, formId, pageId });

  let url = `${import.meta.env.VITE_API_URL}/fields/${fieldId}`;
  
  const params = new URLSearchParams();
  if (formId) params.append('formId', formId);
  if (pageId) params.append('pageId', pageId);
  
  if (params.toString()) {
    url += `?${params.toString()}`;
  }

  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch field');
  }

  const data = await response.json();

  console.log('Field fetched successfully:');
  console.log(JSON.stringify(data, null, 2));

  return data;
};

// ============================================
// FIELD CRUD OPERATIONS
// ============================================

interface CreateFieldPayload {
  formId: string;
  pageId: string;
  field: Omit<FormComponent, 'id'>;
}

interface CreateFieldResponse {
  id: string;
  field: FormComponent;
  message: string;
}

interface UpdateFieldPayload {
  formId: string;
  pageId: string;
  fieldId: string;
  field: Partial<FormComponent>;
}

interface UpdateFieldResponse {
  field: FormComponent;
  message: string;
}

interface DeleteFieldResponse {
  message: string;
  deletedFieldId: string;
}

/**
 * Create a new field in a form page
 * @param formId - The form UID
 * @param pageId - The page UID
 * @param field - Field data (without id)
 * @returns Promise<CreateFieldResponse>
 */
export const createField = async (
  formId: string,
  pageId: string,
  field: Omit<FormComponent, 'id'>
): Promise<CreateFieldResponse> => {
  const payload: CreateFieldPayload = {
    formId,
    pageId,
    field,
  };

  console.log('Create Field:');
  console.log(JSON.stringify(payload, null, 2));

  const response = await fetch(`${import.meta.env.VITE_API_URL}/fields/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to create field');
  }

  const data = await response.json();

  console.log('Field created successfully:');
  console.log(JSON.stringify(data, null, 2));

  return data;
};

/**
 * Update all components/fields for a page
 * @param formId - The form UID
 * @param pageId - The page UID (optional for single-page forms)
 * @param pageTitle - The page title
 * @param components - Array of all components
 * @returns Promise<UpdateFieldResponse>
 */
export const updatePageFields = async (
  formId: string,
  pageId: string | undefined,
  pageTitle: string,
  components: FormComponent[]
): Promise<UpdateFieldResponse> => {
  const payload = {
    page_id: pageId || '',
    page_title: pageTitle,
    components: components,
  };

  console.log('Update Page Fields:');
  console.log(JSON.stringify(payload, null, 2));

  // Build URL with optional pageId parameter
  const url = `${import.meta.env.VITE_API_URL}/fields/${formId}/${pageId}`;

  const response = await fetch(url, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
      'user_id': import.meta.env.VITE_USER_ID,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to update page fields');
  }

  const data = await response.json();

  console.log('Page fields updated successfully:');
  console.log(JSON.stringify(data, null, 2));

  return data;
};

/**
 * Update an existing field (single field update)
 * @param formId - The form UID
 * @param pageId - The page UID
 * @param fieldId - The field UID to update
 * @param field - Partial field data to update
 * @returns Promise<UpdateFieldResponse>
 */
export const updateField = async (
  formId: string,
  pageId: string,
  fieldId: string,
  field: Partial<FormComponent>
): Promise<UpdateFieldResponse> => {
  const payload: UpdateFieldPayload = {
    formId,
    pageId,
    fieldId,
    field,
  };

  console.log('Update Field:');
  console.log(JSON.stringify(payload, null, 2));

  const response = await fetch(`${import.meta.env.VITE_API_URL}/fields/${fieldId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to update field');
  }

  const data = await response.json();

  return data;
};

/**
 * Delete a field from a form page
 * @param formId - The form UID
 * @param pageId - The page UID
 * @param fieldId - The field UID to delete
 * @returns Promise<DeleteFieldResponse>
 */
export const deleteField = async (
  formId: string,
  pageId: string,
  fieldId: string
): Promise<DeleteFieldResponse> => {
  console.log('Delete Field:', { formId, pageId, fieldId });

  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/fields/${fieldId}?formId=${formId}&pageId=${pageId}`,
    {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to delete field');
  }

  const data = await response.json();


  return data;
};

/**
 * Delete a page from a form
 * @param formId - The form UID
 * @param pageId - The page ID to delete
 * @returns Promise<DeleteFieldResponse>
 */
export const deletePageApi = async (
  formId: string,
  pageId: string
): Promise<DeleteFieldResponse> => {
  console.log('Delete Page:', { formId, pageId });

  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/fields/${formId}/${pageId}`,
    {
      method: 'DELETE',
      headers: { 
        'Content-Type': 'application/json',
        'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
        'user_id': import.meta.env.VITE_USER_ID,
      },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to delete page');
  }

  const data = await response.json();

  return data;
};

interface SaveAllPagesPayload {
  pages: {
    page_id: string;
    page_title: string;
    components: Array<{
      id: string;
      label: string;
      value: string;
      htmlElement?: string;
      type?: string;
      placeholder?: string;
      options?: string[];
      required?: boolean;
      validationRegex?: string;
      helpText?: string;
      errorText?: string;
      buttonType?: 'primary' | 'secondary';
      submitToAnalytics?: boolean;
      redirectUrl?: string;
      countryCodes?: string[];
      allowAllCountries?: boolean;
      children?: FormComponent[];
      condition?: {
        fieldId: string;
        operator: string;
        value?: string | boolean;
      };
    }>;
  }[];
}

interface SaveAllPagesResponse {
  message: string;
  form_uid: string;
  pages_saved: number;
}

/**
 * Save all pages at once with complete field properties and validation rules
 * @param formId - The form UID
 * @param pages - Array of all pages with their complete field data including:
 *   - Field properties (id, label, value, placeholder)
 *   - HTML element properties (htmlElement, type)
 *   - Options for dropdown/radio (options array)
 *   - Validation rules (required, validationRegex, helpText, errorText)
 *   - Field-specific config (buttonType, submitToAnalytics, redirectUrl, countryCodes, allowAllCountries)
 *   - Conditional logic (condition object for visibility rules)
 *   - Nested fields (children for group components)
 * @returns Promise<SaveAllPagesResponse>
 */
export const saveAllPages = async (
  formId: string,
  pages: Array<{ id: string; title: string; components: FormComponent[] }>
): Promise<SaveAllPagesResponse> => {
  // Map pages with all field properties explicitly included
  const payload: SaveAllPagesPayload = {
    pages: pages.map(page => ({
      page_id: page.id,
      page_title: page.title,
      components: page.components.map(component => ({
        // Field identification
        id: component.id,
        label: component.label,
        value: component.value,
        
        // HTML element properties
        ...(component.htmlElement && { htmlElement: component.htmlElement }),
        ...(component.type && { type: component.type }),
        
        // Field properties
        ...(component.placeholder && { placeholder: component.placeholder }),
        ...(component.options && { options: component.options }),
        
        // Validation & Testing properties
        ...(component.required !== undefined && { required: component.required }),
        ...(component.validationRegex && { validationRegex: component.validationRegex }),
        ...(component.helpText && { helpText: component.helpText }),
        ...(component.errorText && { errorText: component.errorText }),
        
        // Field-specific properties
        ...(component.buttonType && { buttonType: component.buttonType }),
        ...(component.submitToAnalytics !== undefined && { submitToAnalytics: component.submitToAnalytics }),
        ...(component.redirectUrl && { redirectUrl: component.redirectUrl }),
        ...(component.countryCodes && { countryCodes: component.countryCodes }),
        ...(component.allowAllCountries !== undefined && { allowAllCountries: component.allowAllCountries }),

        // For Phone
        ...(component.allowAllCountries && { allowAllCountries: component.allowAllCountries }),
        ...(component.countryCodes && { countryCodes: component.countryCodes }),
        
        // Conditional logic (for field visibility based on other fields)
        ...(component.condition && { 
          condition: {
            fieldId: component.condition.fieldId,
            operator: component.condition.operator,
            ...(component.condition.value !== undefined && { value: component.condition.value })
          }
        }),
        
        // Nested components (for group fields)
        ...(component.children && { children: component.children }),
      })),
    })),
  };

  console.log('💾 Save All Pages with Field Properties:');
  console.log(JSON.stringify(payload, null, 2));

  const response = await fetch(`${import.meta.env.VITE_API_URL}/forms/${formId}/save`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
      'user_id': import.meta.env.VITE_USER_ID,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to save all pages');
  }

  const data = await response.json();
  console.log('✅ Pages saved successfully with field properties');

  return data;
};

/**
 * Update analytics setting for a form
 * @param formId - The form UID
 * @param enabled - Whether analytics should be enabled
 * @returns Promise<{ success: boolean; message: string }>
 */
export const updateFormAnalytics = async (
  formId: string,
  enabled: boolean
): Promise<{ success: boolean; message: string }> => {
  console.log(`Updating analytics for form ${formId}:`, enabled);

  const response = await fetch(`${import.meta.env.VITE_API_URL}/forms/${formId}/analytics`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
      'user_id': import.meta.env.VITE_USER_ID,
    },
    body: JSON.stringify({ analytics: enabled }),
  });

  if (!response.ok) {
    throw new Error('Failed to update analytics setting');
  }

  const data = await response.json();
  console.log('✅ Analytics setting updated successfully');

  return data;
};

/**
 * Update advanced analytics setting for a form
 * @param formId - The form UID
 * @param enabled - Whether advanced analytics should be enabled
 * @returns Promise<{ success: boolean; message: string }>
 */
export const updateFormAdvancedAnalytics = async (
  formId: string,
  enabled: boolean
): Promise<{ success: boolean; message: string }> => {
  console.log(`Updating advanced analytics for form ${formId}:`, enabled);

  const response = await fetch(`${import.meta.env.VITE_API_URL}/forms/${formId}/advanceAnalytics`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
      'user_id': import.meta.env.VITE_USER_ID,
    },
    body: JSON.stringify({ advanceAnalytics: enabled }),
  });

  if (!response.ok) {
    throw new Error('Failed to update advanced analytics setting');
  }

  const data = await response.json();
  console.log('✅ Advanced analytics setting updated successfully');

  return data;
};


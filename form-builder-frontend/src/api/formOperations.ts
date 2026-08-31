/**
 * API functions for form operations (save, publish)
 * 
 * These functions currently log to console and show alerts.
 * Replace the TODO sections with actual API calls when backend is ready.
 */

import type { Page } from '../store/pagesSlice';

interface FormData {
  uid: string;
  title: string;
  description: string;
  type: 'single' | 'multiple';
  analytics: boolean;
  advanced_analytics: boolean;
}

interface SaveFormPayload {
  form: FormData;
  pages: Page[];
  timestamp?: string;
  version?: string;
}

/**
 * Save form data
 * @param formData - Current form metadata
 * @param pages - All form pages with components
 * @returns Promise<void>
 */
export const saveForm = async (
  formData: FormData,
  pages: Page[]
): Promise<void> => {
  const payload: SaveFormPayload = {
    form: {
      uid: formData.uid,
      title: formData.title,
      description: formData.description,
      type: formData.type,
    },
    pages: pages,
  };

  // const response = await fetch(`${import.meta.env.VITE_API_URL}/forms`, {
  //   method: 'PUT',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(payload),
  // });

  // if (!response.ok) {
  //   throw new Error('Failed to save form');
  // }
  // return await response.json();

  const response = await fetch(`${import.meta.env.VITE_API_URL}/fields/${formData.uid}/${pages[0].id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json',
      'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
      'user_id': import.meta.env.VITE_USER_ID,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error('Failed to save form');
  }
  const data = await response.json();
  return data;
  
};

interface PublishFormResponse {
  uid: string;
  formId: string;
  pages: Page[];
  environments: string[];
  publishedAt: string;
  status: 'published' | 'unpublished' | 'failed';
  message?: string;
}

/**
 * Publish form data to selected environments
 * @param formData - Current form metadata
 * @param pages - All form pages with components
 * @param projectData - Project connection details (optional)
 * @param selectedEnvironments - Array of environment UIDs to publish to
 * @returns Promise<PublishFormResponse>
 */
export const publishForm = async (
  formData: FormData,
  pages: Page[],
  projectData: {
    isConnected: boolean;
    projectKey: string;
    region: string;
    projectName: string;
  },
  selectedEnvironments: string[]
): Promise<PublishFormResponse> => {
  const payload = {
    pages: pages,
    environments: selectedEnvironments,
  };

  const response = await fetch(`${import.meta.env.VITE_API_URL}/publish/${formData.uid}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
      'user_id': import.meta.env.VITE_USER_ID,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to publish form');
  }

  const data = await response.json();

  
  return data;
};


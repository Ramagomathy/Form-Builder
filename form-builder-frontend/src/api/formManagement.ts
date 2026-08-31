/**
 * API functions for form management (create, update type, delete)
 * 
 * These functions currently log to console.
 * Replace the TODO sections with actual API calls when backend is ready.
 */

interface CreateFormPayload {
  title: string;
  description: string;
  type: 'single' | 'multiple';
}

interface CreateFormResponse {
  uid: string;
  title: string;
  description: string;
  type: 'single' | 'multiple';
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
  status: "draft" | "published" | "archived";
}

interface ConnectivityOptions {
  project_key?: string;
  access_token?: string;
  region?: string;
  project_name?: string;
  environments?: string[];
}

interface UpdateFormTypePayload {
  type?: 'single' | 'multiple';
  connectivity_options?: ConnectivityOptions;
}

interface UpdateFormResponse {
  uid: string;
  title: string;
  description: string;
  type: 'single' | 'multiple';
  page_count: number;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  status: "draft" | "published" | "archived";
}

/**
 * Create a new form
 * @param formData - Form name, description, and type
 * @returns Promise<CreateFormResponse>
 */
export const createNewForm = async (
  formData: CreateFormPayload
): Promise<CreateFormResponse> => {
  const payload = {
    ...formData,
  };

  const response = await fetch(`${import.meta.env.VITE_API_URL}/forms`, {
    method: 'POST',
    headers: {
       'Content-Type': 'application/json',
       'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
       'user_id': import.meta.env.VITE_USER_ID,
       },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to create form');
  }
  const data = await response.json();

  return data;

};

/**
 * Update form type and optional project connection
 * @param uid - Form UID (required)
 * @param type - Form type (optional)
 * @param connectivityOptions - Project connection: key, access token, region,
 *   project name, and the environments the form may be published to (optional)
 * @returns Promise<UpdateFormResponse>
 */
export const updateFormType = async (
  uid: string,
  type?: 'single' | 'multiple',
  connectivityOptions?: ConnectivityOptions,
): Promise<UpdateFormResponse> => {
  const payload: UpdateFormTypePayload = {
    ...(type && { type }),
    ...(connectivityOptions && { connectivity_options: connectivityOptions }),
  } as UpdateFormTypePayload;

  const response = await fetch(`${import.meta.env.VITE_API_URL}/forms/${uid}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
      'user_id': import.meta.env.VITE_USER_ID,
     },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to update form');
  }

  const data = await response.json();
  return data;
};

interface DeleteFormResponse {
  message: string;
  deletedFormId: string;
}

/**
 * Delete a form
 * @param uid - Form UID to delete
 * @returns Promise<DeleteFormResponse>
 */
export const deleteForm = async (
  uid: string
): Promise<DeleteFormResponse> => {

  const response = await fetch(`${import.meta.env.VITE_API_URL}/forms/${uid}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'organization_uid': import.meta.env.VITE_ORGANIZATION_UID,
      'user_id': import.meta.env.VITE_USER_ID,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to delete form');
  }

  const data = await response.json();
  return data;
};


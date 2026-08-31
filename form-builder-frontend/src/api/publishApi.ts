/**
 * API functions for publish operations.
 *
 * These functions publish forms to the environments declared on the form's
 * project connection, via form-builder-service.
 */

import type { Page } from '../store/pagesSlice';


export interface ProjectConfiguration {
  projectKey?: string;
  accessToken?: string;
  region?: string;
  projectName?: string;
}

export interface PublishData {
  pages: Page[];
  environments: string[];
}

export interface PublishResponse {
  uid: string;
  formId: string;
  pages: Page[];
  environments: string[];
  publishedAt: string;
  publishedBy: string;
  status: 'published' | 'unpublished' | 'failed';
  message?: string;
}

interface GetAllPublishesResponse {
  publishes: PublishResponse[];
  count: number;
  formId?: string;
}

/**
 * Get all publishes (optionally filtered by form)
 * @param formId - Optional form UID to filter publishes
 * @returns Promise<GetAllPublishesResponse>
 */
export const getAllPublishes = async (
  formId?: string
): Promise<GetAllPublishesResponse> => {
  console.log('Get All Publishes:', { formId });

  // Filtering is a query param, not a path segment: `/publish/:publishId`
  // fetches a single record by its publish uid, which is a different endpoint.
  const url = formId
    ? `${import.meta.env.VITE_API_URL}/publish?formId=${encodeURIComponent(formId)}`
    : `${import.meta.env.VITE_API_URL}/publish`;

  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch publishes');
  }

  const data = await response.json();

  console.log('Publishes fetched successfully:');
  console.log(JSON.stringify(data, null, 2));

  return data;
};

/**
 * Get a specific publish by ID
 * @param publishId - The publish UID to fetch
 * @param formId - Optional form UID for context
 * @returns Promise<PublishResponse>
 */
export const getPublishById = async (
  publishId: string,
  formId?: string
): Promise<PublishResponse> => {
  console.log('Get Publish By ID:', { publishId, formId });

  let url = `${import.meta.env.VITE_API_URL}/publish/${publishId}`;
  
  if (formId) {
    url += `?formId=${formId}`;
  }

  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch publish');
  }

  const data = await response.json();

  console.log('Publish fetched successfully:');
  console.log(JSON.stringify(data, null, 2));

  return data;
};

interface UpdatePublishPayload {
  formId: string;
  publishId: string;
  pages?: Page[];
  environments?: string[];
  project?: ProjectConfiguration;
}

/**
 * Update an existing publish
 * @param formId - The form UID
 * @param publishId - The publish UID to update
 * @param pages - Optional updated pages
 * @param environments - Optional updated environments
 * @param project - Optional project configuration
 * @returns Promise<PublishResponse>
 */
export const updatePublish = async (
  formId: string,
  publishId: string,
  pages?: Page[],
  environments?: string[],
): Promise<PublishResponse> => {
  const payload: UpdatePublishPayload = {
    formId,
    publishId,
    ...(pages && { pages }),
    ...(environments && { environments }),
  };

  console.log('Update Publish:');
  console.log(JSON.stringify(payload, null, 2));

  const response = await fetch(`${import.meta.env.VITE_API_URL}/publish/${formId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to update publish');
  }

  const data = await response.json();

  console.log('Publish updated successfully:');
  console.log(JSON.stringify(data, null, 2));

  return data;
};


interface DeletePublishResponse {
  message: string;
  deletedPublishId: string;
}

/**
 * Delete a publish (unpublish from environments)
 * @param formId - The form UID
 * @param publishId - The publish UID to delete
 * @returns Promise<DeletePublishResponse>
 */
export const deletePublish = async (
  formId: string,
  publishId: string
): Promise<DeletePublishResponse> => {
  console.log('Delete Publish:', { formId, publishId });

  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/publish/${publishId}?formId=${formId}`,
    {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to delete publish');
  }

  const data = await response.json();

  console.log('Publish deleted successfully:');
  console.log(JSON.stringify(data, null, 2));

  return data;
};


interface RepublishPayload {
  formId: string;
  publishId: string;
  environments?: string[];
}

/**
 * Republish to the same or different environments
 * @param formId - The form UID
 * @param publishId - The publish UID to republish
 * @param environments - Optional new environments to publish to
 * @returns Promise<PublishResponse>
 */
export const republish = async (
  formId: string,
  publishId: string,
  environments?: string[]
): Promise<PublishResponse> => {
  const payload: RepublishPayload = {
    formId,
    publishId,
    ...(environments && { environments }),
  };

  console.log('Republish:');
  console.log(JSON.stringify(payload, null, 2));

  const response = await fetch(`${import.meta.env.VITE_API_URL}/publish/${publishId}/republish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to republish');
  }

  const data = await response.json();

  console.log('Republished successfully:');
  console.log(JSON.stringify(data, null, 2));

  return data;
};


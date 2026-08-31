/**
 * API functions for Contentstack integration
 * 
 * These functions handle connections to Contentstack CMS.
 */

export interface ContentstackEnvironment {
  name: string;
  uid: string;
  servers: Array<{
    name: string;
  }>;
}

interface ConnectStackPayload {
  uid: string;
  apiKey: string;
  managementToken: string;
  region: string;
  stackName: string;
}

interface ConnectStackResponse {
  environments: ContentstackEnvironment[];
}

/**
 * Get the management API base URL based on region
 * @param region - Contentstack region
 * @returns Base URL for management API
 */
export const getManagementApiUrl = (region: string): string => {
  const regionUrls: Record<string, string> = {
    us: 'https://api.contentstack.io',
    eu: 'https://eu-api.contentstack.com',
    'azure-na': 'https://azure-na-api.contentstack.com',
    'azure-eu': 'https://azure-eu-api.contentstack.com',
  };
  return regionUrls[region] || regionUrls.us;
};

/**
 * Connect to Contentstack and fetch environments
 * @param connectionData - API key, management token, region, and stack name
 * @returns Promise<ConnectStackResponse>
 */
export const connectToContentstack = async (
  connectionData: ConnectStackPayload
): Promise<ConnectStackResponse> => {
  const baseUrl = getManagementApiUrl(connectionData.region);

  const response = await fetch(`${baseUrl}/v3/environments`, {
    method: 'GET',
    headers: {
      api_key: connectionData.apiKey,
      authorization: connectionData.managementToken,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error_message || 'Failed to connect to Contentstack'
    );
  }

  const data = await response.json();
  const environments: ContentstackEnvironment[] = data.environments || [];

  console.log('Contentstack Connection Data:');
  console.log(
    JSON.stringify(
      {
        apiKey: connectionData.apiKey,
        managementToken: connectionData.managementToken,
        region: connectionData.region,
        stackName: connectionData.stackName,
        environments: environments,
        timestamp: new Date().toISOString(),
      },
      null,
      2
    )
  );

  return { environments };
};

/**
 * Refresh environments from Contentstack
 * @param apiKey - Stack API key
 * @param managementToken - Management token
 * @param region - Stack region
 * @returns Promise<ConnectStackResponse>
 */
export const refreshEnvironments = async (
  apiKey: string,
  managementToken: string,
  region: string
): Promise<ConnectStackResponse> => {
  const baseUrl = getManagementApiUrl(region);

  const response = await fetch(`${baseUrl}/v3/environments`, {
    method: 'GET',
    headers: {
      api_key: apiKey,
      authorization: managementToken,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error_message || 'Failed to refresh environments'
    );
  }

  const data = await response.json();
  const environments: ContentstackEnvironment[] = data.environments || [];

  console.log('Environments Refreshed:');
  console.log(
    JSON.stringify(
      {
        timestamp: new Date().toISOString(),
        environmentCount: environments.length,
        environments: environments,
      },
      null,
      2
    )
  );

  return { environments };
};

/**
 * Upload an asset (HTML file) to Contentstack
 * @param htmlContent - The HTML content to upload
 * @param filename - The name of the file (e.g., "form-123_production.html")
 * @param apiKey - Stack API key
 * @param managementToken - Management token
 * @param region - Stack region
 * @param title - Optional title for the asset
 * @param description - Optional description for the asset
 * @returns Promise<{ success: boolean; asset: any }>
 */
export const uploadAssetToContentstack = async (
  htmlContent: string,
  filename: string,
  apiKey: string,
  managementToken: string,
  region: string,
  title?: string,
  description?: string
): Promise<{ success: boolean; asset?: any; error?: string }> => {
  try {
    const baseUrl = getManagementApiUrl(region);

    // Create a Blob from the HTML content
    const blob = new Blob([htmlContent], { type: 'text/html' });

    // Create FormData for multipart upload
    const formData = new FormData();
    formData.append('asset[upload]', blob, filename);
    formData.append('asset[title]', title || filename);
    if (description) {
      formData.append('asset[description]', description);
    }

    // Upload the asset
    const response = await fetch(`${baseUrl}/v3/assets`, {
      method: 'POST',
      headers: {
        api_key: apiKey,
        authorization: managementToken,
        // Note: Don't set Content-Type header, browser will set it with boundary
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.error_message || 'Failed to upload asset to Contentstack'
      );
    }

    const data = await response.json();
    console.log('✅ Asset uploaded to Contentstack:', {
      filename,
      uid: data.asset?.uid,
      url: data.asset?.url,
      timestamp: new Date().toISOString(),
    });

    return { success: true, asset: data.asset };
  } catch (error) {
    console.error('❌ Failed to upload asset to Contentstack:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};


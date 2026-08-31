/**
 * Error messages used throughout the SDK
 */
export const ErrorMessages = {
  // Validation errors
  PROJECT_KEY_REQUIRED:
    'Project key is required and must be a non-empty string',
  FORM_ID_REQUIRED: 'Form ID is required and must be a non-empty string',
  ENVIRONMENT_REQUIRED:
    'Environment is required and must be a non-empty string',

  // Network errors
  NETWORK_REQUEST_FAILED: 'Network request failed',

  // Server errors
  INTERNAL_SERVER_ERROR: 'Internal server error. Please try again later.',
  SERVICE_UNAVAILABLE: 'Service is currently unavailable.',
  
  // Default error messages
  API_REQUEST_FAILED: 'API request failed',
  AUTHENTICATION_FAILED: 'Authentication failed',
  RESOURCE_NOT_FOUND: 'Resource not found',
} as const;

/**
 * Base error class for all SDK errors
 */
export class FormBuilderSDKError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode?: number,
    public readonly originalError?: any,
  ) {
    super(message);
    this.name = 'FormBuilderSDKError';
    Object.setPrototypeOf(this, FormBuilderSDKError.prototype);
  }
}

/**
 * Error thrown when SDK is not properly initialized
 */
export class InitializationError extends FormBuilderSDKError {
  constructor(message: string) {
    super(message, 'INITIALIZATION_ERROR');
    this.name = 'InitializationError';
    Object.setPrototypeOf(this, InitializationError.prototype);
  }
}

/**
 * Error thrown for validation failures
 */
export class ValidationError extends FormBuilderSDKError {
  constructor(message: string, public readonly field?: string) {
    super(message, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Error thrown for authentication/authorization failures
 */
export class AuthenticationError extends FormBuilderSDKError {
  constructor(message: string, statusCode?: number, originalError?: any) {
    super(message, 'AUTHENTICATION_ERROR', statusCode, originalError);
    this.name = 'AuthenticationError';
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

/**
 * Error thrown when requested resource is not found
 */
export class NotFoundError extends FormBuilderSDKError {
  constructor(message: string, statusCode?: number, originalError?: any) {
    super(message, 'NOT_FOUND_ERROR', statusCode, originalError);
    this.name = 'NotFoundError';
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Error thrown for network/API communication failures
 */
export class NetworkError extends FormBuilderSDKError {
  constructor(message: string, statusCode?: number, originalError?: any) {
    super(message, 'NETWORK_ERROR', statusCode, originalError);
    this.name = 'NetworkError';
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

/**
 * Error thrown for API-level errors
 */
export class APIError extends FormBuilderSDKError {
  constructor(message: string, statusCode?: number, originalError?: any) {
    super(message, 'API_ERROR', statusCode, originalError);
    this.name = 'APIError';
    Object.setPrototypeOf(this, APIError.prototype);
  }
}

/**
 * Error thrown for server-side errors (5xx status codes)
 */
export class ServerError extends FormBuilderSDKError {
  constructor(message: string, statusCode?: number, originalError?: any) {
    super(message, 'SERVER_ERROR', statusCode, originalError);
    this.name = 'ServerError';
    Object.setPrototypeOf(this, ServerError.prototype);
  }
}

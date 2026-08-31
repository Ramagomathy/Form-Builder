import { HttpClient } from '../client/httpClient';
import { getBaseUrl, getBasePath, getAnalyticsUrl } from '../client/config';
import {
  PublishedFormResponse,
  FormSubmissionData,
  FormSubmissionResponse,
  FormData,
  TrackedFormData,
  ThemeConfig,
} from '../types/index';
import { 
  ValidationError,
  ServerError,
  NetworkError,
} from '../errors/sdk-errors';
import { ErrorMessages } from '../constants/error-messages';
import { processForm, FormProcessorConfig } from './formProcessor';
import { getFormCompletionTime, getUserIp } from './analyticsHandler';

/**
 * FormBuilderSDK - Client SDK for accessing published forms via embed endpoint
 *
 * @example
 * ```
 * const sdk = new FormBuilderSDK();
 *
 * // Get published form directly
 * const form = await sdk.getForm('project-key', 'form-uid-456', 'production');
 * 
 * // Submit form data
 * const result = await sdk.submitForm('form-uid-456', formData);
 * 
 * // Get form with full processing (analytics + styling)
 * const enhancedForm = sdk.processForm(formData, {
 *   theme: { variant: 'modern' }
 * });
 * ```
 */
export class FormBuilderSDK {
  private baseUrl?: string;
  private basePath: string;
  private submissionEndpoint: string = '/api/forms/submit';
  private defaultTheme: ThemeConfig = { variant: 'default' };

  /**
   * Creates a new FormBuilderSDK instance
   *
   * @param baseUrl - Optional custom API base URL (for local testing)
   * @param theme - Optional default theme configuration
   */
  constructor(baseUrl?: string, theme?: ThemeConfig) {
    this.baseUrl = baseUrl;
    this.basePath = getBasePath();
    if (theme) {
      this.defaultTheme = theme;
    }
  }

  /**
   * Set default theme for form processing
   * 
   * @param theme - Theme configuration
   */
  setTheme(theme: ThemeConfig): void {
    this.defaultTheme = theme;
  }

  /**
   * Retrieve a published form by projectKey, formId and environment
   *
   * @param projectKey - Project key
   * @param formId - The unique identifier of the form
   * @param environment - The environment name (e.g., 'production', 'development')
   * @returns Published form data including form metadata, project info, and pages
   * @throws {ValidationError} If projectKey, formId or environment is invalid
   * @throws {ServerError} If server returns 5xx status code
   * @throws {NetworkError} If network request fails or service is unavailable
   *
   * @example
   * ```typescript
   * const sdk = new FormBuilderSDK();
   * const form = await sdk.getForm('my-project-key', 'form-123', 'production');
   * console.log(form.form.title);
   * console.log(form.pages);
   * ```
   */
  async getForm(
    projectKey: string,
    formId: string,
    environment: string,
  ): Promise<PublishedFormResponse | null> {
    this.validateProjectKey(projectKey);
    this.validateFormId(formId);
    this.validateEnvironment(environment);

    try {
      // Initialize client for this request
      const client = new HttpClient(getBaseUrl());
      const url = this.buildUrl(projectKey, formId);
      
      const response = await client.get<PublishedFormResponse>(url, {
        headers: {
          environment: environment,
        },
      });
      return response;
    } catch (error) {
      if (this.shouldThrowError(error)) {
        throw error;
      }
      return null;
    }
  }

  /**
   * Determine if an error should be re-thrown (server/network errors)
   * Returns true for ServerError and NetworkError, false for client errors
   */
  private shouldThrowError(error: any): boolean {
    return error instanceof ServerError || error instanceof NetworkError;
  }

  /**
   * Build the request path for the published-form endpoint
   * Format: `<basePath>/:projectKey/:formId`, where `basePath` is BASE_PATH
   * from client/config.ts (currently '/publish'; the service also serves the
   * same controller under '/embed')
   */
  private buildUrl(projectKey: string, formId: string): string {
    return `${this.basePath}/${projectKey}/${formId}`;
  }

  /**
   * Validate project key
   */
  private validateProjectKey(projectKey: string): void {
    if (
      !projectKey ||
      typeof projectKey !== 'string' ||
      projectKey.trim() === ''
    ) {
      throw new ValidationError(
        ErrorMessages.PROJECT_KEY_REQUIRED,
        'projectKey',
      );
    }
  }

  /**
   * Validate form ID
   */
  private validateFormId(formId: string): void {
    if (!formId || typeof formId !== 'string' || formId.trim() === '') {
      throw new ValidationError(ErrorMessages.FORM_ID_REQUIRED, 'formId');
    }
  }

  /**
   * Validate environment
   */
  private validateEnvironment(environment: string): void {
    if (
      !environment ||
      typeof environment !== 'string' ||
      environment.trim() === ''
    ) {
      throw new ValidationError(
        ErrorMessages.ENVIRONMENT_REQUIRED,
        'environment',
      );
    }
  }

  /**
   * Submit form data to the backend
   *
   * @param formId - The unique identifier of the form
   * @param submissionData - The form data to submit
   * @returns Form submission response
   * @throws {ValidationError} If formId or submissionData is invalid
   * @throws {ServerError} If server returns 5xx status code
   * @throws {NetworkError} If network request fails
   *
   * @example
   * ```typescript
   * const sdk = new FormBuilderSDK();
   * const result = await sdk.submitForm('form-123', {
   *   firstName: 'John',
   *   lastName: 'Doe',
   *   email: 'john@example.com'
   * });
   * console.log(result.success);
   * ```
   */
  async submitForm(
    formId: string,
    submissionData: Record<string, any>,
  ): Promise<FormSubmissionResponse> {
    this.validateFormId(formId);

    if (!submissionData || typeof submissionData !== 'object') {
      throw new ValidationError('Invalid submission data', 'submissionData');
    }

    try {
      const client = new HttpClient(getAnalyticsUrl());
      
      // Calculate completion time if timer was started
      const completionTime = getFormCompletionTime();
      
      // Get user IP address for tracking
      const userId = await getUserIp();
      
      const payload: FormSubmissionData = {
        formId,
        formTitle: submissionData.formTitle || 'Untitled Form',
        submittedData: submissionData,
        timestamp: new Date().toISOString(),
        userId,
        completionTime,
      };

      const response = await client.post<FormSubmissionResponse>(
        this.submissionEndpoint,
        payload,
      );

      return response;
    } catch (error) {
      if (this.shouldThrowError(error)) {
        throw error;
      }
      return {
        success: false,
        message: 'Form submission failed',
      };
    }
  }

  /**
   * Process form data with analytics, styling, and rendering metadata
   *
   * @param formData - Form data to process
   * @param config - Processing configuration
   * @returns Enhanced form data with all features
   *
   * @example
   * ```typescript
   * const sdk = new FormBuilderSDK();
   * const formData = await sdk.getForm('my-project-key', 'form-123', 'production');
   * 
   * // Process with custom theme
   * const enhancedForm = sdk.processForm(formData, {
   *   enableAnalytics: true,
   *   enableStyling: true,
   *   theme: { variant: 'modern', prefix: 'my-app-' }
   * });
   * 
   * // Now the form has:
   * // - Analytics handlers (onFocus, onBlur, onChange)
   * // - CSS classes and inline styles
   * // - Render metadata (HTML tags, attributes, visibility)
   * ```
   */
  processForm(
    formData: FormData,
    config?: Partial<FormProcessorConfig>,
  ): TrackedFormData {
    return processForm(formData, {
      ...config,
      theme: config?.theme || this.defaultTheme,
    });
  }

  /**
   * Legacy method - use processForm instead
   * Inject analytics trackers into form data
   * 
   * @deprecated Use processForm() for full feature support
   * @param formData - Form data to inject trackers into
   * @returns Form data with tracking handlers attached
   */
  getFormWithTracking(formData: FormData): TrackedFormData {
    return this.processForm(formData, {
      enableAnalytics: true,
      enableStyling: false,
    });
  }
}


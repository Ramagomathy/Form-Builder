import axios from 'axios';
import {
  FormData,
  TrackedFormData,
  TrackedComponent,
  Component,
  FieldValue,
  AnalyticsConfig,
  AnalyticsEvent,
} from '../types/index';

/**
 * AnalyticsSDK - Handles form field tracking and analytics
 * 
 * @example
 * ```typescript
 * import { analyticsSDK, configureAnalytics, injectTrackers } from 'form-builder-sdk';
 * 
 * // Configure analytics endpoint
 * configureAnalytics({
 *   apiEndpoint: 'https://api.example.com/analytics/track',
 *   enableAPITracking: true
 * });
 * 
 * // Inject trackers into form data
 * const trackedForm = injectTrackers(formData);
 * ```
 */
export class AnalyticsSDK {
  private analyticsData: Map<string, Record<string, string | FieldValue>> = new Map();
  private apiEndpoint = 'http://localhost:4000/api/analytics/track';
  private enableAPITracking = true;
  private apiAvailable = true;

  /**
   * Configure the SDK
   * 
   * @param options - Configuration options
   * @param options.apiEndpoint - Custom API endpoint for analytics
   * @param options.enableAPITracking - Enable/disable API tracking
   */
  public configure(options: AnalyticsConfig): void {
    if (options.apiEndpoint) {
      this.apiEndpoint = options.apiEndpoint;
    }
    if (options.enableAPITracking !== undefined) {
      this.enableAPITracking = options.enableAPITracking;
    }
  }

  /**
   * Sends analytics event to API
   */
  private async sendToAPI(
    eventType: string,
    fieldId: string,
    fieldLabel: string,
    value: FieldValue | null,
    formId: string,
  ): Promise<void> {
    // Skip if API tracking is disabled or API is not available
    if (!this.enableAPITracking || !this.apiAvailable) {
      return;
    }

    console.log('Sending', eventType, fieldId, fieldLabel, value, formId);

    try {
      await axios.post(
        this.apiEndpoint,
        {
          eventType,
          fieldId,
          fieldLabel,
          value,
          formId,
          timestamp: new Date().toISOString(),
        },
        {
          headers: { 'Content-Type': 'application/json' },
        },
      );
      console.log(`[Analytics] ✅ ${eventType} sent to API successfully`);
    } catch (error) {
      // Mark API as unavailable to prevent repeated failed requests
      this.apiAvailable = false;
      console.log(error);

      console.group(`[Analytics] ❌ Failed to send ${eventType}`);

      if (axios.isAxiosError(error)) {
        if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
          console.warn('⚠️  API server not available');
          console.warn('Analytics will continue logging locally');
        } else if (error.response) {
          console.error(`API error (${error.response.status}):`, error.response.data);
        } else {
          console.error('Error:', error.message);
          console.error('Details:', {
            code: error.code,
            endpoint: this.apiEndpoint,
            headers: error.config?.headers,
          });
        }
      } else {
        console.error('Unexpected error:', error);
      }

      console.groupEnd();
    }
  }

  /**
   * Tracks focus events on form fields
   */
  private trackFocus(fieldId: string, fieldLabel: string, formId: string): void {
    const eventData = {
      event: 'field_focus',
      fieldId,
      fieldLabel,
      formId,
      timestamp: new Date().toISOString(),
    };
    console.log('[Analytics] Focus:', eventData);
    this.analyticsData.set(`${fieldId}_lastFocus`, eventData);

    // Send to API
    this.sendToAPI('focus', fieldId, fieldLabel, null, formId);
  }

  /**
   * Tracks blur events on form fields
   */
  private trackBlur(fieldId: string, fieldLabel: string, formId: string): void {
    const eventData = {
      event: 'field_blur',
      fieldId,
      fieldLabel,
      formId,
      timestamp: new Date().toISOString(),
    };
    console.log('[Analytics] Blur:', eventData);
    this.analyticsData.set(`${fieldId}_lastBlur`, eventData);

    // Send to API
    this.sendToAPI('blur', fieldId, fieldLabel, null, formId);
  }

  /**
   * Tracks change events on form fields
   */
  private trackChange(
    fieldId: string,
    fieldLabel: string,
    value: FieldValue,
    formId: string,
  ): void {
    const sanitizedValue = this.sanitizeValue(value);
    const eventData = {
      event: 'field_change',
      fieldId,
      fieldLabel,
      value: sanitizedValue,
      formId,
      timestamp: new Date().toISOString(),
    };
    console.log('[Analytics] Change:', eventData);
    this.analyticsData.set(`${fieldId}_lastChange`, eventData);

    // Send to API
    this.sendToAPI('change', fieldId, fieldLabel, sanitizedValue, formId);
  }

  /**
   * Sanitize sensitive data before logging
   */
  private sanitizeValue(value: FieldValue): FieldValue {
    if (typeof value === 'string' && value.length > 100) {
      return value.substring(0, 100) + '...';
    }
    return value;
  }

  /**
   * Inject tracking handlers into form components
   * 
   * @param formData - Form data to inject trackers into
   * @returns Form data with tracking handlers attached
   */
  public injectTrackers(formData: FormData): TrackedFormData {
    console.log("BEFORE INJECTING TRACKERS", formData);
    if (!formData.form.advanced_analytics) {
      console.log('[Analytics] Advanced analytics disabled for this form');
      return formData as TrackedFormData;
    }

    const trackedPages = formData.pages.map((page) => ({
      ...page,
      components: this.injectComponentTrackers(page.components, formData.form.uid),
    }));

    return {
      ...formData,
      pages: trackedPages,
    };
  }

  /**
   * Recursively inject trackers into components and their children
   */
  private injectComponentTrackers(
    components: Component[],
    formId: string,
  ): TrackedComponent[] {
    return components.map((component) => {
      const trackedComponent: TrackedComponent = { ...component };

      // Skip non-input components
      const inputTypes = [
        'text-input',
        'email',
        'password',
        'number',
        'phone',
        'url',
        'textarea',
        'checkbox',
      ];

      if (inputTypes.includes(component.value)) {
        trackedComponent.onFocus = () => {
          this.trackFocus(component.id, component.label, formId);
        };

        trackedComponent.onBlur = () => {
          this.trackBlur(component.id, component.label, formId);
        };

        trackedComponent.onChange = (value: FieldValue) => {
          this.trackChange(component.id, component.label, value, formId);
        };
      }

      // Handle nested components (groups)
      if (component.children && component.children.length > 0) {
        trackedComponent.children = this.injectComponentTrackers(
          component.children,
          formId,
        );
      }

      return trackedComponent;
    });
  }

  /**
   * Get analytics data
   * 
   * @returns Map of analytics data
   */
  public getAnalyticsData(): Map<string, Record<string, string | FieldValue>> {
    return this.analyticsData;
  }

  /**
   * Clear analytics data
   */
  public clearAnalyticsData(): void {
    this.analyticsData.clear();
  }

  /**
   * Export analytics data as JSON
   * 
   * @returns JSON string of analytics data
   */
  public exportAnalytics(): string {
    const data = Array.from(this.analyticsData.entries()).map(([key, value]) => ({
      key,
      ...value,
    }));
    return JSON.stringify(data, null, 2);
  }
}

// Export singleton instance
export const analyticsSDK = new AnalyticsSDK();

/**
 * Inject trackers into form data
 * 
 * @param formData - Form data to inject trackers into
 * @returns Form data with tracking handlers attached
 */
export const injectTrackers = (formData: FormData): TrackedFormData => {
  return analyticsSDK.injectTrackers(formData);
};

/**
 * Configure analytics settings
 * 
 * @param options - Configuration options
 */
export const configureAnalytics = (options: AnalyticsConfig): void => {
  analyticsSDK.configure(options);
};

export default analyticsSDK;


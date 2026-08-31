/**
 * Analytics Service
 * Handles configuration and usage of the form-builder-sdk analytics
 */

import { 
  configureAnalytics, 
  injectTrackers,
  type FormData
} from 'form-builder-sdk';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Initialize analytics configuration
 * Call this once when your app starts
 */
export const initializeAnalytics = () => {
  configureAnalytics({
    apiEndpoint: 'http://localhost:4000/api/analytics/track',
    enableAPITracking: true
  });
  
  console.log('[Analytics Service] ✅ Analytics SDK initialized');
};

/**
 * Get form with analytics tracking injected
 * @param formData - The form data to inject tracking into
 * @returns Form data with tracking handlers
 */
export const getTrackedForm = (formData: FormData): FormData => {
  if (!formData.advanceAnalytics) {
    console.log('[Analytics Service] ⚠️  Advanced analytics disabled for this form');
    return formData as FormData;
  }
  
  const trackedForm = injectTrackers(formData);
  console.log(`[Analytics Service] ✅ Tracking injected for form: ${formData.form.title}`);
  
  return trackedForm;
};

/**
 * Submit form data to the analytics endpoint
 * @param formId - The form ID
 * @param formTitle - The form title
 * @param formValues - The submitted form values
 * @param metadata - Additional metadata
 * @returns Response with status and message
 */
export const  submitFormData = async (
  formId: string,
  formTitle: string,
  formValues: Record<string, any>,
  metadata?: Record<string, any>
): Promise<{
  status: number;
  success: boolean;
  message: string;
  submissionId: string;
}> => {
  // Simulate API call delay
  await delay(1200);
  
  console.log('[Analytics Service] 📤 Submitting form data:', {
    formId,
    formTitle,
    formValues,
    metadata
  });
  
  // Simulate successful submission with 200 status
  return {
    status: 200,
    success: true,
    message: 'Form submitted successfully',
    submissionId: `FORM-${Date.now()}`
  };
};

export default {
  initializeAnalytics,
  getTrackedForm,
  submitFormData
};


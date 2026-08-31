/**
 * Analytics Handler - Handles form submission to analytics endpoint
 * This file contains the core logic for collecting and submitting form data
 */

import { getAnalyticsUrl, getSubmitPath } from '../client/config';

// Store form render start time - only one form at a time
let formRenderStartTime: number | null = null;

// Store IP addresses to avoid repeated fetches
let cachedIpAddress: string | null = null;
let ipFetchPromise: Promise<string> | null = null;

/**
 * Start tracking form render time
 * Call this when the form HTML is generated
 * Automatically starts a new timer each time a form is rendered
 */
export function startFormTimer(): void {
  formRenderStartTime = Date.now();
  console.log(`[Analytics] Timer started at ${new Date().toISOString()}`);
  
  // Pre-fetch IP address for faster submission
  if (!cachedIpAddress && !ipFetchPromise) {
    ipFetchPromise = fetchUserIpAddress().then((ip) => {
      cachedIpAddress = ip;
      ipFetchPromise = null;
      return ip;
    });
  }
}

/**
 * Calculate completion time for the current form
 * @returns Completion time in seconds, or undefined if timer wasn't started
 */
export function getFormCompletionTime(): number | undefined {
  if (!formRenderStartTime) {
    console.warn('[Analytics] No timer found - form timer was not started');
    return undefined;
  }
  const completionTime = Math.round((Date.now() - formRenderStartTime) / 1000);
  console.log(`[Analytics] Form completion time: ${completionTime} seconds (started at ${new Date(formRenderStartTime).toISOString()})`);
  return completionTime;
}

/**
 * Reset/clear the timer
 * Useful for testing or when you want to restart tracking
 */
export function resetFormTimer(): void {
  if (formRenderStartTime) {
    formRenderStartTime = null;
    console.log('[Analytics] Timer reset');
  }
}

/**
 * Get user's IP address for submission tracking
 * @returns User's IP address or 'unknown' if fetch fails
 */
export async function getUserIp(): Promise<string> {
  return getUserIpAddress();
}

/**
 * Fetch user's IP address using external services
 */
async function fetchUserIpAddress(): Promise<string> {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch {
    try {
      // Fallback service
      const response = await fetch('https://api64.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch {
      return 'unknown';
    }
  }
}

/**
 * Get user's IP address (uses cache if available)
 */
async function getUserIpAddress(): Promise<string> {
  if (cachedIpAddress) {
    return cachedIpAddress;
  }
  
  if (ipFetchPromise) {
    return ipFetchPromise;
  }
  
  return fetchUserIpAddress();
}

/**
 * Collect all form data from the form element
 */
function collectFormData(form: HTMLElement): Record<string, any> {
  const formData: Record<string, any> = {};
  const inputs = form.querySelectorAll('input, textarea, select');
  
  inputs.forEach((input: any) => {
    const name = input.name || input.id;
    if (!name || input.type === 'hidden' || name.endsWith('-full')) {
      return;
    }
    
    // Handle different input types
    if (input.type === 'checkbox') {
      formData[name] = input.checked;
    } else if (input.type === 'radio') {
      if (input.checked) {
        formData[name] = input.value;
      }
    } else if (input.classList.contains('phone-number-input')) {
      // Handle phone inputs - combine with country code
      const hiddenInput = form.querySelector(`#${name}-full`) as HTMLInputElement;
      if (hiddenInput && hiddenInput.value) {
        formData[name] = hiddenInput.value;
      } else {
        const countrySelect = form.querySelector(`#${name}-country`) as HTMLSelectElement;
        if (countrySelect) {
          formData[name] = `${countrySelect.value} ${input.value}`;
        } else {
          formData[name] = input.value;
        }
      }
    } else {
      formData[name] = input.value;
    }
  });
  
  return formData;
}

/**
 * Main handler for analytics submission
 * This is called when the button with submitToAnalytics is clicked
 * 
 * @param event - The click event
 * @param buttonElement - The button that was clicked
 * @param formId - The form ID from formData
 * @param formTitle - The form title from formData
 */
export async function handleAnalyticsSubmit(
  event: Event, 
  buttonElement: HTMLElement,
  formId?: string,
  formTitle?: string
): Promise<void> {
  event.preventDefault();
  
  try {
    // Find the parent form
    const form = buttonElement.closest('form') || buttonElement.closest('.dynamic-form');
    if (!form) {
      console.error('Analytics submission: Unable to find form');
      return;
    }
    
    // Use provided formId and formTitle from formData
    console.log("Checking", formId, formTitle)
    const finalFormId = formId || 'unknown';
    const finalFormTitle = formTitle || 'Untitled Form';
    
    // Calculate completion time
    const completionTime = getFormCompletionTime() || 0;
    
    // Collect form data
    const submissionData = collectFormData(form as HTMLElement);
    
    // Get user IP
    const userId = await getUserIpAddress();
    
    // Prepare payload
    const payload = {
      formId: finalFormId,
      formTitle: finalFormTitle,
      submittedData: submissionData,
      timestamp: new Date().toISOString(),
      userId,
      completionTime,
    };

    console.log("Sending data", payload)
    
    // Get endpoint
    const analyticsUrl = getAnalyticsUrl();
    const submitPath = getSubmitPath();
    const endpoint = `${analyticsUrl}${submitPath}`;
    
    // Submit to analytics endpoint
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    const data = await response.json();
    
    console.log('Analytics submission successful from JS Call:', data);
    
    // Call success callback if defined
    if ((window as any).onAnalyticsSubmit) {
      (window as any).onAnalyticsSubmit(data);
    }
  } catch (error) {
    console.error('Analytics submission failed:', error);
    
    // Call error callback if defined
    if ((window as any).onAnalyticsSubmitError) {
      (window as any).onAnalyticsSubmitError(error);
    }
  }
}

/**
 * Make handler available globally for onclick handlers
 */
if (typeof window !== 'undefined') {
  (window as any).FormBuilderSDK = (window as any).FormBuilderSDK || {};
  (window as any).FormBuilderSDK.handleAnalyticsSubmit = handleAnalyticsSubmit;
}


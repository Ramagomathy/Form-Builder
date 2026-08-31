/**
 * Form Scripts - JavaScript utilities for form functionality
 * Injects scripts into document.body instead of inline with form HTML
 */

import { getAnalyticsUrl, getSubmitPath } from '../client/config';

// Track if scripts have been injected to avoid duplicates
let phoneScriptInjected = false;
let analyticsScriptInjected = false;
let fieldAnalyticsScriptInjected = false;

/**
 * Initialize phone input handlers
 * Injects a script into document.body that handles phone inputs
 */
export function initializePhoneInputs(): void {
  // Check if already injected
  if (phoneScriptInjected || document.getElementById('form-builder-phone-script')) {
    return;
  }

  const script = document.createElement('script');
  script.id = 'form-builder-phone-script';
  script.type = 'text/javascript';
  script.textContent = `
    (function() {
      // Handle phone input country code and number combination
      document.querySelectorAll('.phone-input-group').forEach(function(group) {
        const countrySelect = group.querySelector('.phone-country-code');
        const phoneInput = group.querySelector('.phone-number-input');
        const hiddenInput = group.querySelector('input[type="hidden"]');
        
        if (!countrySelect || !phoneInput) return;
        
        function updateFullNumber() {
          const countryCode = countrySelect.value;
          const phoneNumber = phoneInput.value.trim();
          const fullNumber = countryCode + ' ' + phoneNumber;
          
          if (hiddenInput) {
            hiddenInput.value = fullNumber;
          }
          
          // Trigger change event for form validation
          phoneInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
        
        countrySelect.addEventListener('change', updateFullNumber);
        phoneInput.addEventListener('input', updateFullNumber);
        phoneInput.addEventListener('change', updateFullNumber);
      });
    })();
  `;
  
  document.body.appendChild(script);
  phoneScriptInjected = true;
}

/**
 * Initialize analytics submission handlers
 * Injects a script into document.body that handles analytics submission
 * 
 * @param formId - Optional form ID to include in submission
 */
export function initializeAnalyticsSubmission(formId?: string): void {
  // Check if already injected
  if (analyticsScriptInjected || document.getElementById('form-builder-analytics-script')) {
    return;
  }

  const analyticsUrl = getAnalyticsUrl();
  const submitPath = getSubmitPath();
  const endpoint = `${analyticsUrl}${submitPath}`;

  const script = document.createElement('script');
  script.id = 'form-builder-analytics-script';
  script.type = 'text/javascript';
  script.textContent = `
    (function() {
      // Track form render time for completion time calculation
      const formRenderTime = Date.now();
      let userIpAddress = null;
      
      // Fetch user's IP address
      function getUserIpAddress() {
        return fetch('https://api.ipify.org?format=json')
          .then(function(response) { return response.json(); })
          .then(function(data) { return data.ip; })
          .catch(function() {
            // Fallback: try alternative service
            return fetch('https://api64.ipify.org?format=json')
              .then(function(response) { return response.json(); })
              .then(function(data) { return data.ip; })
              .catch(function() { return 'unknown'; });
          });
      }
      
      // Pre-fetch IP address when form loads
      getUserIpAddress().then(function(ip) {
        userIpAddress = ip;
      });
      
      // Handle analytics submission for buttons
      document.querySelectorAll('button[data-submit-analytics="true"]').forEach(function(button) {
        button.addEventListener('click', function(event) {
          event.preventDefault();
          
          // Find the parent form
          const form = button.closest('form') || button.closest('.dynamic-form');
          if (!form) {
            console.error('Analytics submission: Unable to find form');
            return;
          }
          
          // Calculate completion time (in seconds)
          const completionTime = Math.round((Date.now() - formRenderTime) / 1000);
          
          // Collect all form data
          const formData = {};
          const inputs = form.querySelectorAll('input, textarea, select');
          
          inputs.forEach(function(input) {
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
              const countrySelect = form.querySelector('#' + name + '-country');
              const hiddenInput = form.querySelector('#' + name + '-full');
              if (hiddenInput && hiddenInput.value) {
                formData[name] = hiddenInput.value;
              } else if (countrySelect) {
                formData[name] = countrySelect.value + ' ' + input.value;
              } else {
                formData[name] = input.value;
              }
            } else {
              formData[name] = input.value;
            }
          });
          
          // Function to submit the form data
          function submitFormData(userId) {
            // Prepare submission payload
            const payload = {
              formId: '${formId || 'unknown'}',
              formTitle: form.getAttribute('data-form-title') || 'Untitled Form',
              submissionData: formData,
              timestamp: new Date().toISOString(),
              userId: userId,
              completionTime: completionTime
            };
            
            // Submit to analytics endpoint
            fetch('${endpoint}', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(payload)
            })
            .then(function(response) {
              return response.json();
            })
            .then(function(data) {
              console.log('Analytics submission successful:', data);
              // Optional: Show success message or trigger callback
              if (window.onAnalyticsSubmit) {
                window.onAnalyticsSubmit(data);
              }
            })
            .catch(function(error) {
              console.error('Analytics submission failed:', error);
              // Optional: Show error message or trigger error callback
              if (window.onAnalyticsSubmitError) {
                window.onAnalyticsSubmitError(error);
              }
            });
          }
          
          // Get IP address and submit (use cached if available)
          if (userIpAddress) {
            submitFormData(userIpAddress);
          } else {
            getUserIpAddress().then(function(ip) {
              userIpAddress = ip;
              submitFormData(ip);
            });
          }
        });
      });
    })();
  `;
  
  document.body.appendChild(script);
  analyticsScriptInjected = true;
}

/**
 * Initialize field analytics tracking (focus, blur, change events)
 * Injects a script into document.body that tracks field interactions
 */
export function initializeFieldAnalytics(): void {
  // Check if already injected
  if (fieldAnalyticsScriptInjected || document.getElementById('form-builder-field-analytics-script')) {
    return;
  }

  const analyticsUrl = getAnalyticsUrl();
  const trackPath = '/api/analytics/track';
  const endpoint = `${analyticsUrl}${trackPath}`;

  const script = document.createElement('script');
  script.id = 'form-builder-field-analytics-script';
  script.type = 'text/javascript';
  script.textContent = `
    (function() {
      const ANALYTICS_ENDPOINT = '${endpoint}';
      let apiAvailable = true;
      
      // Send analytics event to API
      function sendAnalyticsEvent(eventType, fieldId, fieldLabel, value, formId) {
        if (!apiAvailable) return;
        
        const payload = {
          eventType: eventType,
          fieldId: fieldId,
          fieldLabel: fieldLabel,
          value: value,
          formId: formId,
          timestamp: new Date().toISOString()
        };
        
        console.log('[Analytics] ' + eventType + ':', payload);
        
        fetch(ANALYTICS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        .then(function(response) {
          if (!response.ok) throw new Error('API error');
          return response.json();
        })
        .then(function(data) {
          console.log('[Analytics] ✅ ' + eventType + ' sent successfully');
        })
        .catch(function(error) {
          if (error.message === 'Failed to fetch') {
            apiAvailable = false;
            console.warn('[Analytics] ⚠️  API server not available, analytics will only log locally');
          } else {
            console.error('[Analytics] ❌ Failed to send ' + eventType + ':', error);
          }
        });
      }
      
      // Attach event listeners to all tracked fields
      document.querySelectorAll('[data-track-analytics="true"]').forEach(function(field) {
        const fieldId = field.id || field.name;
        const fieldLabel = field.getAttribute('data-field-label') || fieldId;
        const formId = field.getAttribute('data-form-id') || 'unknown';
        
        // Track focus events
        field.addEventListener('focus', function() {
          sendAnalyticsEvent('focus', fieldId, fieldLabel, null, formId);
        });
        
        // Track blur events
        field.addEventListener('blur', function() {
          sendAnalyticsEvent('blur', fieldId, fieldLabel, field.value, formId);
        });
        
        // Track change events
        field.addEventListener('change', function() {
          let value = field.value;
          
          // Handle checkbox values
          if (field.type === 'checkbox') {
            value = field.checked;
          }
          
          sendAnalyticsEvent('change', fieldId, fieldLabel, value, formId);
        });
      });
      
      console.log('[Analytics] Field tracking initialized for ' + 
        document.querySelectorAll('[data-track-analytics="true"]').length + ' fields');
    })();
  `;
  
  document.body.appendChild(script);
  fieldAnalyticsScriptInjected = true;
}

/**
 * Initialize all form scripts (phone inputs + field analytics + analytics submission)
 * Convenience function to set up everything at once
 * 
 * @param formId - Optional form ID to include in analytics submission
 */
export function initializeFormScripts(formId?: string): void {
  initializePhoneInputs();
  initializeFieldAnalytics();
  initializeAnalyticsSubmission(formId);
}


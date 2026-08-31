/**
 * Rendering utilities for form components
 * Provides helpers to determine HTML elements and rendering logic
 */

import { Component, TrackedComponent, Condition } from '../types/index';
import { countryCodes, getCountryCodesByDialCodes, getAllCountryCodes } from '../constants/countryCodes';
import { getAnalyticsUrl, getSubmitPath } from '../client/config';
import { startFormTimer } from './analyticsHandler';

// Global registry for tracker functions
if (typeof window !== 'undefined') {
  (window as any).FormBuilderTrackers = (window as any).FormBuilderTrackers || {};
}

export interface RenderMetadata {
  htmlTag: string;
  inputType?: string;
  attributes: Record<string, any>;
  shouldRender: boolean;
  renderStrategy: 'input' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'button' | 'group' | 'text';
}

/**
 * Evaluate if a component should be rendered based on conditions
 */
export function evaluateCondition(
  condition: Condition | undefined,
  formValues: Record<string, any>,
): boolean {
  if (!condition) return true;

  const { fieldId, operator, value } = condition;
  const fieldValue = formValues[fieldId];

  switch (operator) {
    case 'equals':
    case '==':
    case '===':
      return fieldValue === value;
    case 'not_equals':
    case '!=':
    case '!==':
      return fieldValue !== value;
    case 'contains':
      return String(fieldValue).includes(value);
    case 'not_contains':
      return !String(fieldValue).includes(value);
    case 'greater_than':
    case '>':
      return Number(fieldValue) > Number(value);
    case 'less_than':
    case '<':
      return Number(fieldValue) < Number(value);
    case 'greater_or_equal':
    case '>=':
      return Number(fieldValue) >= Number(value);
    case 'less_or_equal':
    case '<=':
      return Number(fieldValue) <= Number(value);
    case 'is_empty':
      return !fieldValue || fieldValue === '';
    case 'is_not_empty':
      return fieldValue && fieldValue !== '';
    default:
      return true;
  }
}

/**
 * Get render metadata for a component
 */
export function getRenderMetadata(
  component: Component | TrackedComponent,
  formValues: Record<string, any> = {},
): RenderMetadata {
  const shouldRender = evaluateCondition(component.condition, formValues);

  // Use htmlElement field, fallback to value for backward compatibility
  const htmlElement = component.htmlElement || component.value || 'input';
  const inputType = component.type || 'text';
  
  let htmlTag = htmlElement;
  let renderStrategy: RenderMetadata['renderStrategy'] = 'input';
  const attributes: Record<string, any> = {
    id: component.id,
    name: component.id,
    required: component.required || false,
  };

  // Add placeholder if exists
  if (component.placeholder) {
    attributes.placeholder = component.placeholder;
  }

  // Add validation pattern if exists
  if (component.validationRegex) {
    attributes.pattern = component.validationRegex;
  }

  // Add aria labels for accessibility
  if (component.helpText) {
    attributes['aria-describedby'] = `${component.id}-help`;
  }
  if (component.errorText) {
    attributes['aria-errormessage'] = `${component.id}-error`;
  }

  // Determine render strategy based on htmlElement
  switch (htmlElement.toLowerCase()) {
    case 'input':
      htmlTag = 'input';
      renderStrategy = 'input';
      attributes.type = inputType;
      
      // Handle specific input types
      if (inputType === 'number') {
        if (component.min !== undefined) attributes.min = component.min;
        if (component.max !== undefined) attributes.max = component.max;
        if (component.step !== undefined) attributes.step = component.step;
      }
      
      if (inputType === 'checkbox' || inputType === 'radio') {
        renderStrategy = inputType as 'checkbox' | 'radio';
        delete attributes.placeholder;
      }
      break;

    case 'textarea':
      htmlTag = 'textarea';
      renderStrategy = 'textarea';
      attributes.rows = component.rows || 4;
      delete attributes.type;
      break;

    case 'select':
      htmlTag = 'select';
      renderStrategy = 'select';
      delete attributes.type;
      break;

    case 'button':
      htmlTag = 'button';
      renderStrategy = 'button';
      attributes.type = component.buttonType || 'button';
      delete attributes.name;
      delete attributes.required;
      delete attributes.placeholder;
      break;

    case 'div':
    case 'fieldset':
      htmlTag = htmlElement;
      renderStrategy = 'group';
      delete attributes.type;
      delete attributes.name;
      delete attributes.required;
      delete attributes.placeholder;
      break;

    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
    case 'p':
    case 'span':
      htmlTag = htmlElement;
      renderStrategy = 'text';
      delete attributes.type;
      delete attributes.name;
      delete attributes.required;
      delete attributes.placeholder;
      break;

    default:
      // For any other element, use as-is
      htmlTag = htmlElement;
      renderStrategy = 'input';
      if (htmlTag === 'input') {
        attributes.type = inputType;
      }
  }

  return {
    htmlTag,
    inputType: attributes.type,
    attributes,
    shouldRender,
    renderStrategy,
  };
}

/**
 * Register tracker functions and generate event handler attributes
 */
function getTrackerEventHandlers(component: Component | TrackedComponent): string {
  const trackedComp = component as TrackedComponent;
  let handlers = '';
  
  // Only add handlers if this is a TrackedComponent with tracker functions
  if (typeof window !== 'undefined' && (trackedComp.onFocus || trackedComp.onBlur || trackedComp.onChange)) {
    const trackerId = `tracker_${component.id}`;
    
    // Store tracker functions in global registry
    (window as any).FormBuilderTrackers[trackerId] = {
      onFocus: trackedComp.onFocus,
      onBlur: trackedComp.onBlur,
      onChange: trackedComp.onChange,
    };
    
    // Generate inline event handlers
    if (trackedComp.onFocus) {
      handlers += ` onfocus="if(window.FormBuilderTrackers['${trackerId}']?.onFocus) window.FormBuilderTrackers['${trackerId}'].onFocus(event)"`;
    }
    
    if (trackedComp.onBlur) {
      handlers += ` onblur="if(window.FormBuilderTrackers['${trackerId}']?.onBlur) window.FormBuilderTrackers['${trackerId}'].onBlur(event)"`;
    }
    
    if (trackedComp.onChange) {
      // For input/textarea, use onchange for tracking value changes
      handlers += ` onchange="if(window.FormBuilderTrackers['${trackerId}']?.onChange) window.FormBuilderTrackers['${trackerId}'].onChange(this.type === 'checkbox' ? this.checked : this.value)"`;
    }
  }
  
  return handlers;
}

/**
 * Generate HTML string for a component (for SSR or string-based rendering)
 */
export function generateHTMLString(
  component: Component | TrackedComponent,
  value: any = '',
  formValues: Record<string, any> = {},
  cssClasses: Record<string, string> = {},
  formMetadata?: { formId?: string; formTitle?: string },
): string {
  const metadata = getRenderMetadata(component, formValues);

  if (!metadata.shouldRender) {
    return '';
  }

  console.log("Current Component", component);

  const {
    container = 'form-group',
    label: labelClass = 'form-label',
    input: inputClass = 'form-input',
    error: errorClass = 'form-error',
    helper: helperClass = 'form-helper-text',
  } = cssClasses;

  let html = '';

  // Handle text elements (headings, paragraphs)
  if (metadata.renderStrategy === 'text') {
    return `<${metadata.htmlTag}>${component.label}</${metadata.htmlTag}>`;
  }

  // Start container
  html += `<div class="${container}">`;

  // Add label for most components
  if (metadata.renderStrategy !== 'button' && component.label) {
    if (metadata.renderStrategy === 'checkbox' || metadata.renderStrategy === 'radio') {
      // Checkbox/radio labels wrap the input
    } else {
      html += `<label for="${component.id}" class="${labelClass}">`;
      html += component.label;
      if (component.required) {
        html += '<span class="required">*</span>';
      }
      html += '</label>';
    }
  }

  // Add help text
  if (component.helpText) {
    html += `<div id="${component.id}-help" class="${helperClass}">${component.helpText}</div>`;
  }

  // Generate input element
  switch (metadata.renderStrategy) {
    case 'input':
      // Special handling for phone inputs with country codes
      if (metadata.inputType === 'tel' && (component.countryCodes || component.allowAllCountries)) {
        html += generatePhoneInput(component, value, inputClass, formMetadata);
      } else {
        html += `<input`;
        Object.entries(metadata.attributes).forEach(([key, val]) => {
          if (val !== undefined && val !== null) {
            html += ` ${key}="${val}"`;
          }
        });
        html += ` class="${inputClass}"`;
        html += ` value="${value || ''}"`;
        
        // Add analytics tracking event handlers (exclude password fields)
        if (metadata.inputType !== 'password' && metadata.inputType !== 'hidden') {
          html += ` data-track-analytics="true"`;
          html += ` data-field-label="${component.label}"`;
          if (formMetadata?.formId) {
            html += ` data-form-id="${formMetadata.formId}"`;
          }
          
          // Add tracker function handlers (from analyticsSDK.injectTrackers)
          html += getTrackerEventHandlers(component);
        }
        
        html += ' />';
      }
      break;

    case 'textarea':
      html += `<textarea`;
      Object.entries(metadata.attributes).forEach(([key, val]) => {
        if (val !== undefined && val !== null && key !== 'value') {
          html += ` ${key}="${val}"`;
        }
      });
      html += ` class="${inputClass}"`;
      
      // Add analytics tracking event handlers
      html += ` data-track-analytics="true"`;
      html += ` data-field-label="${component.label}"`;
      if (formMetadata?.formId) {
        html += ` data-form-id="${formMetadata.formId}"`;
      }
      
      // Add tracker function handlers (from analyticsSDK.injectTrackers)
      html += getTrackerEventHandlers(component);
      
      html += `>${value || ''}</textarea>`;
      break;

    case 'select':
      html += `<select`;
      Object.entries(metadata.attributes).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          html += ` ${key}="${val}"`;
        }
      });
      html += ` class="${inputClass}"`;
      
      // Add analytics tracking event handlers
      html += ` data-track-analytics="true"`;
      html += ` data-field-label="${component.label}"`;
      if (formMetadata?.formId) {
        html += ` data-form-id="${formMetadata.formId}"`;
      }
      
      // Add tracker function handlers (from analyticsSDK.injectTrackers)
      html += getTrackerEventHandlers(component);
      
      html += '>';
      html += '<option value="">Select an option</option>';
      component.options?.forEach((option) => {
        const selected = value === option.value ? ' selected' : '';
        html += `<option value="${option.value}"${selected}>${option.label}</option>`;
      });
      html += '</select>';
      break;

    case 'checkbox':
    case 'radio':
      html = `<div class="${container}">`;
      html += '<label class="form-label-checkbox">';
      html += `<input type="${metadata.renderStrategy}"`;
      Object.entries(metadata.attributes).forEach(([key, val]) => {
        if (val !== undefined && val !== null && key !== 'type') {
          html += ` ${key}="${val}"`;
        }
      });
      html += ` class="${inputClass}"`;
      if (value) html += ' checked';
      
      // Add analytics tracking
      html += ` data-track-analytics="true"`;
      html += ` data-field-label="${component.label}"`;
      if (formMetadata?.formId) {
        html += ` data-form-id="${formMetadata.formId}"`;
      }
      
      // Add tracker function handlers (from analyticsSDK.injectTrackers)
      html += getTrackerEventHandlers(component);
      
      html += ' />';
      html += ` ${component.label}`;
      if (component.required) {
        html += '<span class="required">*</span>';
      }
      html += '</label>';
      break;

    case 'button':
      html += `<button`;
      Object.entries(metadata.attributes).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          html += ` ${key}="${val}"`;
        }
      });
      html += ` class="form-button"`;
      
      // Add analytics submission handler if submitToAnalytics is true
      if (component.submitToAnalytics) {
        const formId = formMetadata?.formId || 'unknown';
        const formTitle = (formMetadata?.formTitle || 'Untitled Form').replace(/'/g, "\\'");
        html += ` onclick="if(typeof window.FormBuilderSDK !== 'undefined' && window.FormBuilderSDK.handleAnalyticsSubmit) { window.FormBuilderSDK.handleAnalyticsSubmit(event, this, '${formId}', '${formTitle}'); } return false;"`;
      }
      // Add redirect handler if redirectUrl is provided (after analytics)
      else if (component.redirectUrl) {
        html += ` onclick="window.location.href='${component.redirectUrl}'; return false;"`;
      }
      
      html += `>`;
      html += component.label;
      html += '</button>';
      break;

    case 'group':
      html = `<${metadata.htmlTag} class="form-group-container">`;
      if (component.label) {
        html += `<legend class="form-group-title">${component.label}</legend>`;
      }
      component.children?.forEach((child) => {
        html += generateHTMLString(child, formValues[child.id], formValues, cssClasses, formMetadata);
      });
      
      // Handle condition children
      if (component.condition?.children) {
        component.condition.children.forEach((child) => {
          html += generateHTMLString(child, formValues[child.id], formValues, cssClasses, formMetadata);
        });
      }
      
      html += `</${metadata.htmlTag}>`;
      return html;
  }

  // Add error text placeholder
  if (component.errorText) {
    html += `<div id="${component.id}-error" class="${errorClass}" style="display: none;">${component.errorText}</div>`;
  }

  html += '</div>';
  return html;
}

/**
 * Parse entire form and generate complete HTML
 */
export function parseFormToHTML(
  formData: any,
  formValues: Record<string, any> = {},
  cssClasses?: Record<string, string>,
): string {
  // Start timer for completion time tracking
  // This starts fresh each time a form is rendered
  startFormTimer();
  
  // Check if form has analytics buttons for script injection
  const hasAnalyticsButton = formData.pages?.some((page: any) =>
    page.components?.some((comp: any) =>
      comp.htmlElement === 'button' && comp.submitToAnalytics
    )
  );
  
  let html = '<div class="form-builder-container">';

  html += `<form class="dynamic-form">`;

  // Prepare form metadata to pass to components
  const formMetadata = {
    formId: formData.form?.uid,
    formTitle: formData.form?.title,
  };

  // Iterate through pages
  formData.pages?.forEach((page: any) => {
    // Iterate through components
    page.components?.forEach((component: Component) => {
      html += generateHTMLString(component, formValues[component.id], formValues, cssClasses, formMetadata);
    });

    html += '</div>';
  });

  html += '</form>';
  
  // Add phone input script if there are phone fields
  const hasPhoneInput = formData.pages?.some((page: any) =>
    page.components?.some((comp: any) =>
      comp.htmlElement === 'input' &&
      comp.type === 'tel' &&
      (comp.countryCodes || comp.allowAllCountries)
    )
  );
  
  if (hasPhoneInput) {
    html += getPhoneInputScript();
  }
  
  // Add field analytics tracking script for all tracked fields
  html += getFieldAnalyticsScript();
  
  // Note: Analytics submission now handled via onclick handlers
  // No need to inject scripts here - the button has onclick="window.FormBuilderSDK.handleAnalyticsSubmit()"
  
  html += '</div>';

  return html;
}

/**
 * Generate phone input with country code selector
 */
function generatePhoneInput(
  component: Component | TrackedComponent,
  value: any = '',
  inputClass: string,
  formMetadata?: { formId?: string; formTitle?: string },
): string {
  // Get available country codes
  let availableCodes;
  if (component.allowAllCountries) {
    availableCodes = getAllCountryCodes();
  } else if (component.countryCodes && component.countryCodes.length > 0) {
    availableCodes = getCountryCodesByDialCodes(component.countryCodes);
  } else {
    return;
  }

  // Parse current value to extract country code and phone number
  let selectedDialCode = availableCodes[0]?.dialCode || '+1';
  let phoneNumber = value || '';
  
  if (typeof value === 'string' && value) {
    // Try to extract dial code from value
    const match = value.match(/^(\+\d+)\s*(.*)$/);
    if (match) {
      selectedDialCode = match[1];
      phoneNumber = match[2];
    }
  }

  let html = '<div class="phone-input-group">';
  
  // Country code selector
  html += `<select class="phone-country-code" id="${component.id}-country" data-for="${component.id}">`;
  availableCodes.forEach(country => {
    const selected = country.dialCode === selectedDialCode ? ' selected' : '';
    html += `<option value="${country.dialCode}"${selected}>${country.dialCode} ${country.name}</option>`;
  });
  html += '</select>';
  
  // Phone number input
  html += `<input`;
  html += ` type="tel"`;
  html += ` id="${component.id}"`;
  html += ` name="${component.id}"`;
  html += ` class="${inputClass} phone-number-input"`;
  html += ` value="${phoneNumber}"`;
  html += ` placeholder="${component.placeholder || 'Enter phone number'}"`;
  if (component.required) {
    html += ` required`;
  }
  if (component.validationRegex) {
    html += ` pattern="${component.validationRegex}"`;
  }
  
  // Add analytics tracking
  html += ` data-track-analytics="true"`;
  html += ` data-field-label="${component.label}"`;
  if (formMetadata?.formId) {
    html += ` data-form-id="${formMetadata.formId}"`;
  }
  
  // Add tracker function handlers (from analyticsSDK.injectTrackers)
  html += getTrackerEventHandlers(component);
  
  html += ' />';
  
  // Hidden input to store full phone number (country code + number)
  html += `<input type="hidden" id="${component.id}-full" name="${component.id}-full" value="${selectedDialCode} ${phoneNumber}" />`;
  
  html += '</div>';
  
  return html;
}

/**
 * Get CSS for phone input styling
 */
export function getPhoneInputCSS(): string {
  return `
/* Phone input with country code selector */
.phone-input-group {
  display: flex;
  gap: 0.5rem;
  align-items: stretch;
}

.phone-country-code {
  flex: 0 0 auto;
  min-width: 140px;
  padding: 0.5rem 0.75rem;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: #1f2937;
  background-color: #fff;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
  cursor: pointer;
}

.phone-country-code:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.phone-number-input {
  flex: 1 1 auto;
}

@media (max-width: 640px) {
  .phone-input-group {
    flex-direction: column;
  }
  
  .phone-country-code {
    min-width: 100%;
  }
}

/* Combine phone input values on change */
.phone-input-group .phone-country-code,
.phone-input-group .phone-number-input {
  box-sizing: border-box;
}
`;
}

/**
 * Generate JavaScript for phone input handling
 */
export function getPhoneInputScript(): string {
  return `
<script>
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
</script>
`;
}

/**
 * Generate JavaScript for field analytics tracking (focus, blur, change events)
 */
export function getFieldAnalyticsScript(): string {
  const analyticsUrl = getAnalyticsUrl();
  const trackPath = '/api/analytics/track';
  const endpoint = `${analyticsUrl}${trackPath}`;
  
  return `
<script>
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
</script>
`;
}

/**
 * Generate JavaScript for analytics submission handling
 */
export function getAnalyticsSubmitScript(formId?: string): string {
  const analyticsUrl = getAnalyticsUrl();
  const submitPath = getSubmitPath();
  const endpoint = `${analyticsUrl}${submitPath}`;
  
  return `
<script>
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
          formTitle: document.querySelector('.dynamic-form')?.getAttribute('data-form-title') || 'Untitled Form',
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
</script>
`;
}

/**
 * Get all visible components based on conditions
 */
export function getVisibleComponents(
  components: (Component | TrackedComponent)[],
  formValues: Record<string, any> = {},
): (Component | TrackedComponent)[] {
  return components.filter((component) => {
    const metadata = getRenderMetadata(component, formValues);
    return metadata.shouldRender;
  });
}

/**
 * Validate component based on its type and value
 */
export function validateComponent(
  component: Component | TrackedComponent,
  value: any,
): { valid: boolean; error?: string } {
  // Check required
  if (component.required) {
    if (value === undefined || value === null || value === '') {
      return {
        valid: false,
        error: component.errorText || `${component.label} is required`,
      };
    }
  }

  // Skip validation if no value
  if (!value && !component.required) {
    return { valid: true };
  }

  // Validate using validation regex if provided
  if (component.validationRegex && value) {
    try {
      const regex = new RegExp(component.validationRegex);
      if (!regex.test(String(value))) {
        return {
          valid: false,
          error: component.errorText || `Invalid format for ${component.label}`,
        };
      }
    } catch (e) {
      console.warn('Invalid regex pattern:', component.validationRegex);
    }
  }

  // Type-specific validation based on input type
  const inputType = component.type || (component.htmlElement === 'input' ? 'text' : '');

  switch (inputType) {
    case 'email':
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return {
          valid: false,
          error: component.errorText || 'Please enter a valid email address',
        };
      }
      break;

    case 'url':
      if (value) {
        try {
          new URL(value);
        } catch {
          return {
            valid: false,
            error: component.errorText || 'Please enter a valid URL',
          };
        }
      }
      break;

    case 'number':
      if (value !== undefined && value !== '') {
        const num = Number(value);
        if (isNaN(num)) {
          return {
            valid: false,
            error: component.errorText || 'Please enter a valid number',
          };
        }
        if (component.min !== undefined && num < Number(component.min)) {
          return {
            valid: false,
            error: component.errorText || `Value must be at least ${component.min}`,
          };
        }
        if (component.max !== undefined && num > Number(component.max)) {
          return {
            valid: false,
            error: component.errorText || `Value must be at most ${component.max}`,
          };
        }
      }
      break;

    case 'tel':
      if (value && !/^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/.test(value)) {
        return {
          valid: false,
          error: component.errorText || 'Please enter a valid phone number',
        };
      }
      break;
  }

  return { valid: true };
}

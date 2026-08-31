import type { FormComponent } from '../context/FormContext';
import { countryCodes } from './countryCodes';
import { validationPatterns } from './validationRegex';

interface Page {
    id: string;
    title: string;
    components: FormComponent[];
}

interface ExportOptions {
    title?: string;
    includeAnalytics?: boolean;
    analyticsEndpoint?: string;
    formId?: string;
    /** Overrides the generated download filename (extension included). */
    filename?: string;
}

export const exportFormAsHTML = (
    pages: Page[],
    options: ExportOptions = {}
): string => {
    const {
        title = 'Form',
        includeAnalytics = false,
        analyticsEndpoint = '',
        formId = ''
    } = options;

    const generateCSS = () => `
    * {
      box-sizing: border-box;
    }

    :root {
      --primary: #6c5ce7;
      --primary-foreground: #ffffff;
      --secondary: #f3f4f6;
      --destructive: #ef4444;
      --border: #e5e7eb;
      --input-background: #ffffff;
      --card: #ffffff;
      --foreground: #111827;
      --muted-foreground: #6b7280;
      --accent: #f9fafb;
      --font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    body {
      margin: 0;
      padding: 0;
      font-family: var(--font-family);
      background-color: #f3f4f6;
      color: var(--foreground);
      line-height: 1.5;
    }

    .container {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem 1rem;
    }

    .form-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .form-header h1 {
      font-size: 2rem;
      font-weight: 700;
      color: var(--foreground);
      margin: 0 0 0.5rem 0;
    }

    .form-wrapper {
      background-color: var(--card);
      border-radius: 0.75rem;
      padding: 2.5rem;
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
      border: 1px solid var(--border);
    }

    .form-fields {
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-field-label {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--foreground);
      margin-bottom: 0.25rem;
    }

    .form-field-required {
      color: var(--destructive);
    }

    .form-field-input,
    .form-field-textarea,
    .form-field-select {
      width: 100%;
      padding: 0.625rem 0.875rem;
      font-size: 0.875rem;
      color: var(--foreground);
      background-color: var(--input-background);
      border: 1px solid var(--border);
      border-radius: 0.375rem;
      transition: all 0.2s ease-in-out;
      font-family: var(--font-family);
    }

    .form-field-input:focus,
    .form-field-textarea:focus,
    .form-field-select:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(108, 92, 231, 0.1);
    }

    .form-field-input.error,
    .form-field-textarea.error,
    .form-field-select.error {
      border-color: var(--destructive);
    }

    .form-field-input.error:focus,
    .form-field-textarea.error:focus,
    .form-field-select.error:focus {
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }

    .form-field-textarea {
      resize: vertical;
      min-height: 100px;
    }

    .form-field-checkbox-label,
    .form-field-radio-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: var(--foreground);
      cursor: pointer;
    }

    .form-field-checkbox,
    .form-field-radio-label input[type="radio"] {
      width: 1.125rem;
      height: 1.125rem;
      cursor: pointer;
      accent-color: var(--primary);
    }

    .form-field-radio-group {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .form-field-phone-wrapper {
      display: flex;
      gap: 0.5rem;
    }

    .form-field-phone-country {
      flex: 0 0 auto;
      min-width: 150px;
      max-width: 200px;
      padding: 0.625rem;
      font-size: 0.875rem;
      color: var(--foreground);
      border: 1px solid var(--border);
      border-radius: 0.375rem;
      background-color: var(--card);
      cursor: pointer;
      transition: all 0.15s ease-in-out;
    }

    .form-field-phone-country:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(108, 92, 231, 0.1);
    }

    .form-field-phone-input {
      flex: 1;
      padding: 0.625rem;
      font-size: 0.875rem;
      color: var(--foreground);
      border: 1px solid var(--border);
      border-radius: 0.375rem;
      background-color: var(--card);
      transition: all 0.15s ease-in-out;
    }

    .form-field-phone-input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(108, 92, 231, 0.1);
    }

    .form-field-help {
      font-size: 0.8125rem;
      color: var(--muted-foreground);
      margin: 0;
      line-height: 1.4;
    }

    .form-field-error {
      font-size: 0.8125rem;
      color: var(--destructive);
      margin: 0;
      line-height: 1.4;
      font-weight: 500;
    }

    .form-field-standalone {
      margin: 1.5rem 0;
    }

    .form-title {
      font-size: 2rem;
      font-weight: 700;
      color: var(--foreground);
      margin: 0;
      line-height: 1.2;
    }

    .form-description {
      font-size: 1rem;
      color: var(--muted-foreground);
      margin: 0;
      line-height: 1.6;
      white-space: pre-wrap;
    }

    .form-group-container {
      border: 1px solid var(--border);
      border-radius: 0.5rem;
      padding: 1.5rem;
      margin-top: 1.5rem;
      background-color: var(--accent);
    }

    .form-group-title {
      margin: 0 0 0.5rem 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--foreground);
    }

    .form-group-help {
      margin: 0 0 1rem 0;
      font-size: 0.875rem;
      color: var(--muted-foreground);
    }

    .form-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 2rem;
    }

    .form-button {
      padding: 0.625rem 1.5rem;
      font-size: 0.9375rem;
      font-weight: 500;
      border-radius: 0.375rem;
      cursor: pointer;
      transition: all 0.2s ease-in-out;
      box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
      flex: 1;
      min-width: fit-content;
      border: none;
    }

    .form-button-primary {
      color: var(--primary-foreground);
      background-color: var(--primary);
    }

    .form-button-primary:hover {
      opacity: 0.9;
      transform: translateY(-1px);
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .form-button-secondary {
      color: var(--foreground);
      background-color: var(--secondary);
      border: 1px solid var(--border);
    }

    .form-button-secondary:hover {
      background-color: var(--accent);
      transform: translateY(-1px);
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .page-navigation {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 1px solid var(--border);
    }

    .nav-button {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1.25rem;
      font-size: 0.9375rem;
      font-weight: 500;
      color: var(--foreground);
      background-color: var(--secondary);
      border: 1px solid var(--border);
      border-radius: 0.375rem;
      cursor: pointer;
      transition: all 0.2s ease-in-out;
    }

    .nav-button:hover:not(:disabled) {
      background-color: var(--primary);
      color: var(--primary-foreground);
      border-color: var(--primary);
      transform: translateY(-1px);
      box-shadow: 0 4px 6px -1px rgba(108, 92, 231, 0.2);
    }

    .nav-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .page-indicator {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      background-color: var(--accent);
      border-radius: 0.375rem;
      font-weight: 600;
    }

    .success-message {
      text-align: center;
      padding: 3rem 2rem;
    }

    .success-message h2 {
      color: #10b981;
      font-size: 2rem;
      margin: 0 0 1rem 0;
    }

    @media (max-width: 768px) {
      .container {
        padding: 1rem;
      }

      .form-wrapper {
        padding: 1.5rem;
      }

      .form-header h1 {
        font-size: 1.5rem;
      }

      .form-field-phone-wrapper {
        flex-direction: column;
      }

      .form-field-phone-country {
        max-width: 100%;
      }
    }
  `;

    const generateJS = () => `
    const countryCodes = ${JSON.stringify(countryCodes)};
    const validationPatterns = ${JSON.stringify(validationPatterns)};

    let currentPageIndex = 0;
    const formData = {};
    const errors = {};
    const touched = {};
    ${includeAnalytics ? `let formStartTime = Date.now();` : ''}

    function showPage(index) {
      const pages = document.querySelectorAll('.form-page');
      pages.forEach((page, i) => {
        page.style.display = i === index ? 'block' : 'none';
      });
      
      currentPageIndex = index;
      updateNavigation();
    }

    function updateNavigation() {
      const prevBtn = document.getElementById('prevBtn');
      const nextBtn = document.getElementById('nextBtn');
      const submitBtn = document.getElementById('submitBtn');
      const pageIndicator = document.getElementById('pageIndicator');
      const totalPages = document.querySelectorAll('.form-page').length;

      if (totalPages <= 1) {
        document.querySelector('.page-navigation')?.remove();
        return;
      }

      if (prevBtn) prevBtn.disabled = currentPageIndex === 0;
      if (nextBtn) nextBtn.style.display = currentPageIndex === totalPages - 1 ? 'none' : 'flex';
      if (submitBtn) submitBtn.style.display = currentPageIndex === totalPages - 1 ? 'flex' : 'none';
      if (pageIndicator) pageIndicator.textContent = \`\${currentPageIndex + 1} / \${totalPages}\`;
    }

    function validateField(id, value, component) {
      if (component.required && !value) {
        errors[id] = component.errorText || \`\${component.label} is required\`;
        return false;
      }

      const fieldPattern = validationPatterns[component.value];
      if (fieldPattern && value) {
        const regex = new RegExp(fieldPattern.pattern);
        if (!regex.test(String(value))) {
          errors[id] = component.errorText || fieldPattern.message;
          return false;
        }
      }

      if (component.validationRegex && value) {
        try {
          const regex = new RegExp(component.validationRegex);
          if (!regex.test(String(value))) {
            errors[id] = component.errorText || \`\${component.label} is invalid\`;
            return false;
          }
        } catch (error) {
          console.error('Invalid regex:', error);
        }
      }

      delete errors[id];
      return true;
    }

    function handleFieldChange(id, value) {
      formData[id] = value;
      if (errors[id]) {
        delete errors[id];
        updateFieldError(id);
      }
    }

    function handleFieldBlur(id, component) {
      touched[id] = true;
      validateField(id, formData[id], component);
      updateFieldError(id);
    }

    function updateFieldError(id) {
      const errorElement = document.getElementById(\`error-\${id}\`);
      if (errorElement) {
        if (touched[id] && errors[id]) {
          errorElement.textContent = errors[id];
          errorElement.style.display = 'block';
          const input = document.getElementById(id);
          if (input) input.classList.add('error');
        } else {
          errorElement.style.display = 'none';
          const input = document.getElementById(id);
          if (input) input.classList.remove('error');
        }
      }
    }

    function nextPage() {
      const totalPages = document.querySelectorAll('.form-page').length;
      if (currentPageIndex < totalPages - 1) {
        showPage(currentPageIndex + 1);
      }
    }

    function prevPage() {
      if (currentPageIndex > 0) {
        showPage(currentPageIndex - 1);
      }
    }

    ${includeAnalytics ? `
    async function trackAnalytics(eventType, fieldId, fieldLabel, value) {
      try {
        await fetch('${analyticsEndpoint}', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventType,
            fieldId,
            fieldLabel,
            value,
            formId: '${formId}',
            timestamp: new Date().toISOString()
          })
        });
      } catch (error) {
        console.error('Analytics tracking error:', error);
      }
    }` : ''}

    async function handleSubmit(event) {
      event.preventDefault();
      
      // Validate all fields
      let isValid = true;
      const allFields = document.querySelectorAll('[data-field-component]');
      allFields.forEach(field => {
        const component = JSON.parse(field.getAttribute('data-field-component'));
        const value = formData[component.id];
        touched[component.id] = true;
        if (!validateField(component.id, value, component)) {
          isValid = false;
        }
        updateFieldError(component.id);
      });

      if (!isValid) {
        alert('Please fix the errors in the form');
        return;
      }

      ${includeAnalytics ? `
      const completionTime = Math.round((Date.now() - formStartTime) / 1000);
      console.log('Form completed in', completionTime, 'seconds');
      ` : ''}

      // Show success message
      document.querySelector('.form-wrapper').innerHTML = \`
        <div class="success-message">
          <h2>✅ Thank You!</h2>
          <p>Your form has been submitted successfully.</p>
        </div>
      \`;
    }

    // Initialize
    document.addEventListener('DOMContentLoaded', function() {
      showPage(0);
    });
  `;

    const renderField = (component: FormComponent): string => {
        const fieldData = JSON.stringify({
            id: component.id,
            label: component.label,
            value: component.value,
            required: component.required,
            validationRegex: component.validationRegex,
            errorText: component.errorText
        });

        const analyticsAttrs = includeAnalytics ? `
      onfocus="trackAnalytics('focus', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', null)"
      onblur="trackAnalytics('blur', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', null)"
    ` : '';

        switch (component.value) {
            case 'title':
                return `<h1 class="form-title">${component.label}</h1>`;

            case 'description':
                return `<p class="form-description">${component.label}</p>`;

            case 'text-input':
                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-label" for="${component.id}">
              ${component.label}
              ${component.required ? '<span class="form-field-required"> *</span>' : ''}
            </label>
            <input
              type="text"
              id="${component.id}"
              name="${component.id}"
              placeholder="${component.placeholder || ''}"
              ${component.required ? 'required' : ''}
              class="form-field-input"
              onchange="handleFieldChange('${component.id}', this.value); ${includeAnalytics ? `trackAnalytics('change', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', this.value)` : ''}"
              onblur="handleFieldBlur('${component.id}', ${fieldData})"
              ${analyticsAttrs}
            />
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;

            case 'text-area':
                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-label" for="${component.id}">
              ${component.label}
              ${component.required ? '<span class="form-field-required"> *</span>' : ''}
            </label>
            <textarea
              id="${component.id}"
              name="${component.id}"
              placeholder="${component.placeholder || ''}"
              ${component.required ? 'required' : ''}
              class="form-field-textarea"
              rows="4"
              onchange="handleFieldChange('${component.id}', this.value); ${includeAnalytics ? `trackAnalytics('change', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', this.value)` : ''}"
              onblur="handleFieldBlur('${component.id}', ${fieldData})"
              ${analyticsAttrs}
            ></textarea>
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;

            case 'email':
                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-label" for="${component.id}">
              ${component.label}
              ${component.required ? '<span class="form-field-required"> *</span>' : ''}
            </label>
            <input
              type="email"
              id="${component.id}"
              name="${component.id}"
              placeholder="${component.placeholder || 'email@example.com'}"
              ${component.required ? 'required' : ''}
              class="form-field-input"
              onchange="handleFieldChange('${component.id}', this.value); ${includeAnalytics ? `trackAnalytics('change', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', this.value)` : ''}"
              onblur="handleFieldBlur('${component.id}', ${fieldData})"
              ${analyticsAttrs}
            />
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;

            case 'password':
                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-label" for="${component.id}">
              ${component.label}
              ${component.required ? '<span class="form-field-required"> *</span>' : ''}
            </label>
            <input
              type="password"
              id="${component.id}"
              name="${component.id}"
              placeholder="${component.placeholder || ''}"
              ${component.required ? 'required' : ''}
              class="form-field-input"
              onchange="handleFieldChange('${component.id}', this.value)"
              onblur="handleFieldBlur('${component.id}', ${fieldData})"
              ${analyticsAttrs}
            />
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;

            case 'number':
                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-label" for="${component.id}">
              ${component.label}
              ${component.required ? '<span class="form-field-required"> *</span>' : ''}
            </label>
            <input
              type="number"
              id="${component.id}"
              name="${component.id}"
              placeholder="${component.placeholder || ''}"
              ${component.required ? 'required' : ''}
              class="form-field-input"
              onchange="handleFieldChange('${component.id}', this.value); ${includeAnalytics ? `trackAnalytics('change', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', this.value)` : ''}"
              onblur="handleFieldBlur('${component.id}', ${fieldData})"
              ${analyticsAttrs}
            />
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;

            case 'url':
                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-label" for="${component.id}">
              ${component.label}
              ${component.required ? '<span class="form-field-required"> *</span>' : ''}
            </label>
            <input
              type="url"
              id="${component.id}"
              name="${component.id}"
              placeholder="${component.placeholder || 'https://example.com'}"
              ${component.required ? 'required' : ''}
              class="form-field-input"
              onchange="handleFieldChange('${component.id}', this.value); ${includeAnalytics ? `trackAnalytics('change', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', this.value)` : ''}"
              onblur="handleFieldBlur('${component.id}', ${fieldData})"
              ${analyticsAttrs}
            />
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;

            case 'phone': {
                const availableCountries = component.allowAllCountries
                    ? countryCodes
                    : component.countryCodes && component.countryCodes.length > 0
                        ? countryCodes.filter(c => component.countryCodes?.includes(c.code))
                        : [countryCodes[0]];

                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-label" for="${component.id}">
              ${component.label}
              ${component.required ? '<span class="form-field-required"> *</span>' : ''}
            </label>
            <div class="form-field-phone-wrapper">
              <select
                id="${component.id}-country"
                name="${component.id}-country"
                class="form-field-phone-country"
                onchange="handleFieldChange('${component.id}-country', this.value)"
              >
                ${availableCountries.map(country =>
                    `<option value="${country.dialCode}">${country.dialCode} ${country.name}</option>`
                ).join('')}
              </select>
              <input
                type="tel"
                id="${component.id}"
                name="${component.id}"
                placeholder="${component.placeholder || 'Phone number'}"
                ${component.required ? 'required' : ''}
                class="form-field-phone-input"
                onchange="handleFieldChange('${component.id}', this.value); ${includeAnalytics ? `trackAnalytics('change', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', this.value)` : ''}"
                onblur="handleFieldBlur('${component.id}', ${fieldData})"
                ${analyticsAttrs}
              />
            </div>
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;
            }

            case 'checkbox':
                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-checkbox-label">
              <input
                type="checkbox"
                id="${component.id}"
                name="${component.id}"
                ${component.required ? 'required' : ''}
                class="form-field-checkbox"
                onchange="handleFieldChange('${component.id}', this.checked); ${includeAnalytics ? `trackAnalytics('change', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', this.checked)` : ''}"
                onblur="handleFieldBlur('${component.id}', ${fieldData})"
              />
              <span>${component.label}</span>
            </label>
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;

            case 'radio-button': {
                const options = component.options || ['Option 1', 'Option 2'];
                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-label">
              ${component.label}
              ${component.required ? '<span class="form-field-required"> *</span>' : ''}
            </label>
            <div class="form-field-radio-group">
              ${options.map((option, index) => `
                <label class="form-field-radio-label">
                  <input
                    type="radio"
                    name="${component.id}"
                    value="${option}"
                    ${component.required && index === 0 ? 'required' : ''}
                    onchange="handleFieldChange('${component.id}', this.value); ${includeAnalytics ? `trackAnalytics('change', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', this.value)` : ''}"
                    onblur="handleFieldBlur('${component.id}', ${fieldData})"
                  />
                  <span>${option}</span>
                </label>
              `).join('')}
            </div>
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;
            }

            case 'dropdown': {
                const dropdownOptions = component.options || ['Option 1', 'Option 2', 'Option 3'];
                console.log(component.options);
                console.log(dropdownOptions);
                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-label" for="${component.id}">
              ${component.label}
              ${component.required ? '<span class="form-field-required"> *</span>' : ''}
            </label>
            <select
              id="${component.id}"
              name="${component.id}"
              ${component.required ? 'required' : ''}
              class="form-field-select"
              onchange="handleFieldChange('${component.id}', this.value); ${includeAnalytics ? `trackAnalytics('change', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', this.value)` : ''}"
              onblur="handleFieldBlur('${component.id}', ${fieldData})"
              ${analyticsAttrs}
            >
              <option value="">Select an option</option>
              ${dropdownOptions.map(option =>
                    `<option value="${option}">${option}</option>`
                ).join('')}
            </select>
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;
            }

            case 'date-picker':
                return `
          <div class="form-field" data-field-component='${fieldData}'>
            <label class="form-field-label" for="${component.id}">
              ${component.label}
              ${component.required ? '<span class="form-field-required"> *</span>' : ''}
            </label>
            <input
              type="date"
              id="${component.id}"
              name="${component.id}"
              ${component.required ? 'required' : ''}
              class="form-field-input"
              onchange="handleFieldChange('${component.id}', this.value); ${includeAnalytics ? `trackAnalytics('change', '${component.id}', '${component.label?.replace(/'/g, "\\'")}', this.value)` : ''}"
              onblur="handleFieldBlur('${component.id}', ${fieldData})"
              ${analyticsAttrs}
            />
            ${component.helpText ? `<p class="form-field-help">${component.helpText}</p>` : ''}
            <p id="error-${component.id}" class="form-field-error" style="display: none;"></p>
          </div>
        `;

            default:
                return '';
        }
    };

    const renderPage = (page: Page): string => {
        const nonButtonComponents = page.components.filter(c => c.value !== 'button' && c.value !== 'group');
        const buttonComponents = page.components.filter(c => c.value === 'button');
        const groupComponents = page.components.filter(c => c.value === 'group');

        const fieldsHTML = nonButtonComponents.map(component => {
            if (component.value === 'title' || component.value === 'description') {
                return `<div class="form-field-standalone">${renderField(component)}</div>`;
            }
            return renderField(component);
        }).join('');

        const groupsHTML = groupComponents.map(group => `
      <div class="form-group-container">
        ${group.label ? `<h3 class="form-group-title">${group.label}</h3>` : ''}
        ${group.helpText ? `<p class="form-group-help">${group.helpText}</p>` : ''}
        ${(group.children || []).map(child => renderField(child)).join('')}
      </div>
    `).join('');

        const buttonsHTML = buttonComponents.length > 0 ? `
      <div class="form-buttons">
        ${buttonComponents.map(button => `
          <button
            type="button"
            class="form-button ${button.buttonType === 'secondary' ? 'form-button-secondary' : 'form-button-primary'}"
            onclick="${button.redirectUrl ? `window.location.href='${button.redirectUrl}'` : 'console.log(\'Button clicked\')'}"
          >
            ${button.label}
          </button>
        `).join('')}
      </div>
    ` : '';

        return `
      <div class="form-page">
        <div class="form-fields">
          ${fieldsHTML}
          ${groupsHTML}
        </div>
        ${buttonsHTML}
      </div>
    `;
    };

    const pagesHTML = pages.map(page => renderPage(page)).join('');

    const navigationHTML = pages.length > 1 ? `
    <div class="page-navigation">
      <button type="button" class="nav-button" id="prevBtn" onclick="prevPage()">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Previous
      </button>
      <div class="page-indicator" id="pageIndicator">1 / ${pages.length}</div>
      <button type="button" class="nav-button" id="nextBtn" onclick="nextPage()" style="display: flex;">
        Next
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      <button type="submit" class="nav-button" id="submitBtn" style="display: none;">Submit Form</button>
    </div>
  ` : '<button type="submit" class="form-button form-button-primary" style="margin-top: 2rem;">Submit Form</button>';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>${generateCSS()}</style>
</head>
<body>
  <div class="container">
    <div class="form-header">
      <h1>${title}</h1>
    </div>
    <div class="form-wrapper">
      <form onsubmit="handleSubmit(event)" id="dynamicForm">
        ${pagesHTML}
        ${navigationHTML}
      </form>
    </div>
  </div>
  <script>${generateJS()}</script>
</body>
</html>`;
};

// Trigger download of the HTML file
export const downloadFormAsHTML = (
    pages: Page[],
    options: ExportOptions = {}
): void => {
    const htmlContent = exportFormAsHTML(pages, options);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download =
        options.filename ??
        `${options.title?.replace(/\s+/g, '-').toLowerCase() || 'form'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};


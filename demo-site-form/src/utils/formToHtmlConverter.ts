/**
 * Form to HTML Converter
 * Converts form JSON data structure to HTML output
 */

import type { FormData, FormComponent } from '../mocks/formMocks';

export interface ConversionOptions {
  includeStyles?: boolean;
  includeFormTag?: boolean;
  includeSubmitButton?: boolean;
  className?: string;
  theme?: 'default' | 'modern' | 'minimal';
}

const defaultOptions: ConversionOptions = {
  includeStyles: true,
  includeFormTag: true,
  includeSubmitButton: true,
  className: 'form-container',
  theme: 'default'
};

/**
 * Get CSS styles based on theme
 */
function getStyles(theme: string = 'default'): string {
  const baseStyles = `
    .form-container {
      max-width: 600px;
      margin: 0 auto;
      padding: 2rem;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    }
    
    .form-title {
      font-size: 2rem;
      font-weight: 700;
      color: #111827;
      margin: 0 0 0.5rem 0;
    }
    
    .form-description {
      font-size: 1rem;
      color: #6b7280;
      margin: 0 0 2rem 0;
      line-height: 1.6;
    }
    
    .form-group {
      margin-bottom: 1.5rem;
    }
    
    .form-label {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.5rem;
    }
    
    .form-label .required {
      color: #ef4444;
      margin-left: 0.25rem;
    }
    
    .form-input,
    .form-select,
    .form-textarea {
      width: 100%;
      padding: 0.75rem 1rem;
      font-size: 1rem;
      line-height: 1.5;
      color: #111827;
      background-color: #ffffff;
      border: 1px solid #d1d5db;
      border-radius: 0.5rem;
      transition: all 0.2s;
      box-sizing: border-box;
    }
    
    .form-input:focus,
    .form-select:focus,
    .form-textarea:focus {
      outline: none;
      border-color: #117ACA;
      box-shadow: 0 0 0 3px rgba(17, 122, 202, 0.1);
    }
    
    .form-checkbox-group {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    .form-checkbox {
      width: 1.125rem;
      height: 1.125rem;
      cursor: pointer;
    }
    
    .form-button {
      padding: 0.75rem 1.5rem;
      font-size: 1rem;
      font-weight: 600;
      color: #ffffff;
      background-color: #117ACA;
      border: none;
      border-radius: 0.5rem;
      cursor: pointer;
      transition: background-color 0.2s;
    }
    
    .form-button:hover {
      background-color: #0e63a3;
    }
    
    .form-button-secondary {
      background-color: #6b7280;
    }
    
    .form-button-secondary:hover {
      background-color: #4b5563;
    }
  `;

  const themeStyles: Record<string, string> = {
    modern: `
      .form-container {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 1rem;
      }
      .form-title { color: #ffffff; }
      .form-description { color: rgba(255, 255, 255, 0.9); }
      .form-label { color: #ffffff; }
    `,
    minimal: `
      .form-container {
        padding: 1rem;
        background: transparent;
      }
      .form-input,
      .form-select,
      .form-textarea {
        border-radius: 0;
        border: none;
        border-bottom: 2px solid #d1d5db;
      }
    `
  };

  return baseStyles + (themeStyles[theme] || '');
}

/**
 * Convert a single component to HTML
 */
function componentToHTML(component: FormComponent, formId: string): string {
  const requiredMark = component.required ? '<span class="required">*</span>' : '';
  
  switch (component.value) {
    case 'title':
      return `<h1 class="form-title">${component.label}</h1>`;
    
    case 'description':
      return `<p class="form-description">${component.label}</p>`;
    
    case 'text-input':
      return `
        <div class="form-group">
          <label class="form-label" for="${component.id}">
            ${component.label}${requiredMark}
          </label>
          <input
            type="text"
            id="${component.id}"
            name="${component.id}"
            class="form-input"
            placeholder="${component.placeholder || ''}"
            ${component.required ? 'required' : ''}
          />
        </div>
      `;
    
    case 'email':
      return `
        <div class="form-group">
          <label class="form-label" for="${component.id}">
            ${component.label}${requiredMark}
          </label>
          <input
            type="email"
            id="${component.id}"
            name="${component.id}"
            class="form-input"
            placeholder="${component.placeholder || ''}"
            ${component.required ? 'required' : ''}
          />
        </div>
      `;
    
    case 'tel':
      return `
        <div class="form-group">
          <label class="form-label" for="${component.id}">
            ${component.label}${requiredMark}
          </label>
          <input
            type="tel"
            id="${component.id}"
            name="${component.id}"
            class="form-input"
            placeholder="${component.placeholder || ''}"
            ${component.required ? 'required' : ''}
          />
        </div>
      `;
    
    case 'number':
      return `
        <div class="form-group">
          <label class="form-label" for="${component.id}">
            ${component.label}${requiredMark}
          </label>
          <input
            type="number"
            id="${component.id}"
            name="${component.id}"
            class="form-input"
            placeholder="${component.placeholder || ''}"
            min="${component.min || ''}"
            max="${component.max || ''}"
            step="${component.step || ''}"
            ${component.required ? 'required' : ''}
          />
        </div>
      `;
    
    case 'date':
      return `
        <div class="form-group">
          <label class="form-label" for="${component.id}">
            ${component.label}${requiredMark}
          </label>
          <input
            type="date"
            id="${component.id}"
            name="${component.id}"
            class="form-input"
            ${component.required ? 'required' : ''}
          />
        </div>
      `;
    
    case 'select':
      const options = component.options?.map(opt => 
        `<option value="${opt.value}">${opt.label}</option>`
      ).join('\n            ') || '';
      
      return `
        <div class="form-group">
          <label class="form-label" for="${component.id}">
            ${component.label}${requiredMark}
          </label>
          <select
            id="${component.id}"
            name="${component.id}"
            class="form-select"
            ${component.required ? 'required' : ''}
          >
            ${options}
          </select>
        </div>
      `;
    
    case 'textarea':
      return `
        <div class="form-group">
          <label class="form-label" for="${component.id}">
            ${component.label}${requiredMark}
          </label>
          <textarea
            id="${component.id}"
            name="${component.id}"
            class="form-textarea"
            rows="${component.rows || 4}"
            placeholder="${component.placeholder || ''}"
            ${component.required ? 'required' : ''}
          ></textarea>
        </div>
      `;
    
    case 'checkbox':
      return `
        <div class="form-group">
          <div class="form-checkbox-group">
            <input
              type="checkbox"
              id="${component.id}"
              name="${component.id}"
              class="form-checkbox"
              ${component.required ? 'required' : ''}
            />
            <label class="form-label" for="${component.id}" style="margin-bottom: 0;">
              ${component.label}${requiredMark}
            </label>
          </div>
        </div>
      `;
    
    case 'button':
      const buttonClass = component.buttonType === 'secondary' 
        ? 'form-button form-button-secondary'
        : 'form-button';
      return `
        <button type="submit" class="${buttonClass}">
          ${component.label}
        </button>
      `;
    
    case 'group':
      const childrenHTML = component.children?.map(child => 
        componentToHTML(child, formId)
      ).join('\n') || '';
      
      return `
        <div class="form-group-container">
          <h3>${component.label}</h3>
          ${childrenHTML}
        </div>
      `;
    
    default:
      return `<!-- Unknown component type: ${component.value} -->`;
  }
}

/**
 * Convert form data to HTML
 */
export function formToHTML(formData: FormData, options: ConversionOptions = {}): string {
  const opts = { ...defaultOptions, ...options };
  
  let html = '';
  
  // Add styles
  if (opts.includeStyles) {
    html += `<style>\n${getStyles(opts.theme)}\n</style>\n\n`;
  }
  
  // Container div
  html += `<div class="${opts.className}">\n`;
  
  // Form title and description
  html += `  <h1 class="form-title">${formData.form.title}</h1>\n`;
  if (formData.form.description) {
    html += `  <p class="form-description">${formData.form.description}</p>\n`;
  }
  
  // Form tag
  if (opts.includeFormTag) {
    html += `  <form id="form-${formData.form.id}" method="POST">\n`;
  }
  
  // Render all pages and components
  formData.pages.forEach((page, pageIndex) => {
    if (formData.form.type === 'multiple' && formData.pages.length > 1) {
      html += `    <div class="form-page" data-page="${pageIndex}">\n`;
      html += `      <h2 class="page-title">${page.title}</h2>\n`;
    }
    
    page.components.forEach(component => {
      // Skip button components if we're adding our own submit button
      if (component.value === 'button' && opts.includeSubmitButton) {
        return;
      }
      
      const componentHTML = componentToHTML(component, formData.form.id);
      html += `    ${componentHTML}\n`;
    });
    
    if (formData.form.type === 'multiple' && formData.pages.length > 1) {
      html += `    </div>\n`;
    }
  });
  
  // Add submit button if needed
  if (opts.includeSubmitButton && opts.includeFormTag) {
    html += `    <button type="submit" class="form-button">Submit</button>\n`;
  }
  
  // Close form tag
  if (opts.includeFormTag) {
    html += `  </form>\n`;
  }
  
  // Close container
  html += `</div>`;
  
  return html;
}

/**
 * Convert form data to plain HTML (no form tag)
 */
export function formToStaticHTML(formData: FormData): string {
  return formToHTML(formData, {
    includeFormTag: false,
    includeSubmitButton: false,
    includeStyles: true
  });
}

/**
 * Convert submitted form data to HTML display
 */
export function submittedDataToHTML(
  formData: FormData,
  submittedValues: Record<string, any>
): string {
  let html = `
    <style>
      .submission-container {
        max-width: 600px;
        margin: 0 auto;
        padding: 2rem;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
      
      .submission-title {
        font-size: 1.5rem;
        font-weight: 700;
        color: #16a34a;
        margin: 0 0 1rem 0;
      }
      
      .submission-item {
        display: grid;
        grid-template-columns: 200px 1fr;
        gap: 1rem;
        padding: 1rem 0;
        border-bottom: 1px solid #e5e7eb;
      }
      
      .submission-label {
        font-weight: 600;
        color: #374151;
      }
      
      .submission-value {
        color: #111827;
      }
    </style>
    
    <div class="submission-container">
      <h2 class="submission-title">✓ Form Submitted Successfully</h2>
      <p>Thank you for submitting the form. Here are your details:</p>
  `;
  
  formData.pages.forEach(page => {
    page.components.forEach(component => {
      const value = submittedValues[component.id];
      
      // Skip titles, descriptions, and buttons
      if (['title', 'description', 'button'].includes(component.value)) {
        return;
      }
      
      // Skip empty values
      if (value === undefined || value === null || value === '') {
        return;
      }
      
      let displayValue = value;
      
      // Handle select options
      if (component.value === 'select' && component.options) {
        const option = component.options.find(opt => opt.value === value);
        displayValue = option?.label || value;
      }
      
      // Handle checkbox
      if (component.value === 'checkbox') {
        displayValue = value ? '✓ Yes' : '✗ No';
      }
      
      html += `
        <div class="submission-item">
          <div class="submission-label">${component.label}</div>
          <div class="submission-value">${displayValue}</div>
        </div>
      `;
    });
  });
  
  html += `
      <p style="margin-top: 2rem; font-size: 0.875rem; color: #6b7280;">
        Submitted at: ${new Date().toLocaleString()}
      </p>
    </div>
  `;
  
  return html;
}

/**
 * Export form as downloadable HTML file
 */
export function downloadFormAsHTML(formData: FormData, filename?: string) {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${formData.form.title}</title>
</head>
<body>
${formToHTML(formData)}
</body>
</html>
  `;
  
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `${formData.form.title.replace(/\s+/g, '-').toLowerCase()}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default {
  formToHTML,
  formToStaticHTML,
  submittedDataToHTML,
  downloadFormAsHTML
};


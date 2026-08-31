/**
 * Styling and theming module for form components
 * Provides CSS classes and inline styles for consistent rendering
 */

export interface ComponentStyles {
  container?: string;
  label?: string;
  input?: string;
  error?: string;
  helper?: string;
  wrapper?: string;
}

export interface ThemeConfig {
  prefix?: string;
  variant?: 'default' | 'modern' | 'minimal' | 'material';
  customClasses?: Partial<Record<string, ComponentStyles>>;
}

/**
 * Default CSS class names for form components
 */
export const defaultClasses: Record<string, ComponentStyles> = {
  'text-input': {
    container: 'form-group',
    label: 'form-label',
    input: 'form-input form-input-text',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  email: {
    container: 'form-group',
    label: 'form-label',
    input: 'form-input form-input-email',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  password: {
    container: 'form-group',
    label: 'form-label',
    input: 'form-input form-input-password',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  number: {
    container: 'form-group',
    label: 'form-label',
    input: 'form-input form-input-number',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  phone: {
    container: 'form-group',
    label: 'form-label',
    input: 'form-input form-input-phone',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  url: {
    container: 'form-group',
    label: 'form-label',
    input: 'form-input form-input-url',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  textarea: {
    container: 'form-group',
    label: 'form-label',
    input: 'form-textarea',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  select: {
    container: 'form-group',
    label: 'form-label',
    input: 'form-select',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  checkbox: {
    container: 'form-group form-group-checkbox',
    label: 'form-label form-label-checkbox',
    input: 'form-checkbox',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  radio: {
    container: 'form-group form-group-radio',
    label: 'form-label form-label-radio',
    input: 'form-radio',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  date: {
    container: 'form-group',
    label: 'form-label',
    input: 'form-input form-input-date',
    error: 'form-error',
    helper: 'form-helper-text',
    wrapper: 'form-field-wrapper',
  },
  button: {
    container: 'form-button-container',
    input: 'form-button',
    wrapper: 'form-button-wrapper',
  },
  group: {
    container: 'form-group-container',
    label: 'form-group-title',
    wrapper: 'form-group-wrapper',
  },
};

/**
 * CSS Properties type
 */
export type CSSProperties = Record<string, string | number>;

/**
 * Generate inline styles for components based on theme variant
 */
export function getInlineStyles(
  component: { htmlElement: string; type?: string; value?: string },
  variant: ThemeConfig['variant'] = 'default',
): Record<string, CSSProperties> {
  const styles: Record<string, CSSProperties> = {};
  
  // Get component key for styling
  const componentKey = component.htmlElement 
    ? getComponentKey(component.htmlElement, component.type)
    : component.value || 'text-input';

  switch (variant) {
    case 'modern':
      styles.container = {
        marginBottom: '1.5rem',
      };
      styles.label = {
        display: 'block',
        marginBottom: '0.5rem',
        fontWeight: '500',
        fontSize: '0.875rem',
        color: '#374151',
      };
      styles.input = {
        width: '100%',
        padding: '0.75rem 1rem',
        fontSize: '1rem',
        lineHeight: '1.5',
        border: '1px solid #d1d5db',
        borderRadius: '0.5rem',
        transition: 'all 0.2s',
        outline: 'none',
      };
      styles.error = {
        marginTop: '0.25rem',
        fontSize: '0.875rem',
        color: '#ef4444',
      };
      break;

    case 'minimal':
      styles.container = {
        marginBottom: '1.25rem',
      };
      styles.label = {
        display: 'block',
        marginBottom: '0.375rem',
        fontSize: '0.875rem',
        color: '#4b5563',
      };
      styles.input = {
        width: '100%',
        padding: '0.5rem 0.75rem',
        fontSize: '0.9375rem',
        border: 'none',
        borderBottom: '2px solid #e5e7eb',
        transition: 'border-color 0.2s',
        outline: 'none',
      };
      styles.error = {
        marginTop: '0.25rem',
        fontSize: '0.8125rem',
        color: '#dc2626',
      };
      break;

    case 'material':
      styles.container = {
        marginBottom: '1.5rem',
        position: 'relative',
      };
      styles.label = {
        position: 'absolute',
        top: '0.75rem',
        left: '1rem',
        fontSize: '1rem',
        color: '#6b7280',
        transition: 'all 0.2s',
        pointerEvents: 'none',
      };
      styles.input = {
        width: '100%',
        padding: '1.5rem 1rem 0.5rem',
        fontSize: '1rem',
        border: '1px solid #d1d5db',
        borderRadius: '0.25rem',
        outline: 'none',
        transition: 'border-color 0.2s',
      };
      styles.error = {
        marginTop: '0.25rem',
        fontSize: '0.75rem',
        color: '#ef4444',
      };
      break;

    default:
      styles.container = {
        marginBottom: '1rem',
      };
      styles.label = {
        display: 'block',
        marginBottom: '0.25rem',
        fontWeight: 'bold',
      };
      styles.input = {
        width: '100%',
        padding: '0.5rem',
        border: '1px solid #ccc',
        borderRadius: '4px',
      };
      styles.error = {
        color: 'red',
        fontSize: '0.875rem',
        marginTop: '0.25rem',
      };
  }

  return styles;
}

/**
 * Get component key for styling based on htmlElement and type
 */
function getComponentKey(htmlElement: string, type?: string): string {
  if (htmlElement === 'input' && type) {
    // Map input types to style keys
    const typeMap: Record<string, string> = {
      text: 'text-input',
      email: 'email',
      password: 'password',
      number: 'number',
      tel: 'phone',
      url: 'url',
      date: 'date',
      checkbox: 'checkbox',
      radio: 'radio',
    };
    return typeMap[type] || 'text-input';
  }
  
  // Map htmlElement to style keys
  const elementMap: Record<string, string> = {
    textarea: 'textarea',
    select: 'select',
    button: 'button',
    div: 'group',
    fieldset: 'group',
  };
  
  return elementMap[htmlElement] || 'text-input';
}

/**
 * Get CSS classes for a component
 */
export function getComponentClasses(
  component: { htmlElement: string; type?: string; value?: string },
  theme: ThemeConfig = {},
): ComponentStyles {
  const { prefix = '', customClasses = {} } = theme;
  
  // Determine component key from htmlElement/type or fallback to value
  const componentKey = component.htmlElement 
    ? getComponentKey(component.htmlElement, component.type)
    : component.value || 'text-input';
  
  const baseClasses = defaultClasses[componentKey] || defaultClasses['text-input'];
  const custom = customClasses[componentKey] || {};

  // Merge and prefix classes
  const classes: ComponentStyles = {};
  Object.keys(baseClasses).forEach((key) => {
    const baseClass = baseClasses[key as keyof ComponentStyles] || '';
    const customClass = custom[key as keyof ComponentStyles] || '';
    const prefixedBase = prefix
      ? baseClass
          .split(' ')
          .map((c) => `${prefix}${c}`)
          .join(' ')
      : baseClass;
    classes[key as keyof ComponentStyles] = customClass
      ? `${prefixedBase} ${customClass}`.trim()
      : prefixedBase;
  });

  return classes;
}

/**
 * Export default CSS as a string
 */
export function getDefaultCSS(): string {
  return `
/* Form Builder SDK - Default Styles */

.form-field-wrapper {
  position: relative;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group-checkbox,
.form-group-radio {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.form-label {
  display: block;
  margin-bottom: 0.25rem;
  font-weight: 500;
  font-size: 0.875rem;
  color: #374151;
}

.form-label-checkbox,
.form-label-radio {
  margin-bottom: 0;
  font-weight: normal;
  cursor: pointer;
}

.form-input,
.form-textarea,
.form-select {
  width: 100%;
  padding: 0.5rem 0.75rem;
  font-size: 1rem;
  line-height: 1.5;
  color: #1f2937;
  background-color: #fff;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-input:focus,
.form-textarea:focus,
.form-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input:disabled,
.form-textarea:disabled,
.form-select:disabled {
  background-color: #f3f4f6;
  cursor: not-allowed;
}

.form-textarea {
  min-height: 100px;
  resize: vertical;
}

.form-checkbox,
.form-radio {
  width: 1rem;
  height: 1rem;
  cursor: pointer;
}

.form-error {
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #ef4444;
}

.form-helper-text {
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.form-button {
  padding: 0.625rem 1.25rem;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.5;
  color: #fff;
  background-color: #3b82f6;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out;
}

.form-button:hover {
  background-color: #2563eb;
}

.form-button:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.form-button-container {
  margin-top: 1.5rem;
}

.form-group-container {
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background-color: #f9fafb;
}

.form-group-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #1f2937;
}

/* Required field indicator */
.form-label .required {
  color: #ef4444;
  margin-left: 0.25rem;
}

/* Validation states */
.form-input.is-valid {
  border-color: #10b981;
}

.form-input.is-invalid {
  border-color: #ef4444;
}

.form-input.is-valid:focus {
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.form-input.is-invalid:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}
`;
}


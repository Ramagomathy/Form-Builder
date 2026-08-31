export interface FormComponent {
  id: string;
  label: string;
  value: string;
  htmlElement?: string; // HTML element type (input, textarea, select, button, h2, p, div)
  type?: string; // For input elements: text, email, number, password, checkbox, radio, date, file, url, tel, etc.
  placeholder?: string;
  required?: boolean;
  validationRegex?: string;
  helpText?: string;
  errorText?: string;
  buttonType?: 'primary' | 'secondary';
  submitToAnalytics?: boolean; // For buttons: if true, sends data to analytics on click
  options?: string[]; // For dropdown, radio button, checkbox: array of option values
  redirectUrl?: string; // URL to redirect to when button is clicked
  countryCodes?: string[]; // Array of country codes (e.g., ['US', 'IN', 'GB'])
  allowAllCountries?: boolean; // If true, show all country codes
  // Group-specific properties
  children?: FormComponent[]; // Nested components for group
  condition?: {
    fieldId: string; // ID of the field to check
    operator: 'equals' | 'notEquals' | 'contains' | 'isEmpty' | 'isNotEmpty' | 'greaterThan' | 'lessThan' | 'greaterThanOrEqual' | 'lessThanOrEqual';
    value?: string | boolean; // Value to compare against
  };
}

export interface ComponentItem {
  label: string;
  value: string;
  description: string;
  icon?: string;
  htmlElement: string;
  type?: string; // For input elements: text, email, number, password, checkbox, radio, date, file, url, tel, etc.
}


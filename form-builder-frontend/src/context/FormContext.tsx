import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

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

interface FormContextType {
  formComponents: FormComponent[];
  setFormComponents: (components: FormComponent[]) => void;
  formTitle: string;
  setFormTitle: (title: string) => void;
  formDescription: string;
  setFormDescription: (description: string) => void;
}

const FormContext = createContext<FormContextType | undefined>(undefined);

const STORAGE_KEY = 'form-builder-data';

export const FormProvider = ({ children }: { children: ReactNode }) => {
  const [formComponents, setFormComponentsState] = useState<FormComponent[]>([]);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');

  // Load from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setFormComponentsState(parsed.components || []);
        setFormTitle(parsed.title || '');
        setFormDescription(parsed.description || '');
      } catch (error) {
        console.error('Error loading form data:', error);
      }
    }
  }, []);

  // Save to localStorage whenever data changes
  const setFormComponents = (components: FormComponent[]) => {
    setFormComponentsState(components);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        components,
        title: formTitle,
        description: formDescription,
      })
    );
  };

  const setFormTitleWithSave = (title: string) => {
    setFormTitle(title);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        components: formComponents,
        title,
        description: formDescription,
      })
    );
  };

  const setFormDescriptionWithSave = (description: string) => {
    setFormDescription(description);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        components: formComponents,
        title: formTitle,
        description,
      })
    );
  };

  return (
    <FormContext.Provider
      value={{
        formComponents,
        setFormComponents,
        formTitle,
        setFormTitle: setFormTitleWithSave,
        formDescription,
        setFormDescription: setFormDescriptionWithSave,
      }}
    >
      {children}
    </FormContext.Provider>
  );
};

export const useFormContext = () => {
  const context = useContext(FormContext);
  if (context === undefined) {
    throw new Error('useFormContext must be used within a FormProvider');
  }
  return context;
};


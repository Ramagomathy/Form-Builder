import { useState, type FormEvent } from 'react';
import type { FormComponent } from '../context/FormContext';
import { countryCodes } from '../utils/countryCodes';
import { validationPatterns } from '../utils/validationRegex';
import './FormRenderer.css';

interface FormRendererProps {
  components: FormComponent[];
  onSubmit?: (data: Record<string, unknown>) => void;
}

export const FormRenderer = ({ components, onSubmit }: FormRendererProps) => {
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const handleChange = (id: string, value: unknown) => {
    setFormData({ ...formData, [id]: value });
    
    // Clear error when user starts typing
    if (errors[id]) {
      setErrors({ ...errors, [id]: '' });
    }
  };

  const handleBlur = (id: string) => {
    setTouched({ ...touched, [id]: true });
    validateField(id, formData[id]);
  };

  // Evaluate condition for group visibility
  const evaluateCondition = (condition?: FormComponent['condition']): boolean => {
    if (!condition || !condition.fieldId) return true; // No condition means always visible

    const fieldValue = formData[condition.fieldId];
    const conditionValue = condition.value;

    switch (condition.operator) {
      case 'equals':
        return fieldValue === conditionValue;
      case 'notEquals':
        return fieldValue !== conditionValue;
      case 'contains':
        return String(fieldValue || '').toLowerCase().includes(String(conditionValue || '').toLowerCase());
      case 'greaterThan': {
        const numFieldValue = Number(fieldValue);
        const numConditionValue = Number(conditionValue);
        return !isNaN(numFieldValue) && !isNaN(numConditionValue) && numFieldValue > numConditionValue;
      }
      case 'lessThan': {
        const numFieldValue = Number(fieldValue);
        const numConditionValue = Number(conditionValue);
        return !isNaN(numFieldValue) && !isNaN(numConditionValue) && numFieldValue < numConditionValue;
      }
      case 'greaterThanOrEqual': {
        const numFieldValue = Number(fieldValue);
        const numConditionValue = Number(conditionValue);
        return !isNaN(numFieldValue) && !isNaN(numConditionValue) && numFieldValue >= numConditionValue;
      }
      case 'lessThanOrEqual': {
        const numFieldValue = Number(fieldValue);
        const numConditionValue = Number(conditionValue);
        return !isNaN(numFieldValue) && !isNaN(numConditionValue) && numFieldValue <= numConditionValue;
      }
      case 'isEmpty':
        return !fieldValue || fieldValue === '';
      case 'isNotEmpty':
        return !!fieldValue && fieldValue !== '';
      default:
        return true;
    }
  };

  const validateField = (id: string, value: unknown) => {
    const component = components.find(c => c.id === id);
    if (!component) return true;

    const newErrors = { ...errors };

    // Check required
    if (component.required && !value) {
      newErrors[id] = component.errorText || `${component.label} is required`;
      setErrors(newErrors);
      return false;
    }

    // Check built-in validation patterns for special field types
    const fieldPattern = validationPatterns[component.value as keyof typeof validationPatterns];
    if (fieldPattern && value) {
      try {
        const regex = new RegExp(fieldPattern.pattern);
        if (!regex.test(String(value))) {
          newErrors[id] = component.errorText || fieldPattern.message;
          setErrors(newErrors);
          return false;
        }
      } catch (error) {
        console.error('Invalid regex:', error);
      }
    }

    // Check custom regex validation
    if (component.validationRegex && value) {
      try {
        const regex = new RegExp(component.validationRegex);
        if (!regex.test(String(value))) {
          newErrors[id] = component.errorText || `${component.label} is invalid`;
          setErrors(newErrors);
          return false;
        }
      } catch (error) {
        console.error('Invalid regex:', error);
      }
    }

    // Clear error if valid
    delete newErrors[id];
    setErrors(newErrors);
    return true;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    // Validate all fields including those in groups
    const newErrors: Record<string, string> = {};
    let isValid = true;

    const validateComponent = (component: FormComponent) => {
      const value = formData[component.id];
      
      if (component.required && !value) {
        newErrors[component.id] = component.errorText || `${component.label} is required`;
        isValid = false;
      }

      // Check built-in validation patterns
      const fieldPattern = validationPatterns[component.value as keyof typeof validationPatterns];
      if (fieldPattern && value) {
        try {
          const regex = new RegExp(fieldPattern.pattern);
          if (!regex.test(String(value))) {
            newErrors[component.id] = component.errorText || fieldPattern.message;
            isValid = false;
          }
        } catch (error) {
          console.error('Invalid regex:', error);
        }
      }

      // Check custom regex validation
      if (component.validationRegex && value) {
        try {
          const regex = new RegExp(component.validationRegex);
          if (!regex.test(String(value))) {
            newErrors[component.id] = component.errorText || `${component.label} is invalid`;
            isValid = false;
          }
        } catch (error) {
          console.error('Invalid regex:', error);
        }
      }
    };

    components.forEach(component => {
      if (component.value === 'group') {
        // Only validate group children if the group is visible
        if (evaluateCondition(component.condition) && component.children) {
          component.children.forEach(validateComponent);
        }
      } else {
        validateComponent(component);
      }
    });

    setErrors(newErrors);

    if (isValid && onSubmit) {
      onSubmit(formData);
    }
  };

  const renderField = (component: FormComponent) => {
    const showError = touched[component.id] && errors[component.id];

    switch (component.value) {
      case 'title':
        return (
          <h1 className="form-renderer-component-title">
            {component.label}
          </h1>
        );
      
      case 'description':
        return (
          <p className="form-renderer-component-description">
            {component.label}
          </p>
        );
      
      case 'button':
        return null; // Buttons are rendered separately at the end
      
      case 'group':
        // Groups are handled separately with conditional rendering
        return null;
      
      case 'text-input':
        return (
          <input
            type="text"
            id={component.id}
            name={component.id}
            placeholder={component.placeholder}
            required={component.required}
            value={(formData[component.id] as string) || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            onBlur={() => handleBlur(component.id)}
            className={`form-field-input ${showError ? 'error' : ''}`}
          />
        );

      case 'text-area':
        return (
          <textarea
            id={component.id}
            name={component.id}
            placeholder={component.placeholder}
            required={component.required}
            value={(formData[component.id] as string) || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            onBlur={() => handleBlur(component.id)}
            rows={4}
            className={`form-field-textarea ${showError ? 'error' : ''}`}
          />
        );

      case 'checkbox':
        return (
          <label className="form-field-checkbox-label">
            <input
              type="checkbox"
              id={component.id}
              name={component.id}
              required={component.required}
              checked={(formData[component.id] as boolean) || false}
              onChange={(e) => handleChange(component.id, e.target.checked)}
              onBlur={() => handleBlur(component.id)}
              className="form-field-checkbox"
            />
            <span>I agree</span>
          </label>
        );

      case 'radio-button':
        return (
          <div className="form-field-radio-group">
            <label className="form-field-radio-label">
              <input
                type="radio"
                name={component.id}
                value="option1"
                required={component.required}
                checked={formData[component.id] === 'option1'}
                onChange={(e) => handleChange(component.id, e.target.value)}
                onBlur={() => handleBlur(component.id)}
              />
              <span>Option 1</span>
            </label>
            <label className="form-field-radio-label">
              <input
                type="radio"
                name={component.id}
                value="option2"
                required={component.required}
                checked={formData[component.id] === 'option2'}
                onChange={(e) => handleChange(component.id, e.target.value)}
                onBlur={() => handleBlur(component.id)}
              />
              <span>Option 2</span>
            </label>
          </div>
        );

      case 'dropdown':
        return (
          <select
            id={component.id}
            name={component.id}
            required={component.required}
            value={(formData[component.id] as string) || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            onBlur={() => handleBlur(component.id)}
            className={`form-field-select ${showError ? 'error' : ''}`}
          >
            <option value="">Select an option</option>
            <option value="option1">Option 1</option>
            <option value="option2">Option 2</option>
            <option value="option3">Option 3</option>
          </select>
        );

      case 'date-picker':
        return (
          <input
            type="date"
            id={component.id}
            name={component.id}
            required={component.required}
            value={(formData[component.id] as string) || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            onBlur={() => handleBlur(component.id)}
            className={`form-field-input ${showError ? 'error' : ''}`}
          />
        );

      case 'email':
        return (
          <input
            type="email"
            id={component.id}
            name={component.id}
            placeholder={component.placeholder || 'email@example.com'}
            required={component.required}
            value={(formData[component.id] as string) || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            onBlur={() => handleBlur(component.id)}
            className={`form-field-input ${showError ? 'error' : ''}`}
          />
        );

      case 'url':
        return (
          <input
            type="url"
            id={component.id}
            name={component.id}
            placeholder={component.placeholder || 'https://example.com'}
            required={component.required}
            value={(formData[component.id] as string) || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            onBlur={() => handleBlur(component.id)}
            className={`form-field-input ${showError ? 'error' : ''}`}
          />
        );

      case 'phone':
        { const availableCountries = component.allowAllCountries
          ? countryCodes
          : component.countryCodes && component.countryCodes.length > 0
          ? countryCodes.filter(c => component.countryCodes?.includes(c.code))
          : [countryCodes[0]]; // Default to US

        return (
          <div className="form-field-phone-wrapper">
            <select
              id={`${component.id}-country`}
              name={`${component.id}-country`}
              value={(formData[`${component.id}-country`] as string) || availableCountries[0].dialCode}
              onChange={(e) => handleChange(`${component.id}-country`, e.target.value)}
              className="form-field-phone-country"
            >
              {availableCountries.map(country => (
                <option key={country.code} value={country.dialCode}>
                  {country.dialCode} {country.name}
                </option>
              ))}
            </select>
            <input
              type="tel"
              id={component.id}
              name={component.id}
              placeholder={component.placeholder || 'Phone number'}
              required={component.required}
              value={(formData[component.id] as string) || ''}
              onChange={(e) => handleChange(component.id, e.target.value)}
              onBlur={() => handleBlur(component.id)}
              className={`form-field-phone-input ${showError ? 'error' : ''}`}
            />
          </div>
        ); }

      case 'number':
        return (
          <input
            type="number"
            id={component.id}
            name={component.id}
            placeholder={component.placeholder || 'Enter number'}
            required={component.required}
            value={(formData[component.id] as string) || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            onBlur={() => handleBlur(component.id)}
            className={`form-field-input ${showError ? 'error' : ''}`}
          />
        );

      case 'password':
        return (
          <input
            type="password"
            id={component.id}
            name={component.id}
            placeholder={component.placeholder || 'Enter password'}
            required={component.required}
            value={(formData[component.id] as string) || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            onBlur={() => handleBlur(component.id)}
            className={`form-field-input ${showError ? 'error' : ''}`}
          />
        );

      default:
        return null;
    }
  };

  if (components.length === 0) {
    return (
      <div className="form-renderer-empty">
        <svg className="form-renderer-empty-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
        <h3>No Form Components</h3>
        <p>Go to the Builder page to create your form</p>
      </div>
    );
  }

  // Separate button components and group components for special rendering
  const buttonComponents = components.filter(c => c.value === 'button');
  const groupComponents = components.filter(c => c.value === 'group');

  return (
    <div className="form-renderer-container">
      <form onSubmit={handleSubmit} className="form-renderer">
        <div className="form-renderer-fields">
          {components.map((component) => {
            // Handle standalone components
            if (component.value === 'title' || component.value === 'description') {
              return (
                <div key={component.id} className="form-field-standalone">
                  {renderField(component)}
                </div>
              );
            }
            
            // Skip buttons and groups here, they're handled separately
            if (component.value === 'button' || component.value === 'group') {
              return null;
            }
            
            const showError = touched[component.id] && errors[component.id];
            
            return (
              <div key={component.id} className="form-field">
                <label htmlFor={component.id} className="form-field-label">
                  {component.label}
                  {component.required && <span className="form-field-required"> *</span>}
                </label>
                
                {renderField(component)}
                
                {component.helpText && !showError && (
                  <p className="form-field-help">{component.helpText}</p>
                )}
                
                {showError && (
                  <p className="form-field-error">{errors[component.id]}</p>
                )}
              </div>
            );
          })}

          {/* Render conditional groups */}
          {groupComponents.map((group) => {
            const isVisible = evaluateCondition(group.condition);
            
            if (!isVisible) {
              return null;
            }

            return (
              <div key={group.id} className="form-group-container" style={{ 
                border: '1px solid #e0e0e0', 
                borderRadius: '8px', 
                padding: '1.5rem', 
                marginTop: '1.5rem',
                backgroundColor: '#f9f9f9'
              }}>
                {group.label && (
                  <h3 style={{ 
                    margin: '0 0 0.5rem 0', 
                    fontSize: '1.125rem', 
                    fontWeight: '600',
                    color: '#333'
                  }}>
                    {group.label}
                  </h3>
                )}
                {group.helpText && (
                  <p style={{ 
                    margin: '0 0 1rem 0', 
                    fontSize: '0.875rem', 
                    color: '#666' 
                  }}>
                    {group.helpText}
                  </p>
                )}
                
                {/* Render group children */}
                {group.children && group.children.map((childComponent) => {
                  // Handle standalone components in groups
                  if (childComponent.value === 'title' || childComponent.value === 'description') {
                    return (
                      <div key={childComponent.id} className="form-field-standalone">
                        {renderField(childComponent)}
                      </div>
                    );
                  }
                  
                  // Skip buttons in groups
                  if (childComponent.value === 'button') {
                    return null;
                  }
                  
                  const showError = touched[childComponent.id] && errors[childComponent.id];
                  
                  return (
                    <div key={childComponent.id} className="form-field">
                      <label htmlFor={childComponent.id} className="form-field-label">
                        {childComponent.label}
                        {childComponent.required && <span className="form-field-required"> *</span>}
                      </label>
                      
                      {renderField(childComponent)}
                      
                      {childComponent.helpText && !showError && (
                        <p className="form-field-help">{childComponent.helpText}</p>
                      )}
                      
                      {showError && (
                        <p className="form-field-error">{errors[childComponent.id]}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {buttonComponents.length > 0 && (
          <div className="form-renderer-actions">
            <div className="form-renderer-buttons">
              {buttonComponents.map((button) => (
                <button
                  key={button.id}
                  type="button"
                  className={`form-renderer-custom-button ${button.buttonType === 'secondary' ? 'form-renderer-button-secondary' : 'form-renderer-button-primary'}`}
                  onClick={() => {
                    console.log(`Button clicked: ${button.label}`);
                    if (button.redirectUrl) {
                      window.location.href = button.redirectUrl;
                    }
                  }}
                >
                  {button.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </form>
    </div>
  );
};


import type { FormComponent } from "./types";
import { countryCodes } from "../../utils/countryCodes";
import "./PreviewItem.css";

interface PreviewItemProps {
  component: FormComponent;
}

export const PreviewItem = ({ component }: PreviewItemProps) => {
  // Get available country codes for phone field
  const getAvailableCountries = () => {
    if (component.allowAllCountries) {
      return countryCodes;
    }
    if (component.countryCodes && component.countryCodes.length > 0) {
      return countryCodes.filter(c => component.countryCodes?.includes(c.code));
    }
    // Default to US if no countries specified
    return [countryCodes[0]];
  };

  const renderPreview = () => {
    switch (component.value) {
      case "title":
        return (
          <h2 className="preview-title-text">
            {component.label}
          </h2>
        );
      case "description":
        return (
          <p className="preview-description-text">
            {component.label}
          </p>
        );
      case "text-input":
        return (
          <input
            type="text"
            placeholder={component.placeholder || "Text input preview"}
            className="preview-input"
            required={component.required}
          />
        );
      case "text-area":
        return (
          <textarea
            placeholder={component.placeholder || "Text area preview"}
            className="preview-textarea"
            rows={4}
            required={component.required}
          />
        );
      case "email":
        return (
          <input
            type="email"
            placeholder={component.placeholder || "email@example.com"}
            className="preview-input"
            required={component.required}
          />
        );
      case "url":
        return (
          <input
            type="url"
            placeholder={component.placeholder || "https://example.com"}
            className="preview-input"
            required={component.required}
          />
        );
      case "phone":
        const availableCountries = getAvailableCountries();
        return (
          <div className="preview-phone-wrapper">
            <select className="preview-phone-country">
              {availableCountries.map(country => (
                <option key={country.code} value={country.dialCode}>
                  {country.dialCode} {country.name}
                </option>
              ))}
            </select>
            <input
              type="tel"
              placeholder={component.placeholder || "Phone number"}
              className="preview-phone-input"
              required={component.required}
            />
          </div>
        );
      case "number":
        return (
          <input
            type="number"
            placeholder={component.placeholder || "Enter number"}
            className="preview-input"
            required={component.required}
          />
        );
      case "password":
        return (
          <input
            type="password"
            placeholder={component.placeholder || "Enter password"}
            className="preview-input"
            required={component.required}
          />
        );
      case "checkbox":
        return (
          <label className="preview-checkbox-label">
            <input type="checkbox" required={component.required} /> Checkbox option
          </label>
        );
      case "radio-button":
        return (
          <div className="preview-radio-group">
            <label className="preview-radio-label">
              <input type="radio" name={component.id} required={component.required} /> Option 1
            </label>
            <label className="preview-radio-label">
              <input type="radio" name={component.id} required={component.required} /> Option 2
            </label>
          </div>
        );
      case "dropdown":
        return (
          <select className="preview-select" required={component.required}>
            <option>Select an option</option>
            <option>Option 1</option>
            <option>Option 2</option>
          </select>
        );
      case "date-picker":
        return <input type="date" className="preview-input" required={component.required} />;
      case "button":
        return (
          <button 
            type="button" 
            className={`preview-button ${component.buttonType === 'secondary' ? 'preview-button-secondary' : 'preview-button-primary'}`}
          >
            {component.label}
          </button>
        );
      default:
        return <p className="preview-no-available">No preview available</p>;
    }
  };

  // For title, description, and button - no label wrapper needed
  const isStandaloneComponent = ['title', 'description', 'button'].includes(component.value);
  
  if (isStandaloneComponent) {
    return (
      <div className="preview-item preview-item-standalone">
        {renderPreview()}
      </div>
    );
  }

  return (
    <div className="preview-item">
      <label className="preview-item-label">
        {component.label}
        {component.required && <span className="preview-item-required"> *</span>}
      </label>
      {renderPreview()}
      {component.helpText && (
        <p className="preview-item-help">{component.helpText}</p>
      )}
      {component.errorText && (component.required || component.validationRegex) && (
        <p className="preview-item-error">{component.errorText}</p>
      )}
    </div>
  );
};


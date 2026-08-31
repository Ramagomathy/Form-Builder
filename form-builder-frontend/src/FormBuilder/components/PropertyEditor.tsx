import { useState } from "react";
import type { FormComponent } from "./types";
import { countryCodes } from "../../utils/countryCodes";
import { validationPatterns } from "../../utils/validationRegex";
import { useAppSelector } from "../../store/hooks";
import "./PropertyEditor.css";

interface PropertyEditorProps {
  component: FormComponent;
  onUpdate: (id: string, updates: Partial<FormComponent>) => void;
  allComponents?: FormComponent[]; // All components in the form (for condition selection)
  onMoveToGroup?: (componentId: string, groupId: string) => void; // Callback to move component to group
  onRemoveFromGroup?: (componentId: string, groupId: string) => void; // Callback to remove component from group
}

export const PropertyEditor = ({ component, onUpdate, allComponents = [], onMoveToGroup, onRemoveFromGroup }: PropertyEditorProps) => {
  // Get analytics state from Redux
  const showAnalytics = useAppSelector((state) => state.analytics.showAnalytics);
  
  // Use component props directly instead of local state to avoid sync issues
  const selectedCountries = component.countryCodes || [];
  const showAllCountries = component.allowAllCountries || false;

  const handleChange = (field: keyof FormComponent, value: string | boolean | string[]) => {
    onUpdate(component.id, { [field]: value });
  };

  const handleCountryToggle = (countryCode: string) => {
    const updated = selectedCountries.includes(countryCode)
      ? selectedCountries.filter(c => c !== countryCode)
      : [...selectedCountries, countryCode];
    handleChange('countryCodes', updated);
  };

  const handleAllCountriesToggle = (checked: boolean) => {
    // Update both fields at once to avoid race conditions
    const updates: Partial<FormComponent> = {
      allowAllCountries: checked,
      countryCodes: checked ? [] : selectedCountries,
    };
    onUpdate(component.id, updates);
  };

  const isStandaloneComponent = ['title', 'description', 'button'].includes(component.value);
  const showPlaceholder = ["text-input", "text-area", "email", "url", "phone", "number", "password"].includes(component.value);
  const showValidationRegex = ["text-input", "text-area"].includes(component.value);
  const isPhoneComponent = component.value === "phone";
  const isGroupComponent = component.value === "group";
  const showOptions = ["dropdown"].includes(component.value);
  
  // Auto-set validation regex for specific field types
  const autoValidationFields = ["email", "url", "phone", "number", "password"];
  const hasAutoValidation = autoValidationFields.includes(component.value);
  
  // Get previous components for condition selection (only components before this one)
  const componentIndex = allComponents.findIndex(c => c.id === component.id);
  const previousComponents = componentIndex > 0 
    ? allComponents.slice(0, componentIndex).filter(c => 
        // Only include input fields that can be checked in conditions
        !['title', 'description', 'button', 'group'].includes(c.value)
      )
    : [];

  const handleConditionChange = (field: 'fieldId' | 'operator' | 'value', value: string | boolean) => {
    const currentCondition = component.condition || { fieldId: '', operator: 'equals' as const };
    const updatedCondition = { ...currentCondition, [field]: value };
    onUpdate(component.id, { condition: updatedCondition });
  };

  // Get components that can be added to the group (not in any group yet, not groups themselves)
  const availableForGroup = isGroupComponent 
    ? allComponents.filter(c => 
        c.id !== component.id && 
        c.value !== 'group' && 
        !allComponents.some(group => 
          group.value === 'group' && 
          group.children?.some(child => child.id === c.id)
        )
      )
    : [];

  const [selectedComponentToAdd, setSelectedComponentToAdd] = useState<string>('');
  const [newOption, setNewOption] = useState<string>('');

  const handleAddToGroup = () => {
    if (selectedComponentToAdd && onMoveToGroup) {
      onMoveToGroup(selectedComponentToAdd, component.id);
      setSelectedComponentToAdd('');
    }
  };

  // Options management for dropdown/radio
  const handleAddOption = () => {
    if (newOption.trim()) {
      const currentOptions = component.options || [];
      handleChange('options', [...currentOptions, newOption.trim()]);
      setNewOption('');
    }
  };

  const handleRemoveOption = (index: number) => {
    const currentOptions = component.options || [];
    const updated = currentOptions.filter((_, i) => i !== index);
    handleChange('options', updated);
  };

  const handleUpdateOption = (index: number, value: string) => {
    const currentOptions = component.options || [];
    const updated = [...currentOptions];
    updated[index] = value;
    handleChange('options', updated);
  };

  // Group component properties
  if (isGroupComponent) {
    return (
      <div className="property-editor">
        <div className="property-editor-section">
          <h4 className="property-editor-section-title">Group Settings</h4>
          
          {/* Label */}
          <div className="property-field">
            <label className="property-field-label">Group Label</label>
            <input
              type="text"
              className="property-field-input"
              value={component.label}
              onChange={(e) => handleChange("label", e.target.value)}
              placeholder="Enter group label"
            />
          </div>

          {/* Help Text */}
          <div className="property-field">
            <label className="property-field-label">Help Text</label>
            <textarea
              className="property-field-textarea"
              value={component.helpText || ""}
              onChange={(e) => handleChange("helpText", e.target.value)}
              placeholder="Enter helpful description"
            />
          </div>
        </div>

        <div className="property-editor-section">
          <h4 className="property-editor-section-title">Visibility Condition</h4>
          
          {previousComponents.length === 0 ? (
            <div className="property-field">
              <p className="property-field-help">
                Add fields before this group to create conditions. The group will only show when the condition is met.
              </p>
            </div>
          ) : (
            <>
              {/* Field to Check */}
              <div className="property-field">
                <label className="property-field-label">When Field</label>
                <select
                  className="property-field-select"
                  value={component.condition?.fieldId || ''}
                  onChange={(e) => handleConditionChange('fieldId', e.target.value)}
                >
                  <option value="">Select a field...</option>
                  {previousComponents.map((comp) => (
                    <option key={comp.id} value={comp.id}>
                      {comp.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Operator */}
              {component.condition?.fieldId && (
                <div className="property-field">
                  <label className="property-field-label">Operator</label>
                  <select
                    className="property-field-select"
                    value={component.condition?.operator || 'equals'}
                    onChange={(e) => handleConditionChange('operator', e.target.value)}
                  >
                    <option value="equals">Equals</option>
                    <option value="notEquals">Not Equals</option>
                    <option value="contains">Contains</option>
                    <option value="greaterThan">Greater Than</option>
                    <option value="lessThan">Less Than</option>
                    <option value="greaterThanOrEqual">Greater Than or Equal To</option>
                    <option value="lessThanOrEqual">Less Than or Equal To</option>
                    <option value="isEmpty">Is Empty</option>
                    <option value="isNotEmpty">Is Not Empty</option>
                  </select>
                </div>
              )}

              {/* Value to Compare */}
              {component.condition?.fieldId && 
               component.condition?.operator && 
               !['isEmpty', 'isNotEmpty'].includes(component.condition.operator) && (
                <div className="property-field">
                  <label className="property-field-label">Value</label>
                  <input
                    type={['greaterThan', 'lessThan', 'greaterThanOrEqual', 'lessThanOrEqual'].includes(component.condition.operator) ? 'number' : 'text'}
                    className="property-field-input"
                    value={String(component.condition?.value || '')}
                    onChange={(e) => handleConditionChange('value', e.target.value)}
                    placeholder={['greaterThan', 'lessThan', 'greaterThanOrEqual', 'lessThanOrEqual'].includes(component.condition.operator) ? 'Enter number to compare' : 'Enter value to compare'}
                  />
                  <span className="property-field-help">
                    Group will be visible when condition is true
                  </span>
                </div>
              )}

              {component.condition?.fieldId && 
               ['isEmpty', 'isNotEmpty'].includes(component.condition.operator) && (
                <div className="property-field">
                  <span className="property-field-help">
                    Group will be visible when the selected field {component.condition.operator === 'isEmpty' ? 'is empty' : 'has a value'}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="property-editor-section">
          <h4 className="property-editor-section-title">Group Contents</h4>
          
          {availableForGroup.length > 0 && (
            <div className="property-field">
              <label className="property-field-label">Add Component to Group</label>
              <select
                className="property-field-select"
                value={selectedComponentToAdd}
                onChange={(e) => setSelectedComponentToAdd(e.target.value)}
              >
                <option value="">Select a component...</option>
                {availableForGroup.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.label}
                  </option>
                ))}
              </select>
              {selectedComponentToAdd && (
                <button
                  onClick={handleAddToGroup}
                  style={{
                    marginTop: '0.5rem',
                    padding: '0.5rem 1rem',
                    backgroundColor: '#4CAF50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    width: '100%'
                  }}
                >
                  Add to Group
                </button>
              )}
            </div>
          )}

          {component.children && component.children.length > 0 ? (
            <div className="property-field">
              <label className="property-field-label">Fields in Group ({component.children.length})</label>
              <div style={{ fontSize: '0.875rem' }}>
                {component.children.map((child) => (
                  <div key={child.id} style={{ 
                    padding: '0.5rem', 
                    marginBottom: '0.5rem',
                    backgroundColor: '#f5f5f5',
                    borderRadius: '4px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ color: '#666' }}>• {child.label}</span>
                    {onRemoveFromGroup && (
                      <button
                        onClick={() => onRemoveFromGroup(child.id, component.id)}
                        style={{
                          padding: '0.25rem 0.5rem',
                          fontSize: '0.75rem',
                          backgroundColor: '#ff6b6b',
                          color: 'white',
                          border: 'none',
                          borderRadius: '3px',
                          cursor: 'pointer'
                        }}
                        title="Remove from group"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="property-field">
              <p className="property-field-help">
                No fields in this group yet. Add components using the dropdown above.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Simplified properties for standalone components
  if (isStandaloneComponent) {
    return (
      <div className="property-editor">
        <div className="property-editor-section">
          <h4 className="property-editor-section-title">
            {component.value === 'title' && 'Title Settings'}
            {component.value === 'description' && 'Description Settings'}
            {component.value === 'button' && 'Button Settings'}
          </h4>
          
          <div className="property-field">
            <label className="property-field-label">
              {component.value === 'title' && 'Title Text'}
              {component.value === 'description' && 'Description Text'}
              {component.value === 'button' && 'Button Text'}
            </label>
            {component.value === 'description' ? (
              <textarea
                className="property-field-textarea"
                value={component.label}
                onChange={(e) => handleChange("label", e.target.value)}
                rows={4}
                placeholder="Enter description text"
              />
            ) : (
              <input
                type="text"
                className="property-field-input"
                value={component.label}
                onChange={(e) => handleChange("label", e.target.value)}
                placeholder={component.value === 'title' ? 'Enter title' : 'Enter button text'}
              />
            )}
          </div>

          {/* Button Type Selection */}
          {component.value === 'button' && (
            <>
              <div className="property-field">
                <label className="property-field-label">Button Type</label>
                <select
                  className="property-field-select"
                  value={component.buttonType || 'primary'}
                  onChange={(e) => handleChange("buttonType", e.target.value as 'primary' | 'secondary')}
                >
                  <option value="primary">Primary</option>
                  <option value="secondary">Secondary</option>
                </select>
              </div>
              <div className="property-field">
                <label className="property-field-label">Redirect URL</label>
                <input
                  type="url"
                  className="property-field-input"
                  value={component.redirectUrl || ""}
                  onChange={(e) => handleChange("redirectUrl", e.target.value)}
                  placeholder="https://example.com"
                />
                <span className="property-field-help">
                  URL to redirect to when button is clicked (optional)
                </span>
              </div>
              
              {/* Submit to Analytics - Only visible if analytics is enabled */}
              {showAnalytics && (
                <div className="property-field">
                  <div className="property-field-checkbox-wrapper">
                    <input
                      type="checkbox"
                      id={`submit-analytics-${component.id}`}
                      className="property-field-checkbox"
                      checked={component.submitToAnalytics || false}
                      onChange={(e) => handleChange("submitToAnalytics", e.target.checked)}
                    />
                    <label
                      htmlFor={`submit-analytics-${component.id}`}
                      className="property-field-checkbox-label"
                    >
                      Submit to Analytics
                    </label>
                  </div>
                  <span className="property-field-help">
                    When checked, clicking this button will send form data to analytics
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="property-editor">
      <div className="property-editor-section">
        <h4 className="property-editor-section-title">Field Settings</h4>
        
        {/* Label */}
        <div className="property-field">
          <label className="property-field-label">Label</label>
          <input
            type="text"
            className="property-field-input"
            value={component.label}
            onChange={(e) => handleChange("label", e.target.value)}
            placeholder="Enter field label"
          />
        </div>

        {/* Options for Dropdown/Radio */}
        {showOptions && (
          <div className="property-field">
            <label className="property-field-label">Options</label>
            <div className="options-list">
              {(component.options || []).map((option, index) => (
                <div key={index} className="option-item">
                  <input
                    type="text"
                    className="option-input"
                    value={option}
                    onChange={(e) => handleUpdateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                  />
                  <button
                    type="button"
                    className="option-remove-btn"
                    onClick={() => handleRemoveOption(index)}
                    title="Remove option"
                  >
                    ×
                  </button>
                </div>
              ))}
              <div className="option-add-row">
                <input
                  type="text"
                  className="option-input"
                  value={newOption}
                  onChange={(e) => setNewOption(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddOption();
                    }
                  }}
                  placeholder="Add new option"
                />
                <button
                  type="button"
                  className="option-add-btn"
                  onClick={handleAddOption}
                  disabled={!newOption.trim()}
                >
                  + Add
                </button>
              </div>
            </div>
            <span className="property-field-help">
              Add options for {component.value === 'dropdown' ? 'dropdown' : 'radio button'} selection
            </span>
          </div>
        )}

        {/* Placeholder */}
        {showPlaceholder && (
          <div className="property-field">
            <label className="property-field-label">Placeholder</label>
            <input
              type="text"
              className="property-field-input"
              value={component.placeholder || ""}
              onChange={(e) => handleChange("placeholder", e.target.value)}
              placeholder="Enter placeholder text"
            />
          </div>
        )}

        {/* Required */}
        <div className="property-field">
          <div className="property-field-checkbox-wrapper">
            <input
              type="checkbox"
              id={`required-${component.id}`}
              className="property-field-checkbox"
              checked={component.required || false}
              onChange={(e) => handleChange("required", e.target.checked)}
            />
            <label
              htmlFor={`required-${component.id}`}
              className="property-field-checkbox-label"
            >
              Required
            </label>
          </div>
        </div>

        {/* Validation Regex */}
        {showValidationRegex && (
          <div className="property-field">
            <label className="property-field-label">Validation Regex</label>
            <input
              type="text"
              className="property-field-input"
              value={component.validationRegex || ""}
              onChange={(e) => handleChange("validationRegex", e.target.value)}
              placeholder="e.g., ^[A-Za-z0-9]+$"
            />
            <span className="property-field-help">
              Enter a regular expression to validate input
            </span>
          </div>
        )}

        {/* Help Text */}
        <div className="property-field">
          <label className="property-field-label">Help Text</label>
          <textarea
            className="property-field-textarea"
            value={component.helpText || ""}
            onChange={(e) => handleChange("helpText", e.target.value)}
            placeholder="Enter helpful description"
          />
        </div>

        {/* Error Text */}
        {(component.required || component.validationRegex || hasAutoValidation) && (
          <div className="property-field">
            <label className="property-field-label">Error Text</label>
            <input
              type="text"
              className="property-field-input"
              value={component.errorText || ""}
              onChange={(e) => handleChange("errorText", e.target.value)}
              placeholder="Enter error message"
            />
            <span className="property-field-help">
              Shown when validation fails
            </span>
          </div>
        )}

        {/* Auto Validation Info */}
        {hasAutoValidation && (
          <div className="property-field">
            <div className="property-validation-info">
              <span className="validation-info-icon">ℹ️</span>
              <span className="validation-info-text">
                {validationPatterns[component.value as keyof typeof validationPatterns]?.message}
              </span>
            </div>
          </div>
        )}

        {/* Country Code Selection for Phone */}
        {isPhoneComponent && (
          <div className="property-field">
            <label className="property-field-label">Country Codes</label>
            
            <div className="property-field-checkbox-wrapper">
              <input
                type="checkbox"
                id={`all-countries-${component.id}`}

                className="property-field-checkbox"
                checked={showAllCountries}
                onChange={(e) => handleAllCountriesToggle(e.target.checked)}
              />
              <label
                htmlFor={`all-countries-${component.id}`}
                className="property-field-checkbox-label"
              >
                Allow All Countries
              </label>
            </div>

            {!showAllCountries && (
              <div className="country-selector">
                <span className="property-field-help">
                  Select specific countries to show:
                </span>
                <div className="country-list">
                  {countryCodes.map((country) => (
                    <div key={country.code} className="country-item">
                      <input
                        type="checkbox"
                        id={`country-${component.id}-${country.code}`}
                        className="country-checkbox"
                        checked={selectedCountries.includes(country.code)}
                        onChange={() => handleCountryToggle(country.code)}
                      />
                      <label
                        htmlFor={`country-${component.id}-${country.code}`}
                        className="country-label"
                      >
                        {country.dialCode} {country.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

# Example Usage - New Structure

## Complete Example

```typescript
import {
  FormBuilderSDK,
  parseFormToHTML,
  validateComponent,
  getDefaultCSS
} from 'form-builder-sdk';

// Your actual form data structure
const formData = {
  form: {
    id: 'contact-form',
    title: 'Contact Us',
    description: 'Please fill out this form to get in touch',
    type: 'single'
  },
  pages: [
    {
      id: 'page-1',
      title: 'Contact Information',
      components: [
        {
          id: 'name',
          label: 'Full Name',
          htmlElement: 'input',
          type: 'text',
          required: true,
          placeholder: 'Enter your full name',
          helpText: 'Please enter your legal name',
          errorText: 'Name is required'
        },
        {
          id: 'email',
          label: 'Email Address',
          htmlElement: 'input',
          type: 'email',
          required: true,
          placeholder: 'you@example.com',
          validationRegex: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
          helpText: 'We will send confirmation to this email',
          errorText: 'Please enter a valid email address'
        },
        {
          id: 'phone',
          label: 'Phone Number',
          htmlElement: 'input',
          type: 'tel',
          required: false,
          placeholder: '+1 234 567 8900',
          countryCodes: ['+1', '+44', '+91'],
          allowAllCountries: false,
          helpText: 'Include country code'
        },
        {
          id: 'country',
          label: 'Country',
          htmlElement: 'select',
          required: true,
          options: [
            { value: '', label: 'Select a country' },
            { value: 'us', label: 'United States' },
            { value: 'uk', label: 'United Kingdom' },
            { value: 'ca', label: 'Canada' }
          ]
        },
        {
          id: 'state',
          label: 'State',
          htmlElement: 'select',
          required: true,
          condition: {
            fieldId: 'country',
            operator: 'equals',
            value: 'us',
            children: []
          },
          options: [
            { value: '', label: 'Select a state' },
            { value: 'ca', label: 'California' },
            { value: 'ny', label: 'New York' },
            { value: 'tx', label: 'Texas' }
          ]
        },
        {
          id: 'message',
          label: 'Message',
          htmlElement: 'textarea',
          rows: 5,
          required: true,
          placeholder: 'Enter your message here...',
          helpText: 'Maximum 500 characters',
          errorText: 'Message is required'
        },
        {
          id: 'newsletter',
          label: 'Subscribe to our newsletter',
          htmlElement: 'input',
          type: 'checkbox',
          required: false
        },
        {
          id: 'submit',
          label: 'Submit Form',
          htmlElement: 'button',
          buttonType: 'submit'
        }
      ]
    }
  ],
  timestamp: new Date().toISOString(),
  version: '1.0',
  status: 'published',
  advanceAnalytics: true
};

// Example 1: Generate complete HTML
async function generateFormHTML() {
  const sdk = new FormBuilderSDK();
  
  // Process form with styling
  const enhanced = sdk.processForm(formData, {
    theme: { variant: 'modern' }
  });
  
  // Generate HTML with current values
  const html = parseFormToHTML(enhanced, {
    name: 'John Doe',
    email: 'john@example.com',
    country: 'us'
  });
  
  console.log(html);
  
  // Output will include:
  // - Complete form structure
  // - All styling classes
  // - Help text
  // - Error placeholders
  // - Conditional fields (state will be visible since country is 'us')
  // - Accessibility attributes
}

// Example 2: Validate form data
function validateFormData() {
  const values = {
    name: 'John Doe',
    email: 'invalid-email', // Invalid
    country: 'us',
    message: 'Hello!'
  };
  
  const errors: Record<string, string> = {};
  
  formData.pages[0].components.forEach(component => {
    const result = validateComponent(component, values[component.id]);
    if (!result.valid) {
      errors[component.id] = result.error || 'Invalid';
    }
  });
  
  console.log(errors);
  // {
  //   email: 'Please enter a valid email address'
  // }
}

// Example 3: React Component
import React, { useState, useEffect } from 'react';
import { FormBuilderSDK, validateComponent, getDefaultCSS } from 'form-builder-sdk';

function DynamicContactForm() {
  const [form, setForm] = useState(null);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Load default CSS
    const style = document.createElement('style');
    style.textContent = getDefaultCSS();
    document.head.appendChild(style);

    // Initialize form
    const sdk = new FormBuilderSDK();
    const enhanced = sdk.processForm(formData, {
      theme: { variant: 'modern' },
      formValues: values
    });
    setForm(enhanced);
  }, []);

  const handleChange = (componentId: string, value: any) => {
    // Update values
    const newValues = { ...values, [componentId]: value };
    setValues(newValues);
    
    // Find component
    const component = form?.pages[0].components.find(c => c.id === componentId);
    if (!component) return;
    
    // Validate
    const result = validateComponent(component, value);
    if (!result.valid) {
      setErrors({ ...errors, [componentId]: result.error });
    } else {
      const newErrors = { ...errors };
      delete newErrors[componentId];
      setErrors(newErrors);
    }
    
    // Update visibility for conditional fields
    const sdk = new FormBuilderSDK();
    const updated = sdk.processForm(formData, {
      theme: { variant: 'modern' },
      formValues: newValues
    });
    setForm(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    let hasErrors = false;
    const newErrors: Record<string, string> = {};
    
    form?.pages[0].components.forEach(component => {
      if (component.renderMetadata?.shouldRender) {
        const result = validateComponent(component, values[component.id]);
        if (!result.valid) {
          newErrors[component.id] = result.error || 'Invalid';
          hasErrors = true;
        }
      }
    });
    
    if (hasErrors) {
      setErrors(newErrors);
      return;
    }
    
    // Submit form
    const sdk = new FormBuilderSDK();
    const result = await sdk.submitForm(formData.form.id, {
      formTitle: formData.form.title,
      ...values
    });
    
    if (result.success) {
      alert('Form submitted successfully!');
    } else {
      alert('Failed to submit form: ' + result.message);
    }
  };

  const renderComponent = (component: any) => {
    if (!component.renderMetadata?.shouldRender) return null;

    const { htmlTag, inputType, attributes } = component.renderMetadata;

    return (
      <div key={component.id} className={component.cssClasses?.container}>
        {/* Label */}
        {component.label && htmlTag !== 'button' && (
          <label 
            htmlFor={component.id}
            className={component.cssClasses?.label}
          >
            {component.label}
            {component.required && <span className="required">*</span>}
          </label>
        )}

        {/* Help text */}
        {component.helpText && (
          <div 
            id={`${component.id}-help`}
            className={component.cssClasses?.helper}
          >
            {component.helpText}
          </div>
        )}

        {/* Input */}
        {htmlTag === 'input' && inputType !== 'checkbox' && (
          <input
            type={inputType}
            className={component.cssClasses?.input}
            value={values[component.id] || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            onFocus={component.onFocus}
            onBlur={component.onBlur}
            {...attributes}
          />
        )}

        {/* Checkbox */}
        {htmlTag === 'input' && inputType === 'checkbox' && (
          <input
            type="checkbox"
            className={component.cssClasses?.input}
            checked={values[component.id] || false}
            onChange={(e) => handleChange(component.id, e.target.checked)}
            {...attributes}
          />
        )}

        {/* Textarea */}
        {htmlTag === 'textarea' && (
          <textarea
            className={component.cssClasses?.input}
            value={values[component.id] || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            onFocus={component.onFocus}
            onBlur={component.onBlur}
            {...attributes}
          />
        )}

        {/* Select */}
        {htmlTag === 'select' && (
          <select
            className={component.cssClasses?.input}
            value={values[component.id] || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            {...attributes}
          >
            {component.options?.map((opt: any) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        {/* Button */}
        {htmlTag === 'button' && (
          <button
            className="form-button"
            {...attributes}
          >
            {component.label}
          </button>
        )}

        {/* Error */}
        {errors[component.id] && (
          <div 
            id={`${component.id}-error`}
            className={component.cssClasses?.error}
          >
            {errors[component.id]}
          </div>
        )}
      </div>
    );
  };

  if (!form) return <div>Loading...</div>;

  return (
    <div className="form-builder-container">
      <h2 className="form-title">{form.form.title}</h2>
      <p className="form-description">{form.form.description}</p>
      
      <form onSubmit={handleSubmit} className="dynamic-form">
        {form.pages.map((page: any) => (
          <div key={page.id} className="form-page">
            <h3 className="page-title">{page.title}</h3>
            {page.components.map(renderComponent)}
          </div>
        ))}
      </form>
    </div>
  );
}

export default DynamicContactForm;
```

## Key Points

1. **Use `htmlElement` and `type`** instead of generic `value`
2. **Add `validationRegex`** for custom validation
3. **Add `helpText` and `errorText`** for better UX
4. **Use `condition.children`** for nested conditional components
5. **Call `parseFormToHTML()`** for server-side rendering
6. **Call `validateComponent()`** for client-side validation
7. **Update form** with `processForm()` when values change (for conditional fields)

## Output HTML Example

When you call `parseFormToHTML(formData, { name: 'John', email: 'john@example.com' })`:

```html
<div class="form-builder-container">
  <h2 class="form-title">Contact Us</h2>
  <p class="form-description">Please fill out this form to get in touch</p>
  <form class="dynamic-form">
    <div class="form-page" data-page-id="page-1">
      <h3 class="page-title">Contact Information</h3>
      
      <div class="form-group">
        <label for="name" class="form-label">Full Name *</label>
        <div id="name-help" class="form-helper-text">
          Please enter your legal name
        </div>
        <input 
          type="text" 
          id="name" 
          name="name" 
          required 
          placeholder="Enter your full name"
          aria-describedby="name-help"
          aria-errormessage="name-error"
          class="form-input" 
          value="John" 
        />
        <div id="name-error" class="form-error" style="display: none;">
          Name is required
        </div>
      </div>
      
      <!-- ... more fields ... -->
      
    </div>
  </form>
</div>
```

---

For more examples, see [UPDATED_API.md](./UPDATED_API.md).


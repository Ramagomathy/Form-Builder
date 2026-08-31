# Updated API Guide - Form Structure

The SDK has been updated to work with your actual form data structure using `htmlElement` and `type` fields.

## Form Data Structure

```typescript
{
  form: {
    id: string;
    title: string;
    description: string;
    type: 'single' | 'multiple';
  },
  pages: [
    {
      id: string;
      title: string;
      components: [
        {
          id: string;
          label: string;
          htmlElement: string;        // 'input', 'textarea', 'select', 'button', etc.
          type?: string;              // if htmlElement is 'input': 'text', 'email', 'password', etc.
          required?: boolean;
          placeholder?: string;
          validationRegex?: string;
          helpText?: string;
          errorText?: string;
          buttonType?: string;
          countryCodes?: string[];
          allowAllCountries?: boolean;
          condition?: {
            fieldId: string;
            operator: string;
            value: string;
            children?: Component[];   // Nested components shown when condition is met
          },
          children?: Component[];     // For fieldsets/groups
          options?: Array<{ value: string; label: string }>;
        }
      ]
    }
  ]
}
```

## Quick Start

### 1. Get and Process Form

```typescript
import { FormBuilderSDK, parseFormToHTML } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('stack-key', 'form-123', 'production');

// Process with styling and analytics
const enhanced = sdk.processForm(formData, {
  theme: { variant: 'modern' }
});

// Each component now has:
console.log(component.htmlElement);      // 'input'
console.log(component.type);             // 'email'
console.log(component.cssClasses);       // CSS class names
console.log(component.renderMetadata);   // Complete render info
```

### 2. Parse Form to HTML

```typescript
import { parseFormToHTML } from 'form-builder-sdk';

const formValues = {
  name: 'John Doe',
  email: 'john@example.com'
};

const html = parseFormToHTML(formData, formValues);
console.log(html);
```

**Output:**
```html
<div class="form-builder-container">
  <h2 class="form-title">Contact Form</h2>
  <p class="form-description">Please fill out this form</p>
  <form class="dynamic-form">
    <div class="form-page" data-page-id="page-1">
      <h3 class="page-title">Contact Information</h3>
      <div class="form-group">
        <label for="name" class="form-label">Name *</label>
        <input type="text" id="name" name="name" required class="form-input" value="John Doe" />
      </div>
      <div class="form-group">
        <label for="email" class="form-label">Email *</label>
        <input type="email" id="email" name="email" required class="form-input" value="john@example.com" />
      </div>
    </div>
  </form>
</div>
```

## Component Examples

### Input Field (Text)

```typescript
{
  id: 'name',
  label: 'Full Name',
  htmlElement: 'input',
  type: 'text',
  required: true,
  placeholder: 'Enter your name',
  helpText: 'Please enter your full legal name',
  errorText: 'Name is required'
}
```

### Input Field (Email with Validation)

```typescript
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
}
```

### Textarea

```typescript
{
  id: 'message',
  label: 'Message',
  htmlElement: 'textarea',
  rows: 5,
  required: true,
  placeholder: 'Enter your message',
  helpText: 'Maximum 500 characters'
}
```

### Select Dropdown

```typescript
{
  id: 'country',
  label: 'Country',
  htmlElement: 'select',
  required: true,
  options: [
    { value: 'us', label: 'United States' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'ca', label: 'Canada' }
  ]
}
```

### Checkbox

```typescript
{
  id: 'agree',
  label: 'I agree to the terms and conditions',
  htmlElement: 'input',
  type: 'checkbox',
  required: true,
  errorText: 'You must agree to continue'
}
```

### Phone with Country Codes

```typescript
{
  id: 'phone',
  label: 'Phone Number',
  htmlElement: 'input',
  type: 'tel',
  required: true,
  placeholder: '+1 234 567 8900',
  countryCodes: ['+1', '+44', '+91'],
  allowAllCountries: false
}
```

### Conditional Field

```typescript
{
  id: 'country',
  label: 'Country',
  htmlElement: 'select',
  options: [
    { value: 'us', label: 'United States' },
    { value: 'uk', label: 'United Kingdom' }
  ]
},
{
  id: 'state',
  label: 'State',
  htmlElement: 'select',
  condition: {
    fieldId: 'country',
    operator: 'equals',
    value: 'us',
    children: []  // Optional nested components
  },
  options: [
    { value: 'ca', label: 'California' },
    { value: 'ny', label: 'New York' }
  ]
}
```

### Fieldset with Children

```typescript
{
  id: 'address-group',
  label: 'Address Information',
  htmlElement: 'fieldset',
  children: [
    {
      id: 'street',
      label: 'Street Address',
      htmlElement: 'input',
      type: 'text',
      required: true
    },
    {
      id: 'city',
      label: 'City',
      htmlElement: 'input',
      type: 'text',
      required: true
    },
    {
      id: 'zip',
      label: 'ZIP Code',
      htmlElement: 'input',
      type: 'text',
      required: true,
      validationRegex: '^[0-9]{5}$'
    }
  ]
}
```

### Submit Button

```typescript
{
  id: 'submit-btn',
  label: 'Submit Form',
  htmlElement: 'button',
  buttonType: 'submit'
}
```

## Usage in React

```tsx
import { FormBuilderSDK, validateComponent } from 'form-builder-sdk';

function DynamicForm() {
  const [form, setForm] = useState(null);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const sdk = new FormBuilderSDK();
    async function load() {
      const data = await sdk.getForm('stack-key', 'form-123', 'production');
      setForm(sdk.processForm(data, { theme: { variant: 'modern' }}));
    }
    load();
  }, []);

  const handleChange = (componentId, value) => {
    setValues({ ...values, [componentId]: value });
    
    // Validate
    const component = findComponent(componentId);
    if (component) {
      const result = validateComponent(component, value);
      if (!result.valid) {
        setErrors({ ...errors, [componentId]: result.error });
      } else {
        const newErrors = { ...errors };
        delete newErrors[componentId];
        setErrors(newErrors);
      }
    }
  };

  const renderComponent = (component) => {
    if (!component.renderMetadata?.shouldRender) return null;

    const { htmlTag, inputType, attributes } = component.renderMetadata;

    return (
      <div key={component.id} className={component.cssClasses?.container}>
        {component.label && component.htmlElement !== 'button' && (
          <label className={component.cssClasses?.label}>
            {component.label}
            {component.required && <span className="required">*</span>}
          </label>
        )}
        
        {component.helpText && (
          <div className={component.cssClasses?.helper}>
            {component.helpText}
          </div>
        )}

        {htmlTag === 'input' && (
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

        {htmlTag === 'select' && (
          <select
            className={component.cssClasses?.input}
            value={values[component.id] || ''}
            onChange={(e) => handleChange(component.id, e.target.value)}
            {...attributes}
          >
            <option value="">Select an option</option>
            {component.options?.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        {htmlTag === 'button' && (
          <button
            className="form-button"
            {...attributes}
          >
            {component.label}
          </button>
        )}

        {errors[component.id] && (
          <div className={component.cssClasses?.error}>
            {errors[component.id]}
          </div>
        )}
      </div>
    );
  };

  if (!form) return <div>Loading...</div>;

  return (
    <form onSubmit={handleSubmit}>
      <h2>{form.form.title}</h2>
      {form.pages.map(page => (
        <div key={page.id}>
          {page.components.map(renderComponent)}
        </div>
      ))}
    </form>
  );
}
```

## Validation Examples

```typescript
import { validateComponent } from 'form-builder-sdk';

// Email validation
const emailComponent = {
  id: 'email',
  label: 'Email',
  htmlElement: 'input',
  type: 'email',
  required: true,
  errorText: 'Please enter a valid email'
};

const result = validateComponent(emailComponent, 'user@example.com');
console.log(result.valid); // true

// Custom regex validation
const phoneComponent = {
  id: 'phone',
  label: 'Phone',
  htmlElement: 'input',
  type: 'tel',
  required: true,
  validationRegex: '^\\+?[1-9]\\d{1,14}$',
  errorText: 'Please enter a valid phone number'
};

const phoneResult = validateComponent(phoneComponent, '+1234567890');
console.log(phoneResult.valid); // true or false based on regex
```

## Conditional Rendering

```typescript
import { updateRenderMetadata } from 'form-builder-sdk';

const [values, setValues] = useState({ country: 'us' });
const [form, setForm] = useState(enhancedForm);

const handleChange = (id, value) => {
  const newValues = { ...values, [id]: value };
  setValues(newValues);
  
  // Update which fields should be visible
  const updated = updateRenderMetadata(form, newValues);
  setForm(updated);
};

// Now components with conditions will have updated shouldRender
form.pages[0].components.forEach(component => {
  if (component.renderMetadata?.shouldRender) {
    // Render this component
  }
});
```

## API Reference

### `parseFormToHTML(formData, formValues?, cssClasses?)`

Parse entire form structure and generate complete HTML string.

**Parameters:**
- `formData` - The form data object
- `formValues` (optional) - Current form values for populating fields
- `cssClasses` (optional) - Custom CSS class overrides

**Returns:** HTML string

### Component Properties

| Property | Type | Description |
|----------|------|-------------|
| `id` | string | Unique component identifier |
| `label` | string | Display label |
| `htmlElement` | string | HTML element type ('input', 'textarea', 'select', etc.) |
| `type` | string | Input type if htmlElement is 'input' |
| `required` | boolean | Whether field is required |
| `placeholder` | string | Placeholder text |
| `validationRegex` | string | Custom validation pattern |
| `helpText` | string | Help text shown below field |
| `errorText` | string | Error message for validation |
| `buttonType` | string | Button type ('submit', 'button', 'reset') |
| `countryCodes` | string[] | Available country codes for phone |
| `allowAllCountries` | boolean | Allow all country codes |
| `condition` | Condition | Conditional rendering logic |
| `children` | Component[] | Nested components |
| `options` | Array | Options for select/radio/checkbox |

---

For more examples, see [STYLING_GUIDE.md](./STYLING_GUIDE.md) and [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md).


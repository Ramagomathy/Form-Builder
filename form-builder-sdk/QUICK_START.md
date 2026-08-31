# Quick Start Guide

## Installation

```bash
npm install form-builder-sdk
```

## 1. Basic Usage (Get a Form)

```typescript
import { FormBuilderSDK } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();
const form = await sdk.getForm('stack-api-key', 'form-uid-123', 'production');

console.log(form.form.title);
console.log(form.pages);
```

## 2. With Automatic Styling

```typescript
import { FormBuilderSDK, getDefaultCSS } from 'form-builder-sdk';

// Load CSS (once)
const style = document.createElement('style');
style.textContent = getDefaultCSS();
document.head.appendChild(style);

// Get and process form
const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('stack-key', 'form-123', 'production');

const enhanced = sdk.processForm(formData, {
  theme: { variant: 'modern' }  // or 'default', 'minimal', 'material'
});

// Now components have CSS classes and styles
const component = enhanced.pages[0].components[0];
console.log(component.cssClasses);      // { container: '...', label: '...', input: '...' }
console.log(component.renderMetadata);   // { htmlTag: 'input', inputType: 'text', ... }
```

## 3. Render in React

```tsx
import { FormBuilderSDK } from 'form-builder-sdk';

function MyForm() {
  const [form, setForm] = useState(null);
  const [values, setValues] = useState({});

  useEffect(() => {
    const sdk = new FormBuilderSDK();
    async function load() {
      const data = await sdk.getForm('stack-key', 'form-123', 'production');
      setForm(sdk.processForm(data, { theme: { variant: 'modern' }}));
    }
    load();
  }, []);

  const handleChange = (id, value) => {
    setValues({ ...values, [id]: value });
  };

  if (!form) return <div>Loading...</div>;

  return (
    <form>
      <h2>{form.form.title}</h2>
      {form.pages[0].components.map(component => {
        if (!component.renderMetadata?.shouldRender) return null;
        
        return (
          <div key={component.id} className={component.cssClasses?.container}>
            <label className={component.cssClasses?.label}>
              {component.label}
            </label>
            <input
              type={component.renderMetadata?.inputType}
              className={component.cssClasses?.input}
              value={values[component.id] || ''}
              onChange={(e) => handleChange(component.id, e.target.value)}
              onFocus={component.onFocus}
              onBlur={component.onBlur}
              {...component.renderMetadata?.attributes}
            />
          </div>
        );
      })}
      <button type="submit">Submit</button>
    </form>
  );
}
```

## 4. With Analytics

```typescript
import { FormBuilderSDK, configureAnalytics, analyticsSDK } from 'form-builder-sdk';

// Configure analytics (once)
configureAnalytics({
  apiEndpoint: 'https://analytics.example.com/track',
  enableAPITracking: true
});

// Get and process form
const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('stack-key', 'form-123', 'production');

const enhanced = sdk.processForm(formData, {
  enableAnalytics: true,  // Analytics handlers attached
  enableStyling: true,    // CSS classes and styles attached
  theme: { variant: 'modern' }
});

// Later - export analytics
const analytics = analyticsSDK.exportAnalytics();
console.log(analytics);
```

## 5. With Conditional Fields

```typescript
import { FormBuilderSDK, updateRenderMetadata } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('stack-key', 'form-123', 'production');

// Initial process with form values
const [values, setValues] = useState({ country: 'us' });
const [form, setForm] = useState(null);

useEffect(() => {
  const enhanced = sdk.processForm(formData, {
    theme: { variant: 'modern' },
    formValues: values  // Used for conditional rendering
  });
  setForm(enhanced);
}, []);

// Update visibility when values change
const handleChange = (id, value) => {
  const newValues = { ...values, [id]: value };
  setValues(newValues);
  
  // Update which fields should render
  const updated = updateRenderMetadata(form, newValues);
  setForm(updated);
};
```

## 6. Submit Form

```typescript
import { FormBuilderSDK } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();

const result = await sdk.submitForm('form-123', {
  name: 'John Doe',
  email: 'john@example.com',
  phone: '+1234567890'
});

if (result.success) {
  console.log('✅ Submitted!', result.submissionId);
} else {
  console.error('❌ Failed:', result.message);
}
```

## 7. Validate Fields

```typescript
import { validateComponent } from 'form-builder-sdk';

const component = {
  id: 'email',
  label: 'Email',
  value: 'email',
  required: true
};

const result = validateComponent(component, 'user@example.com');

if (result.valid) {
  console.log('✅ Valid');
} else {
  console.error('❌', result.error);
}
```

## 8. Custom Theme

```typescript
const enhanced = sdk.processForm(formData, {
  theme: {
    variant: 'modern',
    prefix: 'my-app-',  // All classes prefixed with 'my-app-'
    customClasses: {
      'text-input': {
        container: 'custom-container',
        input: 'custom-input',
        label: 'custom-label'
      }
    }
  }
});
```

## Complete Example

```typescript
import {
  FormBuilderSDK,
  configureAnalytics,
  getDefaultCSS,
  updateRenderMetadata,
  validateComponent,
  analyticsSDK
} from 'form-builder-sdk';

// 1. Load CSS
const style = document.createElement('style');
style.textContent = getDefaultCSS();
document.head.appendChild(style);

// 2. Configure analytics
configureAnalytics({
  apiEndpoint: 'https://analytics.example.com/track',
  enableAPITracking: true
});

// 3. Get and process form
const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('stack-key', 'form-123', 'production');

let enhanced = sdk.processForm(formData, {
  enableAnalytics: true,
  enableStyling: true,
  theme: { variant: 'modern', prefix: 'app-' },
  formValues: {}
});

// 4. Render with values and validation
const values = {};
const errors = {};

enhanced.pages[0].components.forEach(component => {
  if (!component.renderMetadata?.shouldRender) return;

  // On change
  const handleChange = (value) => {
    values[component.id] = value;
    
    // Update visibility
    enhanced = updateRenderMetadata(enhanced, values);
    
    // Validate
    const result = validateComponent(component, value);
    if (!result.valid) {
      errors[component.id] = result.error;
    }
    
    // Call analytics handler
    component.onChange?.(value);
  };

  // Render using component.cssClasses and component.renderMetadata
});

// 5. Submit
const result = await sdk.submitForm('form-123', values);

// 6. Export analytics
const analytics = analyticsSDK.exportAnalytics();
```

## Next Steps

- **Full Documentation**: See [README.md](./README.md)
- **Styling Guide**: See [STYLING_GUIDE.md](./STYLING_GUIDE.md)
- **Framework Examples**: See [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
- **All Features**: See [FEATURES.md](./FEATURES.md)
- **What's New**: See [ENHANCEMENTS_SUMMARY.md](./ENHANCEMENTS_SUMMARY.md)


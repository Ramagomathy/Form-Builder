# Styling and Rendering Guide

This guide explains how to use the enhanced styling and rendering features in the Form Builder SDK.

## Overview

The SDK now automatically adds:
- **CSS Classes** - for consistent styling
- **Inline Styles** - based on theme variants
- **Render Metadata** - HTML tags, attributes, and visibility logic
- **Conditional Rendering** - show/hide fields based on form values

## Quick Start

```typescript
import { FormBuilderSDK, processForm } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('stack-key', 'form-123', 'production');

// Process form with styling
const enhancedForm = sdk.processForm(formData, {
  enableAnalytics: true,
  enableStyling: true,
  theme: {
    variant: 'modern',
    prefix: 'my-app-'
  }
});

// Access enhanced component
const component = enhancedForm.pages[0].components[0];
console.log(component.cssClasses);      // CSS class names
console.log(component.inlineStyles);    // Inline style objects
console.log(component.renderMetadata);   // HTML tag, attributes, visibility
```

## Theme Variants

The SDK provides 4 built-in theme variants:

### 1. Default Theme

Basic, unstyled forms with minimal CSS.

```typescript
const form = sdk.processForm(formData, {
  theme: { variant: 'default' }
});
```

### 2. Modern Theme

Clean, modern design with rounded corners and shadows.

```typescript
const form = sdk.processForm(formData, {
  theme: { variant: 'modern' }
});
```

Features:
- Rounded input borders (0.5rem)
- Focus states with blue outline
- Larger spacing
- Modern color palette

### 3. Minimal Theme

Minimalist design with underlined inputs.

```typescript
const form = sdk.processForm(formData, {
  theme: { variant: 'minimal' }
});
```

Features:
- No borders, only bottom border
- Smaller spacing
- Subtle colors
- Clean, distraction-free

### 4. Material Theme

Material Design inspired with floating labels.

```typescript
const form = sdk.processForm(formData, {
  theme: { variant: 'material' }
});
```

Features:
- Floating label animation
- Material Design colors
- Box shadows on focus
- Material-style borders

## CSS Classes

Each component gets assigned CSS classes:

```typescript
const component = enhancedForm.pages[0].components[0];

console.log(component.cssClasses);
// {
//   container: 'form-group',
//   label: 'form-label',
//   input: 'form-input form-input-text',
//   error: 'form-error',
//   helper: 'form-helper-text',
//   wrapper: 'form-field-wrapper'
// }
```

### Using CSS Classes in React

```tsx
function FormInput({ component, value, onChange }) {
  return (
    <div className={component.cssClasses?.container}>
      <label 
        htmlFor={component.id}
        className={component.cssClasses?.label}
      >
        {component.label}
      </label>
      <input
        id={component.id}
        type={component.renderMetadata?.inputType}
        className={component.cssClasses?.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...component.renderMetadata?.attributes}
      />
    </div>
  );
}
```

### Using CSS Classes in Vue

```vue
<template>
  <div :class="component.cssClasses?.container">
    <label 
      :for="component.id"
      :class="component.cssClasses?.label"
    >
      {{ component.label }}
    </label>
    <input
      :id="component.id"
      :type="component.renderMetadata?.inputType"
      :class="component.cssClasses?.input"
      :value="value"
      @input="$emit('update:value', $event.target.value)"
      v-bind="component.renderMetadata?.attributes"
    />
  </div>
</template>
```

## Custom CSS Classes

Add your own custom classes:

```typescript
const form = sdk.processForm(formData, {
  theme: {
    variant: 'modern',
    customClasses: {
      'text-input': {
        container: 'my-custom-container',
        input: 'my-custom-input',
        label: 'my-custom-label'
      },
      email: {
        input: 'email-specific-style'
      }
    }
  }
});
```

## Class Prefix

Add a prefix to all CSS classes:

```typescript
const form = sdk.processForm(formData, {
  theme: {
    prefix: 'my-app-'
  }
});

// Result: 'my-app-form-group', 'my-app-form-label', etc.
```

## Inline Styles

For framework compatibility, inline styles are provided:

```typescript
const component = enhancedForm.pages[0].components[0];

console.log(component.inlineStyles);
// {
//   container: { marginBottom: '1.5rem' },
//   label: { display: 'block', marginBottom: '0.5rem', fontWeight: '500' },
//   input: { width: '100%', padding: '0.75rem 1rem', ...}
// }
```

### Using Inline Styles in React

```tsx
function FormInput({ component }) {
  return (
    <div style={component.inlineStyles?.container}>
      <label style={component.inlineStyles?.label}>
        {component.label}
      </label>
      <input
        style={component.inlineStyles?.input}
        {...component.renderMetadata?.attributes}
      />
    </div>
  );
}
```

## Render Metadata

Each component includes metadata about how to render it:

```typescript
const component = enhancedForm.pages[0].components[0];

console.log(component.renderMetadata);
// {
//   htmlTag: 'input',
//   inputType: 'text',
//   attributes: {
//     id: 'field-1',
//     name: 'field-1',
//     required: true,
//     placeholder: 'Enter your name'
//   },
//   shouldRender: true,
//   renderStrategy: 'input'
// }
```

### Render Strategies

- `input` - Standard input field
- `textarea` - Multi-line text area
- `select` - Dropdown select
- `checkbox` - Checkbox input
- `radio` - Radio button
- `button` - Button element
- `group` - Group container
- `text` - Static text (heading, paragraph)

### Using Render Metadata

```tsx
function DynamicComponent({ component }) {
  if (!component.renderMetadata?.shouldRender) {
    return null;
  }

  const { htmlTag, renderStrategy, attributes } = component.renderMetadata;

  switch (renderStrategy) {
    case 'input':
      return <input {...attributes} className={component.cssClasses?.input} />;
    
    case 'textarea':
      return <textarea {...attributes} className={component.cssClasses?.input} />;
    
    case 'select':
      return (
        <select {...attributes} className={component.cssClasses?.input}>
          {component.options?.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      );
    
    default:
      return null;
  }
}
```

## Conditional Rendering

Components can have conditions that determine visibility:

```typescript
const formData = {
  // ... form data
  pages: [{
    components: [
      {
        id: 'country',
        value: 'select',
        label: 'Country',
        options: [
          { value: 'us', label: 'United States' },
          { value: 'uk', label: 'United Kingdom' }
        ]
      },
      {
        id: 'state',
        value: 'select',
        label: 'State',
        condition: {
          fieldId: 'country',
          operator: 'equals',
          value: 'us'
        },
        options: [
          { value: 'ca', label: 'California' },
          { value: 'ny', label: 'New York' }
        ]
      }
    ]
  }]
};

// Process with form values
const form = sdk.processForm(formData, {
  formValues: { country: 'us' }  // State field will be visible
});

// Update when values change
import { updateRenderMetadata } from 'form-builder-sdk';

const updatedForm = updateRenderMetadata(form, {
  country: 'uk'  // State field will be hidden
});
```

### Supported Operators

- `equals`, `==`, `===` - Exact match
- `not_equals`, `!=`, `!==` - Not equal
- `contains` - String contains
- `not_contains` - String doesn't contain
- `greater_than`, `>` - Numeric greater than
- `less_than`, `<` - Numeric less than
- `greater_or_equal`, `>=` - Greater or equal
- `less_or_equal`, `<=` - Less or equal
- `is_empty` - Field is empty
- `is_not_empty` - Field has value

## Default CSS Stylesheet

Get the default CSS as a string:

```typescript
import { getDefaultCSS } from 'form-builder-sdk';

const css = getDefaultCSS();

// Add to your HTML
const style = document.createElement('style');
style.textContent = css;
document.head.appendChild(style);
```

## HTML Generation

Generate HTML strings for server-side rendering:

```typescript
import { generateHTMLString } from 'form-builder-sdk';

const component = form.pages[0].components[0];
const html = generateHTMLString(
  component,
  'John Doe',  // current value
  { country: 'us' },  // all form values (for conditions)
  component.cssClasses  // CSS classes
);

console.log(html);
// <div class="form-group">
//   <label for="name" class="form-label">Name *</label>
//   <input type="text" id="name" name="name" required class="form-input" value="John Doe" />
// </div>
```

## Component Validation

Validate component values:

```typescript
import { validateComponent } from 'form-builder-sdk';

const component = {
  id: 'email',
  label: 'Email',
  value: 'email',
  required: true
};

const result = validateComponent(component, 'invalid-email');

console.log(result);
// {
//   valid: false,
//   error: 'Please enter a valid email address'
// }
```

## Complete Example

```tsx
import React, { useState } from 'react';
import {
  FormBuilderSDK,
  updateRenderMetadata,
  validateComponent,
  getDefaultCSS
} from 'form-builder-sdk';

function DynamicForm() {
  const [formData, setFormData] = useState(null);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Load CSS
    const style = document.createElement('style');
    style.textContent = getDefaultCSS();
    document.head.appendChild(style);

    // Load form
    const sdk = new FormBuilderSDK();
    async function load() {
      const data = await sdk.getForm('stack', 'form-123', 'production');
      const enhanced = sdk.processForm(data, {
        theme: { variant: 'modern' },
        formValues: values
      });
      setFormData(enhanced);
    }
    load();
  }, []);

  const handleChange = (componentId, value) => {
    const newValues = { ...values, [componentId]: value };
    setValues(newValues);

    // Update visibility based on conditions
    if (formData) {
      const updated = updateRenderMetadata(formData, newValues);
      setFormData(updated);
    }

    // Validate
    const component = formData?.pages[0].components.find(c => c.id === componentId);
    if (component) {
      const validation = validateComponent(component, value);
      setErrors({
        ...errors,
        [componentId]: validation.error
      });
    }
  };

  const renderComponent = (component) => {
    if (!component.renderMetadata?.shouldRender) {
      return null;
    }

    return (
      <div key={component.id} className={component.cssClasses?.container}>
        <label className={component.cssClasses?.label}>
          {component.label}
          {component.required && <span className="required">*</span>}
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
        
        {errors[component.id] && (
          <div className={component.cssClasses?.error}>
            {errors[component.id]}
          </div>
        )}
      </div>
    );
  };

  if (!formData) return <div>Loading...</div>;

  return (
    <form>
      <h2>{formData.form.title}</h2>
      {formData.pages.map(page => (
        <div key={page.id}>
          {page.components.map(renderComponent)}
        </div>
      ))}
      <button type="submit">Submit</button>
    </form>
  );
}
```

## Best Practices

1. **Always update render metadata** when form values change to handle conditional fields
2. **Use CSS classes** for maintainable styling
3. **Use inline styles** when you need theme variants without external CSS
4. **Validate on change** to provide instant feedback
5. **Check shouldRender** before rendering any component
6. **Load default CSS** or create custom styles based on the class names

## API Reference

### `processForm(formData, config)`

Process form with all enhancements.

**Config:**
- `enableAnalytics` - Enable analytics tracking (default: true)
- `enableStyling` - Enable styling/rendering metadata (default: true)
- `theme` - Theme configuration
- `formValues` - Current form values for conditional rendering

### `updateRenderMetadata(form, formValues)`

Update render metadata when form values change.

### `getDefaultCSS()`

Get default stylesheet as a string.

### `validateComponent(component, value)`

Validate a component value.

**Returns:** `{ valid: boolean, error?: string }`

### `generateHTMLString(component, value, formValues, cssClasses)`

Generate HTML string for server-side rendering.

---

For more examples, see the [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md).


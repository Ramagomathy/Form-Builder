# Form Builder SDK - Quick Reference

## Installation

```bash
npm install @pandikumakennady/form-builder-sdk
```

---

## Core Functions

### Get Form

```typescript
import { FormBuilderSDK } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();
const form = await sdk.getForm('stack-key', 'form-uid', 'production');
```

### Render Form

```typescript
import { parseFormToHTML } from 'form-builder-sdk';

const html = parseFormToHTML(formData);
document.getElementById('container').innerHTML = html;
```

### Submit Form

```typescript
const result = await sdk.submitForm('form-uid', {
  email: 'user@example.com',
  name: 'John Doe'
});
```

---

## Analytics

### Automatic Tracking (Recommended)

```typescript
// Analytics is automatic when rendering
const html = parseFormToHTML(formData);
// Tracks: focus, blur, change events
```

### With Analytics SDK

```typescript
import { analyticsSDK } from 'form-builder-sdk';

analyticsSDK.configure({
  apiEndpoint: 'https://api.example.com/analytics/track',
  enableAPITracking: true
});

const tracked = analyticsSDK.injectTrackers(formData);
const html = parseFormToHTML(tracked);
```

### Completion Time

```typescript
import { startFormTimer, getFormCompletionTime } from 'form-builder-sdk';

// Auto-starts with parseFormToHTML()
// Or manually:
startFormTimer();

// Get time later
const seconds = getFormCompletionTime();
```

---

## Styling

### Use Built-in Themes

```typescript
const enhanced = sdk.processForm(formData, {
  enableStyling: true,
  theme: { variant: 'modern' } // 'default' | 'modern' | 'minimal' | 'material'
});
```

### Custom Classes

```typescript
const enhanced = sdk.processForm(formData, {
  enableStyling: true,
  theme: {
    prefix: 'app-',
    customClasses: {
      input: {
        container: 'field-wrapper',
        label: 'field-label',
        input: 'field-input'
      }
    }
  }
});
```

---

## Component Types

### Text Input

```typescript
{
  id: 'email',
  label: 'Email',
  htmlElement: 'input',
  type: 'email',
  required: true,
  placeholder: 'Enter email',
  validationRegex: '^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$',
  errorText: 'Invalid email'
}
```

### Select Dropdown

```typescript
{
  id: 'country',
  label: 'Country',
  htmlElement: 'select',
  options: ['USA', 'Canada', 'UK'],
  required: true
}
```

### Textarea

```typescript
{
  id: 'message',
  label: 'Message',
  htmlElement: 'textarea',
  rows: 5,
  placeholder: 'Enter your message'
}
```

### Checkbox

```typescript
{
  id: 'terms',
  label: 'I agree to terms',
  htmlElement: 'input',
  type: 'checkbox',
  required: true
}
```

### Phone with Country Code

```typescript
{
  id: 'phone',
  label: 'Phone',
  htmlElement: 'input',
  type: 'tel',
  allowAllCountries: true,
  // or: countryCodes: ['+1', '+44']
}
```

### Button with Redirect

```typescript
{
  id: 'cancel',
  label: 'Cancel',
  htmlElement: 'button',
  redirectUrl: 'https://example.com'
}
```

### Button with Analytics Submit

```typescript
{
  id: 'submit',
  label: 'Submit',
  htmlElement: 'button',
  submitToAnalytics: true
}
```

---

## Conditional Fields

```typescript
{
  id: 'state',
  label: 'State',
  htmlElement: 'select',
  condition: {
    fieldId: 'country',
    operator: 'equals',  // or: !=, >, <, contains, is_empty, etc.
    value: 'USA'
  }
}
```

**Operators:** `equals`, `not_equals`, `contains`, `not_contains`, `greater_than`, `less_than`, `is_empty`, `is_not_empty`

---

## Utility Functions

### Evaluate Condition

```typescript
import { evaluateCondition } from 'form-builder-sdk';

const show = evaluateCondition(component.condition, {
  country: 'USA',
  age: '25'
});
```

### Get Render Metadata

```typescript
import { getRenderMetadata } from 'form-builder-sdk';

const metadata = getRenderMetadata(component, formValues);
// Returns: { htmlTag, inputType, attributes, shouldRender, renderStrategy }
```

### Get Visible Components

```typescript
import { getVisibleComponentsFromRenderer } from 'form-builder-sdk';

const visible = getVisibleComponentsFromRenderer(components, formValues);
```

---

## Manual Initialization

```typescript
import {
  initializePhoneInputs,
  initializeFieldAnalytics,
  initializeAnalyticsSubmission,
  initializeFormScripts
} from 'form-builder-sdk';

// Initialize specific features
initializePhoneInputs();
initializeFieldAnalytics();
initializeAnalyticsSubmission();

// Or all at once
initializeFormScripts('form-id');
```

---

## Complete Example

```typescript
import { FormBuilderSDK, parseFormToHTML } from 'form-builder-sdk';

async function main() {
  // 1. Initialize SDK
  const sdk = new FormBuilderSDK();
  
  // 2. Get form
  const formData = await sdk.getForm(
    'your-stack-key',
    'form-uid-123',
    'production'
  );
  
  // 3. Process with features
  const enhanced = sdk.processForm(formData, {
    enableAnalytics: true,
    enableStyling: true,
    theme: { variant: 'modern' }
  });
  
  // 4. Generate HTML
  const html = parseFormToHTML(enhanced);
  
  // 5. Render
  document.getElementById('form').innerHTML = html;
  
  // 6. Handle submission (if needed)
  document.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Collect data
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Submit
    const result = await sdk.submitForm('form-uid-123', data);
    console.log('Submitted:', result);
  });
}

main();
```

---

## TypeScript Types

```typescript
import type {
  FormData,
  Component,
  TrackedComponent,
  FormSubmissionResponse,
  AnalyticsEvent,
  ThemeConfig,
  FieldValue
} from 'form-builder-sdk';
```

---

## Error Handling

```typescript
import { ValidationError, ServerError, NetworkError } from 'form-builder-sdk';

try {
  const form = await sdk.getForm('stack-key', 'form-id', 'env');
} catch (error) {
  if (error instanceof ValidationError) {
    // Invalid parameters
  } else if (error instanceof ServerError) {
    // Server 5xx error
  } else if (error instanceof NetworkError) {
    // Network failure
  }
}
```

---

## API Endpoints

**Default Endpoints:**
- Base: `http://localhost:4000`
- Analytics: `http://localhost:4000`

**Paths:**
- Get Form: `GET /embed/:stackKey/:formId` (with `environment` header)
- Submit Form: `POST /api/forms/submit`
- Track Analytics: `POST /api/analytics/track`

---

## Event Payloads

### Field Analytics Event

```json
{
  "eventType": "focus|blur|change",
  "fieldId": "email",
  "fieldLabel": "Email Address",
  "value": "user@example.com",
  "formId": "form-123",
  "timestamp": "2025-11-12T10:30:00.000Z"
}
```

### Form Submission

```json
{
  "formId": "form-123",
  "formTitle": "Contact Form",
  "submittedData": { /* all field values */ },
  "timestamp": "2025-11-12T10:30:00.000Z",
  "userId": "192.168.1.1",
  "completionTime": 45
}
```

---

## Cheat Sheet

| Task | Function |
|------|----------|
| Get form | `sdk.getForm(stackKey, formId, env)` |
| Submit form | `sdk.submitForm(formId, data)` |
| Render HTML | `parseFormToHTML(formData)` |
| Process form | `sdk.processForm(data, config)` |
| Add analytics | `analyticsSDK.injectTrackers(data)` |
| Start timer | `startFormTimer()` |
| Get time | `getFormCompletionTime()` |
| Init scripts | `initializeFormScripts(formId)` |
| Check condition | `evaluateCondition(condition, values)` |
| Get metadata | `getRenderMetadata(component, values)` |

---

For detailed documentation, see [COMPLETE_SDK_DOCUMENTATION.md](./COMPLETE_SDK_DOCUMENTATION.md)


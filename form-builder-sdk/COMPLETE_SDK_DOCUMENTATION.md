# Form Builder SDK - Complete Documentation

## Table of Contents

1. [Installation](#installation)
2. [Quick Start](#quick-start)
3. [Core Features](#core-features)
4. [API Reference](#api-reference)
5. [Analytics & Tracking](#analytics--tracking)
6. [Styling & Theming](#styling--theming)
7. [Advanced Features](#advanced-features)
8. [Examples](#examples)

---

## Installation

```bash
npm install @pandikumakennady/form-builder-sdk
```

---

## Quick Start

### Basic Form Retrieval and Rendering

```typescript
import { FormBuilderSDK, parseFormToHTML } from 'form-builder-sdk';

// Initialize SDK
const sdk = new FormBuilderSDK();

// Get form data
const formData = await sdk.getForm(
  'your-stack-api-key',
  'form-uid-123',
  'production'
);

// Generate HTML
const html = parseFormToHTML(formData);

// Render to page
document.getElementById('form-container').innerHTML = html;
```

---

## Core Features

### 1. Form Retrieval

Fetch published forms from your backend.

```typescript
const sdk = new FormBuilderSDK();

// Get form with all data
const form = await sdk.getForm(
  stackKey: string,      // Your stack API key
  formId: string,        // Form UID
  environment: string    // 'production', 'development', etc.
);

// Response structure
{
  uid: string;
  form: {
    uid: string;
    title: string;
    description: string;
    type: 'single' | 'multiple';
  };
  stack: {
    stack_name: string;
    stack_api_key: string;
    stack_management_token: string;
    stack_region: string;
  };
  pages: Array<{
    id: string;
    title: string;
    components: Component[];
  }>;
  environment_uid: string;
  created_at: string;
}
```

### 2. Form Submission

Submit form data with completion time and user tracking.

```typescript
const sdk = new FormBuilderSDK();

// Submit form
const result = await sdk.submitForm('form-uid-123', {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  phone: '+1 5551234567'
});

// Response
{
  success: boolean;
  message: string;
  submissionId?: string;
  data?: {
    formId: string;
    formTitle: string;
    submittedData: Record<string, any>;
    timestamp: string;
    userId: string;        // User's IP address
    completionTime: number; // Time in seconds
  }
}
```

**Note:** Completion time is automatically tracked from when the form HTML is generated.

### 3. Form Processing

Enhanced form processing with analytics, styling, and rendering metadata.

```typescript
const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('stack-key', 'form-id', 'production');

// Process with all features
const enhanced = sdk.processForm(formData, {
  enableAnalytics: true,   // Add analytics tracking
  enableStyling: true,     // Add CSS classes and inline styles
  theme: {
    variant: 'modern',     // 'default' | 'modern' | 'minimal' | 'material'
    prefix: 'my-form-',    // Custom CSS class prefix
    customClasses: {
      input: { input: 'custom-input-class' }
    }
  }
});

// Now generate HTML
const html = parseFormToHTML(enhanced);
```

### 4. HTML Generation

Convert form data to HTML string.

```typescript
import { parseFormToHTML, generateHTMLString } from 'form-builder-sdk';

// Generate complete form HTML
const formHTML = parseFormToHTML(
  formData,              // Form data object
  formValues,            // Optional: Pre-fill values { fieldId: value }
  cssClasses             // Optional: Custom CSS classes
);

// Generate single component HTML
const componentHTML = generateHTMLString(
  component,             // Component object
  value,                 // Current value
  formValues,            // All form values
  cssClasses,            // Custom CSS classes
  { formId, formTitle }  // Form metadata
);
```

---

## API Reference

### FormBuilderSDK Class

#### Constructor

```typescript
const sdk = new FormBuilderSDK(
  baseUrl?: string,      // Optional: Custom API URL
  theme?: ThemeConfig    // Optional: Default theme
);
```

#### Methods

##### `getForm(stackKey, formId, environment)`

Retrieve a published form.

```typescript
const form = await sdk.getForm('stack-key', 'form-123', 'production');
```

**Throws:**
- `ValidationError` - Invalid parameters
- `ServerError` - Server 5xx errors
- `NetworkError` - Network failures

##### `submitForm(formId, submissionData)`

Submit form data with analytics.

```typescript
const result = await sdk.submitForm('form-123', {
  email: 'user@example.com',
  name: 'John Doe'
});
```

**Features:**
- Automatic completion time tracking
- User IP address capture
- Timestamp generation

##### `processForm(formData, config)`

Process form with analytics, styling, and rendering metadata.

```typescript
const enhanced = sdk.processForm(formData, {
  enableAnalytics: true,
  enableStyling: true,
  theme: { variant: 'modern' }
});
```

##### `setTheme(theme)`

Set default theme for form processing.

```typescript
sdk.setTheme({
  variant: 'material',
  prefix: 'app-'
});
```

---

## Analytics & Tracking

### Overview

The SDK provides **dual analytics tracking**:
1. **Field-level tracking** - Focus, blur, change events
2. **Form submission tracking** - Complete form submissions

### Field-Level Analytics

Automatically tracks user interactions with form fields.

#### Features

- ✅ **Focus events** - When user clicks into a field
- ✅ **Blur events** - When user leaves a field
- ✅ **Change events** - When field value changes
- ✅ **Automatic or programmatic** - Works both ways
- ❌ **Excludes password fields** - For security

#### Automatic Tracking (Recommended)

```typescript
import { parseFormToHTML } from 'form-builder-sdk';

// Just render the form
const html = parseFormToHTML(formData);
document.getElementById('container').innerHTML = html;

// Analytics tracking is automatically active!
// Events are sent to: POST /api/analytics/track
```

#### Programmatic Tracking

```typescript
import { analyticsSDK } from 'form-builder-sdk';

// Configure analytics endpoint
analyticsSDK.configure({
  apiEndpoint: 'https://your-api.com/analytics/track',
  enableAPITracking: true
});

// Inject tracker functions
const trackedForm = analyticsSDK.injectTrackers(formData);
const html = parseFormToHTML(trackedForm);

// Now has both:
// 1. Inline event handlers (onfocus, onblur, onchange)
// 2. Script-based tracking
```

#### Analytics Event Payload

```json
{
  "eventType": "focus" | "blur" | "change",
  "fieldId": "email",
  "fieldLabel": "Email Address",
  "value": "user@example.com",  // null for focus events
  "formId": "form-123",
  "timestamp": "2025-11-12T10:30:00.000Z"
}
```

### Form Submission Analytics

Track complete form submissions with timing data.

#### Using Submit Button with Analytics

```typescript
// In your form data, add a button with submitToAnalytics flag
{
  htmlElement: 'button',
  label: 'Submit',
  submitToAnalytics: true  // This enables analytics submission
}

// The SDK automatically:
// 1. Collects all form data
// 2. Calculates completion time
// 3. Gets user IP address
// 4. Submits to analytics endpoint
```

#### Programmatic Submission

```typescript
import { FormBuilderSDK, startFormTimer } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();

// Start timer when form is shown
startFormTimer();

// Later, submit the form
const result = await sdk.submitForm('form-123', {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com'
});

// Automatically includes:
// - completionTime (in seconds)
// - userId (IP address)
// - timestamp
```

#### Submission Payload

```json
{
  "formId": "form-123",
  "formTitle": "Contact Form",
  "submittedData": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com"
  },
  "timestamp": "2025-11-12T10:30:00.000Z",
  "userId": "192.168.1.1",
  "completionTime": 45  // seconds
}
```

### Completion Time Tracking

Automatically tracks how long users take to fill out forms.

```typescript
import { 
  startFormTimer, 
  getFormCompletionTime, 
  resetFormTimer 
} from 'form-builder-sdk';

// Timer starts automatically when form is rendered
const html = parseFormToHTML(formData);

// Manually check completion time
const seconds = getFormCompletionTime(); // e.g., 30 seconds

// Reset timer (useful for testing)
resetFormTimer();
```

### Manual Script Initialization

For dynamic content or manual control:

```typescript
import { 
  initializePhoneInputs,
  initializeFieldAnalytics,
  initializeAnalyticsSubmission,
  initializeFormScripts 
} from 'form-builder-sdk';

// Initialize specific features
initializePhoneInputs();           // Phone input handling
initializeFieldAnalytics();        // Field tracking
initializeAnalyticsSubmission();   // Form submission

// Or initialize everything
initializeFormScripts('form-123');
```

---

## Styling & Theming

### Theme Variants

Choose from built-in themes or create custom ones.

```typescript
const sdk = new FormBuilderSDK();

const enhanced = sdk.processForm(formData, {
  enableStyling: true,
  theme: {
    variant: 'modern'  // 'default' | 'modern' | 'minimal' | 'material'
  }
});
```

### Custom CSS Classes

```typescript
const enhanced = sdk.processForm(formData, {
  enableStyling: true,
  theme: {
    prefix: 'myapp-',  // Prefix all classes
    customClasses: {
      input: {
        container: 'myapp-field',
        label: 'myapp-label',
        input: 'myapp-input',
        error: 'myapp-error',
        helper: 'myapp-helper'
      },
      button: {
        container: 'myapp-btn-wrap',
        input: 'myapp-btn'
      }
    }
  }
});
```

### Inline Styles

Get inline styles for components:

```typescript
import { getInlineStyles } from 'form-builder-sdk';

const styles = getInlineStyles(component, 'modern');

// Returns:
{
  container: { marginBottom: '1rem', ... },
  label: { fontSize: '14px', ... },
  input: { padding: '0.5rem', ... }
}
```

### Default CSS

Get default CSS stylesheet:

```typescript
import { getDefaultCSS } from 'form-builder-sdk';

const css = getDefaultCSS();
// Insert into page: <style>{css}</style>
```

---

## Advanced Features

### 1. Phone Input with Country Codes

Automatic phone number input with country code selector.

```typescript
// In your form component
{
  id: 'phone',
  label: 'Phone Number',
  htmlElement: 'input',
  type: 'tel',
  
  // Option 1: Allow all countries
  allowAllCountries: true,
  
  // Option 2: Specific countries by dial code
  countryCodes: ['+1', '+44', '+91']
}
```

**Generated HTML:**

```html
<div class="phone-input-group">
  <select class="phone-country-code" id="phone-country">
    <option value="+1">+1 United States</option>
    <option value="+44">+44 United Kingdom</option>
  </select>
  <input type="tel" class="phone-number-input" id="phone" />
  <input type="hidden" id="phone-full" value="+1 5551234567" />
</div>
```

**Features:**
- Automatic country code dropdown
- Combined value in hidden field
- Works with form submission
- Analytics tracking enabled

### 2. Conditional Fields

Show/hide fields based on other field values.

```typescript
{
  id: 'country',
  label: 'Country',
  htmlElement: 'select',
  options: ['USA', 'Canada', 'UK']
}

{
  id: 'state',
  label: 'State',
  htmlElement: 'select',
  condition: {
    fieldId: 'country',
    operator: 'equals',
    value: 'USA'
  },
  options: ['California', 'Texas', 'New York']
}
```

**Supported Operators:**
- `equals`, `==`, `===`
- `not_equals`, `!=`, `!==`
- `contains`, `not_contains`
- `greater_than`, `>`, `less_than`, `<`
- `greater_or_equal`, `>=`, `less_or_equal`, `<=`
- `is_empty`, `is_not_empty`

**Nested Conditions:**

```typescript
{
  id: 'field',
  condition: {
    fieldId: 'parent',
    operator: 'equals',
    value: 'show',
    children: [/* nested components */]
  }
}
```

### 3. Button Actions

#### Redirect on Click

```typescript
{
  id: 'cancelBtn',
  label: 'Cancel',
  htmlElement: 'button',
  redirectUrl: 'https://example.com'
}
```

#### Submit to Analytics

```typescript
{
  id: 'submitBtn',
  label: 'Submit',
  htmlElement: 'button',
  submitToAnalytics: true  // Submits form data to analytics
}
```

**Features:**
- Collects all form data automatically
- Includes completion time
- Gets user IP address
- Sends to analytics endpoint

### 4. Validation

Built-in HTML5 validation with custom patterns.

```typescript
{
  id: 'email',
  label: 'Email',
  htmlElement: 'input',
  type: 'email',
  required: true,
  validationRegex: '^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$',
  errorText: 'Please enter a valid email address'
}
```

### 5. Component Visibility

Check if components should be rendered based on conditions.

```typescript
import { evaluateCondition, getVisibleComponentsFromRenderer } from 'form-builder-sdk';

// Check single condition
const shouldShow = evaluateCondition(component.condition, {
  country: 'USA',
  age: '25'
});

// Get all visible components
const visible = getVisibleComponentsFromRenderer(components, formValues);
```

### 6. Render Metadata

Get detailed rendering information for components.

```typescript
import { getRenderMetadata } from 'form-builder-sdk';

const metadata = getRenderMetadata(component, formValues);

// Returns:
{
  htmlTag: 'input',
  inputType: 'text',
  attributes: {
    id: 'firstName',
    name: 'firstName',
    required: true,
    placeholder: 'Enter first name'
  },
  shouldRender: true,
  renderStrategy: 'input'
}
```

---

## Examples

### Example 1: Simple Contact Form

```typescript
import { FormBuilderSDK, parseFormToHTML } from 'form-builder-sdk';

async function renderContactForm() {
  const sdk = new FormBuilderSDK();
  
  // Get form
  const formData = await sdk.getForm(
    'your-stack-key',
    'contact-form-uid',
    'production'
  );
  
  // Generate HTML
  const html = parseFormToHTML(formData);
  
  // Render
  document.getElementById('form').innerHTML = html;
}

renderContactForm();
```

### Example 2: Form with Full Analytics

```typescript
import { 
  FormBuilderSDK, 
  parseFormToHTML, 
  analyticsSDK 
} from 'form-builder-sdk';

async function renderFormWithAnalytics() {
  // Configure analytics
  analyticsSDK.configure({
    apiEndpoint: 'https://api.example.com/analytics/track',
    enableAPITracking: true
  });
  
  const sdk = new FormBuilderSDK();
  let formData = await sdk.getForm('stack-key', 'form-id', 'production');
  
  // Inject analytics trackers
  formData = analyticsSDK.injectTrackers(formData);
  
  // Generate HTML
  const html = parseFormToHTML(formData);
  
  // Render
  document.getElementById('form').innerHTML = html;
  
  console.log('Form rendered with analytics tracking!');
}

renderFormWithAnalytics();
```

### Example 3: Form with Custom Theme

```typescript
import { FormBuilderSDK, parseFormToHTML } from 'form-builder-sdk';

async function renderStyledForm() {
  const sdk = new FormBuilderSDK();
  const formData = await sdk.getForm('stack-key', 'form-id', 'production');
  
  // Process with custom theme
  const enhanced = sdk.processForm(formData, {
    enableAnalytics: true,
    enableStyling: true,
    theme: {
      variant: 'material',
      prefix: 'app-',
      customClasses: {
        input: {
          container: 'app-field',
          label: 'app-label',
          input: 'app-input form-control',
          error: 'app-error text-danger'
        }
      }
    }
  });
  
  // Generate HTML
  const html = parseFormToHTML(enhanced);
  
  // Render
  document.getElementById('form').innerHTML = html;
}

renderStyledForm();
```

### Example 4: Manual Form Submission

```typescript
import { FormBuilderSDK, startFormTimer } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();

// Start timer when page loads
startFormTimer();

// Render form (without submit button)
const formData = await sdk.getForm('stack-key', 'form-id', 'production');
const html = parseFormToHTML(formData);
document.getElementById('form').innerHTML = html;

// Handle custom submit button
document.getElementById('submitBtn').addEventListener('click', async () => {
  // Collect form data
  const data = {
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    email: document.getElementById('email').value
  };
  
  // Submit with analytics
  const result = await sdk.submitForm('form-id', data);
  
  if (result.success) {
    console.log('Submitted!', result);
    console.log('Completion time:', result.data.completionTime, 'seconds');
  }
});
```

### Example 5: Dynamic Form with Pre-filled Values

```typescript
import { parseFormToHTML } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('stack-key', 'form-id', 'production');

// Pre-fill values
const prefillData = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  country: 'USA'
};

// Generate HTML with pre-filled values
const html = parseFormToHTML(formData, prefillData);

document.getElementById('form').innerHTML = html;
```

### Example 6: Multi-Step Form

```typescript
import { FormBuilderSDK, parseFormToHTML } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('stack-key', 'form-id', 'production');

let currentPage = 0;
const formValues = {};

function renderPage(pageIndex) {
  const page = formData.pages[pageIndex];
  
  let html = '<div class="form-page">';
  page.components.forEach(component => {
    html += generateHTMLString(
      component,
      formValues[component.id],
      formValues
    );
  });
  html += '</div>';
  
  // Add navigation
  html += '<div class="form-nav">';
  if (pageIndex > 0) {
    html += '<button onclick="previousPage()">Previous</button>';
  }
  if (pageIndex < formData.pages.length - 1) {
    html += '<button onclick="nextPage()">Next</button>';
  } else {
    html += '<button onclick="submitForm()">Submit</button>';
  }
  html += '</div>';
  
  document.getElementById('form').innerHTML = html;
}

window.nextPage = () => {
  // Save current page values
  saveCurrentPageValues();
  currentPage++;
  renderPage(currentPage);
};

window.previousPage = () => {
  currentPage--;
  renderPage(currentPage);
};

window.submitForm = async () => {
  saveCurrentPageValues();
  const result = await sdk.submitForm('form-id', formValues);
  console.log('Submitted:', result);
};

// Start
renderPage(0);
```

### Example 7: Form with Phone Input

```typescript
import { 
  FormBuilderSDK, 
  parseFormToHTML, 
  initializePhoneInputs 
} from 'form-builder-sdk';

const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('stack-key', 'form-id', 'production');

// Generate HTML
const html = parseFormToHTML(formData);
document.getElementById('form').innerHTML = html;

// Initialize phone inputs (if not using parseFormToHTML's auto-init)
initializePhoneInputs();
```

### Example 8: Error Handling

```typescript
import { 
  FormBuilderSDK, 
  ValidationError, 
  ServerError, 
  NetworkError 
} from 'form-builder-sdk';

const sdk = new FormBuilderSDK();

try {
  const formData = await sdk.getForm('stack-key', 'form-id', 'production');
  const html = parseFormToHTML(formData);
  document.getElementById('form').innerHTML = html;
  
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Invalid parameters:', error.message);
  } else if (error instanceof ServerError) {
    console.error('Server error:', error.message);
  } else if (error instanceof NetworkError) {
    console.error('Network error:', error.message);
  } else {
    console.error('Unknown error:', error);
  }
}
```

---

## Configuration

### API Endpoints

Configure custom API endpoints:

```typescript
// In src/client/config.ts

export function getBaseUrl(): string {
  return process.env.BASE_URL || 'http://localhost:4000';
}

export function getAnalyticsUrl(): string {
  return process.env.ANALYTICS_URL || 'http://localhost:4000';
}
```

### Environment Variables

```bash
BASE_URL=https://your-api.com
ANALYTICS_URL=https://your-analytics.com
```

---

## TypeScript Support

Full TypeScript support with type definitions.

```typescript
import type {
  FormData,
  Component,
  TrackedComponent,
  FormSubmissionResponse,
  AnalyticsEvent,
  ThemeConfig
} from 'form-builder-sdk';
```

---

## Browser Support

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers

---

## License

See LICENSE file for details.

---

## Support

For issues or questions:
- GitHub Issues: [Link to repo]
- Documentation: [Link to docs]
- Email: support@example.com


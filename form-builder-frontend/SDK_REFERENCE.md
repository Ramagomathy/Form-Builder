# Form Builder SDK Reference

**Version:** 1.0.1  
**Package:** `@pandikumakennady/form-builder-sdk`

---

## Table of Contents

1. [Overview](#overview)
2. [Installation](#installation)
3. [Quick Start](#quick-start)
4. [SDK Initialization](#sdk-initialization)
5. [Core Features](#core-features)
6. [Analytics Features](#analytics-features)
7. [Advanced Analytics](#advanced-analytics)
8. [Styling & Theming](#styling--theming)
9. [Complete Examples](#complete-examples)
10. [Error Handling](#error-handling)
11. [API Reference](#api-reference)
12. [Best Practices](#best-practices)

---

## Overview

The Form Builder SDK is a TypeScript/JavaScript library that provides a seamless way to integrate dynamic forms into your application. It handles form retrieval, submission, analytics tracking, and styling automatically.

### Key Features

- ✅ **Type-Safe**: Full TypeScript support with comprehensive type definitions
- ✅ **Analytics Built-In**: Basic and advanced analytics with zero configuration
- ✅ **Automatic Error Handling**: Comprehensive error types with helpful messages
- ✅ **Theme Support**: Pre-built themes and custom styling options
- ✅ **Framework Agnostic**: Works with React, Vue, Angular, or vanilla JS
- ✅ **Lightweight**: Minimal dependencies (only axios)

### Why Use the SDK?

| Feature | SDK | Direct API |
|---------|-----|------------|
| Type Safety | ✅ Full TypeScript support | ❌ Manual typing needed |
| Error Handling | ✅ Automatic with custom errors | ❌ Manual implementation |
| Analytics | ✅ Built-in, automatic | ❌ Manual tracking required |
| Code Complexity | ✅ Simple, clean API | ❌ More boilerplate |
| Maintenance | ✅ Handled by SDK updates | ❌ Your responsibility |

---

## Installation

### Using NPM

```bash
npm install @pandikumakennady/form-builder-sdk
```

### Using Yarn

```bash
yarn add @pandikumakennady/form-builder-sdk
```

### Using PNPM

```bash
pnpm add @pandikumakennady/form-builder-sdk
```

---

## Quick Start

### 30-Second Integration

```typescript
import { FormBuilderSDK, startFormTimer } from '@pandikumakennady/form-builder-sdk';

// 1. Initialize SDK
const sdk = new FormBuilderSDK();

// 2. Fetch form
const form = await sdk.getForm(
  'your-project-key',
  'form-uid-123',
  'production'
);

// 3. Start analytics timer
startFormTimer();

// 4. Display form to user (your rendering logic)
// ...

// 5. Submit when user completes form
const result = await sdk.submitForm('form-uid-123', {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com'
});

console.log('Submitted!', result.success);
```

---

## SDK Initialization

### Basic Initialization

```typescript
import { FormBuilderSDK } from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();
```

### Custom Base URL (for development/testing)

```typescript
const sdk = new FormBuilderSDK('http://localhost:3000');
```

### With Default Theme

```typescript
const sdk = new FormBuilderSDK(undefined, {
  variant: 'modern',
  prefix: 'my-app-'
});
```

### Full Configuration

```typescript
import { FormBuilderSDK, configureAnalytics } from '@pandikumakennady/form-builder-sdk';

// Initialize SDK with custom base URL and theme
const sdk = new FormBuilderSDK('https://api.yourcompany.com', {
  variant: 'material',
  prefix: 'form-',
  customClasses: {
    'text-input': {
      container: 'custom-input-wrapper',
      label: 'custom-label',
      input: 'custom-input'
    }
  }
});

// Configure analytics endpoint
configureAnalytics({
  apiEndpoint: 'https://analytics.yourcompany.com/track',
  enableAPITracking: true
});
```

---

## Core Features

### 1. Fetch Published Forms

Retrieve a published form using the project key, Form ID, and environment.

```typescript
const form = await sdk.getForm(
  stackKey: string,    // The project key from the form's project connection
  formId: string,      // Form unique identifier
  environment: string  // 'production', 'development', etc.
);
```

> The first argument is positional and takes the form's project key. The SDK source
> still names the parameter `stackKey`; only the name is stale, not the value it expects.

#### Example

```typescript
try {
  const form = await sdk.getForm(
    'proj-1a2b3c4d5e',
    'form-contact-us',
    'production'
  );

  if (form) {
    console.log('Form Title:', form.form.title);
    console.log('Description:', form.form.description);
    console.log('Pages:', form.pages.length);
    console.log('Analytics Enabled:', form.form.analytics);
    console.log('Advanced Analytics:', form.form.advanced_analytics);
    
    // Access form fields
    form.pages.forEach((page, pageIndex) => {
      console.log(`Page ${pageIndex + 1}:`, page.title);
      page.components.forEach(field => {
        console.log(`  - ${field.label} (${field.type})`);
      });
    });
  } else {
    console.log('Form not found or not published');
  }
} catch (error) {
  console.error('Error fetching form:', error.message);
}
```

#### Return Type

```typescript
interface PublishedFormResponse {
  uid: string;
  form: {
    uid: string;
    title: string;
    description: string;
    type: 'single' | 'multiple';
    analytics: boolean;
    advanced_analytics: boolean;
  };
  project: {
    project_name: string;
    project_key: string;
    access_token: string;
    region: string;
  };
  pages: Page[];
  environment_uid: string;
  created_at: string;
}
```

> The service returns the project connection under `project`. The SDK's bundled
> `PublishedFormResponse` type still declares this object as `stack: StackInfo`, so
> TypeScript consumers may need a cast until the SDK types are regenerated.

### 2. Submit Form Data

Submit user-filled form data with automatic analytics tracking.

```typescript
const result = await sdk.submitForm(
  formId: string,
  submissionData: Record<string, any>
);
```

#### Example

```typescript
const formData = {
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane.smith@example.com',
  phone: '+1 555-123-4567',
  message: 'I would like more information about your services',
  newsletter: true
};

try {
  const result = await sdk.submitForm('form-contact-us', formData);
  
  if (result.success) {
    console.log('✅ Form submitted successfully!');
    console.log('Submission ID:', result.submissionId);
    console.log('Completion Time:', result.data?.completionTime, 'seconds');
    console.log('User ID:', result.data?.userId);
    
    // Show success message to user
    alert('Thank you for your submission!');
  } else {
    console.error('❌ Submission failed:', result.message);
  }
} catch (error) {
  console.error('Error submitting form:', error);
}
```

#### What Happens Behind the Scenes

When you call `submitForm()`, the SDK automatically:

1. **Calculates completion time** - Time from form render to submission
2. **Fetches user IP address** - For user identification and tracking
3. **Adds timestamp** - ISO 8601 format timestamp
4. **Sends to analytics endpoint** - Submits to `/api/submissions/submit`
5. **Returns structured response** - With success status and submission ID

### 3. Process Form with Features

Enhance form data with analytics tracking, styling, and render metadata.

```typescript
const enhancedForm = sdk.processForm(
  formData: FormData,
  config?: FormProcessorConfig
);
```

#### Example

```typescript
// Fetch raw form data
const rawForm = await sdk.getForm('project-key', 'form-id', 'production');

// Process with all features
const enhancedForm = sdk.processForm(rawForm, {
  enableAnalytics: true,     // Add field tracking handlers
  enableStyling: true,        // Add CSS classes and inline styles
  theme: {
    variant: 'modern',        // Theme variant
    prefix: 'myapp-'         // CSS class prefix
  }
});

// Now the form has enhanced features
enhancedForm.pages.forEach(page => {
  page.components.forEach(field => {
    // Analytics handlers attached
    console.log('Has focus handler:', !!field.onFocus);
    console.log('Has blur handler:', !!field.onBlur);
    console.log('Has change handler:', !!field.onChange);
    
    // CSS classes added
    console.log('Container class:', field.cssClasses?.container);
    console.log('Input class:', field.cssClasses?.input);
    console.log('Label class:', field.cssClasses?.label);
    
    // Render metadata available
    console.log('HTML tag:', field.renderMetadata?.htmlTag);
    console.log('Should render:', field.renderMetadata?.shouldRender);
  });
});
```

#### Configuration Options

```typescript
interface FormProcessorConfig {
  enableAnalytics?: boolean;     // Default: true if form.advanced_analytics = true
  enableStyling?: boolean;       // Default: true
  theme?: ThemeConfig;           // Default: { variant: 'default' }
}

interface ThemeConfig {
  variant?: 'default' | 'modern' | 'minimal' | 'material';
  prefix?: string;               // CSS class prefix
  customClasses?: Partial<Record<string, ComponentStyles>>;
}
```

### 4. Set Default Theme

Set a default theme that applies to all subsequent `processForm()` calls.

```typescript
sdk.setTheme(theme: ThemeConfig);
```

#### Example

```typescript
// Set once
sdk.setTheme({
  variant: 'material',
  prefix: 'form-'
});

// All processed forms will use this theme
const form1 = sdk.processForm(formData1);
const form2 = sdk.processForm(formData2);
const form3 = sdk.processForm(formData3);

// Override for specific form
const specialForm = sdk.processForm(formData4, {
  theme: { variant: 'minimal' }  // Overrides default
});
```

---

## Analytics Features

The SDK provides two levels of analytics tracking:

### Analytics Comparison

| Feature | Basic Analytics | Advanced Analytics |
|---------|----------------|-------------------|
| **Activation** | `form.analytics = true` | `form.advanced_analytics = true` |
| **Form submissions** | ✅ | ✅ |
| **Completion time** | ✅ | ✅ |
| **User tracking (IP)** | ✅ | ✅ |
| **Timestamp** | ✅ | ✅ |
| **Field focus events** | ❌ | ✅ |
| **Field blur events** | ❌ | ✅ |
| **Field change events** | ❌ | ✅ |
| **Real-time tracking** | ❌ | ✅ |
| **Setup complexity** | Simple | Moderate |

### Basic Analytics (Form-Level Tracking)

Basic analytics automatically tracks form submissions with metadata.

#### What Gets Tracked

- ✅ **Form completion time** - How long the user took to fill the form
- ✅ **User identification** - User's IP address
- ✅ **Submission timestamp** - When the form was submitted
- ✅ **All form data** - Complete field values

#### How to Use

```typescript
import { FormBuilderSDK, startFormTimer } from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

// 1. Fetch form (check if analytics is enabled)
const form = await sdk.getForm('project-key', 'form-id', 'production');

if (form.form.analytics) {
  console.log('✅ Basic analytics enabled');
}

// 2. Start timer when form is displayed
startFormTimer();

// 3. Render form to user
// ... your rendering logic ...

// 4. Submit - SDK handles everything automatically
const result = await sdk.submitForm(form.form.uid, {
  firstName: 'John',
  email: 'john@example.com'
});

console.log('Completion time:', result.data?.completionTime, 'seconds');
console.log('User ID:', result.data?.userId);
```

#### Analytics Timer Functions

```typescript
import { 
  startFormTimer, 
  getFormCompletionTime, 
  resetFormTimer 
} from '@pandikumakennady/form-builder-sdk';

// Start timer
startFormTimer();
console.log('⏱️ Timer started');

// Get current completion time (doesn't stop timer)
const currentTime = getFormCompletionTime();
console.log('Time elapsed:', currentTime, 'seconds');

// Reset timer (for multi-page forms or retries)
resetFormTimer();
console.log('Timer reset');
```

#### Submission Data Structure

```typescript
{
  formId: 'form-contact-us',
  formTitle: 'Contact Us Form',
  submittedData: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com'
  },
  timestamp: '2025-11-12T14:30:00.000Z',
  userId: '192.168.1.100',        // User's IP address
  completionTime: 45               // Seconds to complete
}
```

---

## Advanced Analytics

Advanced analytics provides **real-time, field-level tracking** of user interactions.

### What Gets Tracked

| Event Type | When It Fires | Data Captured |
|------------|---------------|---------------|
| **Focus** | User clicks/tabs into field | Field ID, Label, Timestamp |
| **Blur** | User leaves/exits field | Field ID, Label, Timestamp |
| **Change** | User modifies field value | Field ID, Label, New Value, Timestamp |

### Tracked Field Types

- Text Input
- Email
- Password
- Number
- Phone
- URL
- Textarea
- Checkbox

### Setup

```typescript
import { 
  FormBuilderSDK, 
  configureAnalytics,
  startFormTimer 
} from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

// 1. Configure analytics endpoint
configureAnalytics({
  apiEndpoint: 'http://localhost:4000/api/analytics/track',
  enableAPITracking: true
});

// 2. Fetch form
const form = await sdk.getForm('project-key', 'form-id', 'production');

// 3. Check if advanced analytics is enabled
if (form.form.advanced_analytics) {
  console.log('✅ Advanced analytics enabled');
  
  // 4. Process form with analytics
  const trackedForm = sdk.processForm(form, {
    enableAnalytics: true,
    enableStyling: true
  });
  
  // 5. Start timer
  startFormTimer();
  
  // 6. Render form with handlers attached
  // Each field now has onFocus, onBlur, onChange handlers
  renderForm(trackedForm);
}
```

### Using Analytics Handlers

```typescript
// After processing, each field has analytics handlers
const firstPage = trackedForm.pages[0];

firstPage.components.forEach(field => {
  if (field.onFocus) {
    console.log(`✅ ${field.label} has focus tracking`);
  }
  
  if (field.onBlur) {
    console.log(`✅ ${field.label} has blur tracking`);
  }
  
  if (field.onChange) {
    console.log(`✅ ${field.label} has change tracking`);
  }
});
```

### Analytics Event Structure

#### Focus Event

```json
{
  "event": "field_focus",
  "fieldId": "email",
  "fieldLabel": "Email Address",
  "formId": "form-contact-us",
  "timestamp": "2025-11-12T14:25:30.123Z"
}
```

#### Change Event

```json
{
  "event": "field_change",
  "fieldId": "email",
  "fieldLabel": "Email Address",
  "value": "user@example.com",
  "formId": "form-contact-us",
  "timestamp": "2025-11-12T14:25:35.456Z"
}
```

#### Blur Event

```json
{
  "event": "field_blur",
  "fieldId": "email",
  "fieldLabel": "Email Address",
  "formId": "form-contact-us",
  "timestamp": "2025-11-12T14:25:40.789Z"
}
```

### Working with Analytics Data

```typescript
import { analyticsSDK } from '@pandikumakennady/form-builder-sdk';

// Get all tracked analytics data
const analyticsData = analyticsSDK.getAnalyticsData();
console.log('Tracked events:', analyticsData);

// Export analytics as JSON
const report = analyticsSDK.exportAnalytics();
console.log('Analytics Report:');
console.log(report);

// Clear analytics data (e.g., after submission)
analyticsSDK.clearAnalyticsData();
console.log('Analytics data cleared');
```

### Advanced Analytics Output Example

```json
[
  {
    "key": "email_lastFocus",
    "event": "field_focus",
    "fieldId": "email",
    "fieldLabel": "Email Address",
    "formId": "form-contact-us",
    "timestamp": "2025-11-12T14:25:30.123Z"
  },
  {
    "key": "email_lastChange",
    "event": "field_change",
    "fieldId": "email",
    "fieldLabel": "Email Address",
    "value": "user@example.com",
    "formId": "form-contact-us",
    "timestamp": "2025-11-12T14:25:35.456Z"
  },
  {
    "key": "email_lastBlur",
    "event": "field_blur",
    "fieldId": "email",
    "fieldLabel": "Email Address",
    "formId": "form-contact-us",
    "timestamp": "2025-11-12T14:25:40.789Z"
  }
]
```

---

## Core SDK Features Explained

### 1. FormBuilderSDK - Getting Template Data

The `FormBuilderSDK` class is the main entry point for retrieving published form templates from the backend.

#### What is Template Data?

Template data is the structured JSON representation of your form that includes:
- Form metadata (title, description, type)
- Pages and their components
- Field configurations (labels, types, validation rules)
- Conditional logic
- Analytics settings

#### How to Get Template Data

```typescript
import { FormBuilderSDK } from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

// Fetch form template
const formTemplate = await sdk.getForm(
  'proj-1a2b3c4d5e',      // Project key
  'form-contact-us',      // Form UID
  'production'            // Environment
);
```

#### Template Data Structure

```typescript
{
  uid: "pub-abc123",
  form: {
    uid: "form-contact-us",
    title: "Contact Us Form",
    description: "Get in touch with our team",
    type: "single",
    analytics: true,
    advanced_analytics: true
  },
  project: {
    project_name: "My Application",
    project_key: "proj-1a2b3c4d5e",
    access_token: "tok-xxxxxxxx",
    region: "us"
  },
  pages: [
    {
      id: "page-1",
      title: "Contact Information",
      components: [
        {
          id: "firstName",
          label: "First Name",
          htmlElement: "input",
          type: "text",
          required: true,
          placeholder: "Enter your first name",
          validationRegex: "^[a-zA-Z]+$",
          helpText: "Only letters allowed",
          errorText: "Invalid name format"
        },
        {
          id: "email",
          label: "Email Address",
          htmlElement: "input",
          type: "email",
          required: true,
          placeholder: "your.email@example.com"
        },
        {
          id: "message",
          label: "Message",
          htmlElement: "textarea",
          type: "textarea",
          rows: 5,
          placeholder: "Type your message here..."
        }
      ]
    }
  ],
  environment_uid: "env-prod-123",
  created_at: "2025-11-10T08:30:00.000Z"
}
```

#### Complete Example: Fetching and Using Template Data

```typescript
import { FormBuilderSDK } from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

async function displayFormTemplate() {
  try {
    // Get template data
    const template = await sdk.getForm(
      'proj-1a2b3c4d5e',
      'form-registration',
      'production'
    );

    if (!template) {
      console.error('Template not found');
      return;
    }

    console.log('📋 Form Template Loaded');
    console.log('═══════════════════════════════════');
    console.log(`Title: ${template.form.title}`);
    console.log(`Description: ${template.form.description}`);
    console.log(`Type: ${template.form.type}`);
    console.log(`Analytics: ${template.form.analytics ? '✅' : '❌'}`);
    console.log(`Advanced Analytics: ${template.form.advanced_analytics ? '✅' : '❌'}`);
    console.log(`Total Pages: ${template.pages.length}`);
    
    // Iterate through pages and components
    template.pages.forEach((page, pageIdx) => {
      console.log(`\n📄 Page ${pageIdx + 1}: ${page.title}`);
      console.log(`   Components: ${page.components.length}`);
      
      page.components.forEach((component, compIdx) => {
        console.log(`   ${compIdx + 1}. ${component.label}`);
        console.log(`      - Type: ${component.type || component.htmlElement}`);
        console.log(`      - Required: ${component.required ? 'Yes' : 'No'}`);
        if (component.placeholder) {
          console.log(`      - Placeholder: "${component.placeholder}"`);
        }
        if (component.validationRegex) {
          console.log(`      - Validation: ${component.validationRegex}`);
        }
      });
    });

    // Use template data for rendering
    return template;
  } catch (error) {
    console.error('Error fetching template:', error.message);
  }
}

displayFormTemplate();
```

#### Working with Template Data

```typescript
// Example: Extract all required fields
function getRequiredFields(template) {
  const requiredFields = [];
  
  template.pages.forEach(page => {
    page.components.forEach(component => {
      if (component.required) {
        requiredFields.push({
          id: component.id,
          label: component.label,
          type: component.type || component.htmlElement
        });
      }
    });
  });
  
  return requiredFields;
}

// Example: Validate user input against template
function validateAgainstTemplate(template, userData) {
  const errors = [];
  
  template.pages.forEach(page => {
    page.components.forEach(field => {
      // Check required fields
      if (field.required && !userData[field.id]) {
        errors.push(`${field.label} is required`);
      }
      
      // Check validation regex
      if (field.validationRegex && userData[field.id]) {
        const regex = new RegExp(field.validationRegex);
        if (!regex.test(userData[field.id])) {
          errors.push(field.errorText || `Invalid ${field.label}`);
        }
      }
    });
  });
  
  return errors;
}

// Usage
const template = await sdk.getForm('project-key', 'form-id', 'production');
const required = getRequiredFields(template);
console.log('Required fields:', required);

const userData = { firstName: 'John', email: 'john@example.com' };
const validationErrors = validateAgainstTemplate(template, userData);
if (validationErrors.length > 0) {
  console.error('Validation errors:', validationErrors);
}
```

---

### 2. injectTrackers - Adding Advanced Analytics Tracking

The `injectTrackers` function enhances your form template by automatically injecting analytics event handlers into form fields for real-time tracking.

#### What Does injectTrackers Do?

It takes raw template data and adds three event handlers to each trackable field:
- **`onFocus`**: Fires when user focuses on the field
- **`onBlur`**: Fires when user leaves the field  
- **`onChange`**: Fires when user modifies the field value

#### When to Use injectTrackers

Use `injectTrackers` when you want **advanced analytics** (field-level tracking) but don't need styling or other processing features.

```typescript
import { injectTrackers, configureAnalytics } from '@pandikumakennady/form-builder-sdk';

// Configure where to send analytics
configureAnalytics({
  apiEndpoint: 'http://localhost:4000/api/analytics/track',
  enableAPITracking: true
});

// Get template data
const template = await sdk.getForm('project-key', 'form-id', 'production');

// Inject analytics trackers
const trackedForm = injectTrackers(template);

// Now each field has analytics handlers
trackedForm.pages[0].components.forEach(field => {
  console.log(`Field: ${field.label}`);
  console.log(`  Has onFocus: ${!!field.onFocus}`);
  console.log(`  Has onBlur: ${!!field.onBlur}`);
  console.log(`  Has onChange: ${!!field.onChange}`);
});
```

#### Before vs After injectTrackers

**Before (Raw Template):**
```typescript
{
  id: "email",
  label: "Email Address",
  type: "email",
  required: true,
  placeholder: "your.email@example.com"
  // No event handlers
}
```

**After (With Trackers):**
```typescript
{
  id: "email",
  label: "Email Address",
  type: "email",
  required: true,
  placeholder: "your.email@example.com",
  // Event handlers added
  onFocus: function() { /* tracks focus event */ },
  onBlur: function() { /* tracks blur event */ },
  onChange: function(value) { /* tracks change event */ }
}
```

#### Complete Example: Using injectTrackers

```typescript
import { 
  FormBuilderSDK, 
  injectTrackers, 
  configureAnalytics,
  startFormTimer 
} from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

// Configure analytics endpoint
configureAnalytics({
  apiEndpoint: 'http://localhost:4000/api/analytics/track',
  enableAPITracking: true
});

async function setupAdvancedAnalytics() {
  // 1. Get form template
  const template = await sdk.getForm(
    'proj-1a2b3c4d5e',
    'form-survey',
    'production'
  );

  // 2. Check if advanced analytics is enabled for this form
  if (!template.form.advanced_analytics) {
    console.log('⚠️ Advanced analytics not enabled for this form');
    return template; // Return without tracking
  }

  console.log('✅ Advanced analytics enabled');

  // 3. Inject trackers into form
  const trackedForm = injectTrackers(template);

  console.log('\n📊 Analytics Trackers Injected:');
  trackedForm.pages.forEach(page => {
    page.components.forEach(field => {
      if (field.onFocus) {
        console.log(`✓ ${field.label} - tracking enabled`);
      }
    });
  });

  // 4. Start timer for completion time
  startFormTimer();

  return trackedForm;
}

// Render form with analytics
async function renderFormWithAnalytics() {
  const trackedForm = await setupAdvancedAnalytics();

  // Example: Attach handlers to HTML elements
  const emailField = trackedForm.pages[0].components.find(c => c.id === 'email');
  
  const emailInput = document.getElementById('email');
  if (emailInput && emailField) {
    // Attach analytics handlers
    emailInput.addEventListener('focus', () => {
      console.log('User focused on email field');
      emailField.onFocus?.(); // Sends analytics to API
    });

    emailInput.addEventListener('blur', () => {
      console.log('User left email field');
      emailField.onBlur?.(); // Sends analytics to API
    });

    emailInput.addEventListener('input', (e) => {
      const value = (e.target as HTMLInputElement).value;
      console.log('User changed email:', value);
      emailField.onChange?.(value); // Sends analytics to API
    });
  }
}

renderFormWithAnalytics();
```

#### React Example with injectTrackers

```typescript
import React, { useState, useEffect } from 'react';
import { 
  FormBuilderSDK, 
  injectTrackers, 
  configureAnalytics,
  TrackedFormData 
} from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

configureAnalytics({
  apiEndpoint: 'http://localhost:4000/api/analytics/track',
  enableAPITracking: true
});

function AnalyticsForm({ projectKey, formId, environment }) {
  const [form, setForm] = useState<TrackedFormData | null>(null);
  const [values, setValues] = useState({});

  useEffect(() => {
    async function loadForm() {
      const template = await sdk.getForm(projectKey, formId, environment);
      
      // Inject analytics trackers
      const tracked = injectTrackers(template);
      setForm(tracked);
    }
    
    loadForm();
  }, [projectKey, formId, environment]);

  if (!form) return <div>Loading...</div>;

  return (
    <form>
      {form.pages[0].components.map(field => (
        <div key={field.id}>
          <label>{field.label}</label>
          <input
            type={field.type}
            id={field.id}
            // Attach analytics handlers
            onFocus={() => {
              console.log(`📍 Focus: ${field.label}`);
              field.onFocus?.(); // Tracks focus event
            }}
            onBlur={() => {
              console.log(`👋 Blur: ${field.label}`);
              field.onBlur?.(); // Tracks blur event
            }}
            onChange={(e) => {
              const value = e.target.value;
              console.log(`✏️ Change: ${field.label} = ${value}`);
              field.onChange?.(value); // Tracks change event
              setValues({ ...values, [field.id]: value });
            }}
            value={values[field.id] || ''}
          />
        </div>
      ))}
    </form>
  );
}
```

#### What Gets Tracked

When you use `injectTrackers`, these events are automatically sent to your analytics endpoint:

**Focus Event:**
```json
{
  "eventType": "focus",
  "fieldId": "email",
  "fieldLabel": "Email Address",
  "value": null,
  "formId": "form-survey",
  "timestamp": "2025-11-12T14:25:30.123Z"
}
```

**Change Event:**
```json
{
  "eventType": "change",
  "fieldId": "email",
  "fieldLabel": "Email Address",
  "value": "user@example.com",
  "formId": "form-survey",
  "timestamp": "2025-11-12T14:25:35.456Z"
}
```

**Blur Event:**
```json
{
  "eventType": "blur",
  "fieldId": "email",
  "fieldLabel": "Email Address",
  "value": null,
  "formId": "form-survey",
  "timestamp": "2025-11-12T14:25:40.789Z"
}
```

#### injectTrackers vs processForm

| Feature | `injectTrackers()` | `processForm()` |
|---------|-------------------|----------------|
| Analytics tracking | ✅ Yes | ✅ Yes (optional) |
| CSS classes | ❌ No | ✅ Yes |
| Inline styles | ❌ No | ✅ Yes |
| Render metadata | ❌ No | ✅ Yes |
| Theme support | ❌ No | ✅ Yes |
| Use case | Analytics only | Complete processing |

**When to use `injectTrackers`:** When you only need analytics and handle styling yourself.  
**When to use `processForm`:** When you want analytics + styling + rendering metadata in one call.

---

### 3. parseFormToHTML - Converting Template Data to HTML

The `parseFormToHTML` function converts your form template data into a complete HTML string, ready to be injected into the DOM.

#### What Does parseFormToHTML Do?

It takes template data and generates:
- ✅ Complete HTML structure with proper tags
- ✅ Form fields with correct input types
- ✅ Labels, placeholders, and help text
- ✅ Validation attributes (required, pattern)
- ✅ Analytics tracking scripts (if enabled)
- ✅ Phone input country code selectors
- ✅ Button click handlers for redirects and submissions

#### Basic Usage

```typescript
import { parseFormToHTML } from '@pandikumakennady/form-builder-sdk';

// Get template
const template = await sdk.getForm('project-key', 'form-id', 'production');

// Convert to HTML
const htmlString = parseFormToHTML(template);

// Inject into page
document.getElementById('form-container').innerHTML = htmlString;
```

#### Complete Example

```typescript
import { FormBuilderSDK, parseFormToHTML } from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

async function renderFormAsHTML() {
  // 1. Get form template
  const template = await sdk.getForm(
    'proj-1a2b3c4d5e',
    'form-contact-us',
    'production'
  );

  if (!template) {
    console.error('Form not found');
    return;
  }

  console.log('✅ Template loaded:', template.form.title);

  // 2. Convert template to HTML
  const htmlString = parseFormToHTML(template);

  console.log('✅ HTML generated');
  console.log(`   Length: ${htmlString.length} characters`);

  // 3. Inject into DOM
  const container = document.getElementById('form-container');
  if (container) {
    container.innerHTML = htmlString;
    console.log('✅ Form rendered to page');
  }

  // 4. Setup form submission handler
  const form = container.querySelector('form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Collect form data
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      
      // Submit via SDK
      const result = await sdk.submitForm(template.form.uid, data);
      
      if (result.success) {
        alert('Form submitted successfully!');
        console.log('Completion time:', result.data?.completionTime, 'seconds');
      }
    });
  }
}

renderFormAsHTML();
```

#### Example: Template to HTML Output

**Input Template:**
```typescript
{
  form: {
    uid: "form-contact",
    title: "Contact Us",
    analytics: true
  },
  pages: [
    {
      id: "page-1",
      title: "Contact Form",
      components: [
        {
          id: "name",
          label: "Full Name",
          htmlElement: "input",
          type: "text",
          required: true,
          placeholder: "Enter your name"
        },
        {
          id: "email",
          label: "Email",
          htmlElement: "input",
          type: "email",
          required: true,
          placeholder: "your.email@example.com"
        },
        {
          id: "message",
          label: "Message",
          htmlElement: "textarea",
          rows: 5,
          placeholder: "Your message here..."
        }
      ]
    }
  ]
}
```

**Output HTML:**
```html
<div class="form-builder-container">
  <form class="dynamic-form">
    <!-- Name Field -->
    <div class="form-field-container">
      <label for="name" class="form-label">Full Name</label>
      <input 
        type="text" 
        id="name" 
        name="name" 
        placeholder="Enter your name" 
        required 
        class="form-input"
        data-track-analytics="true"
        data-field-label="Full Name"
        data-form-id="form-contact"
      />
    </div>

    <!-- Email Field -->
    <div class="form-field-container">
      <label for="email" class="form-label">Email</label>
      <input 
        type="email" 
        id="email" 
        name="email" 
        placeholder="your.email@example.com" 
        required 
        class="form-input"
        data-track-analytics="true"
        data-field-label="Email"
        data-form-id="form-contact"
      />
    </div>

    <!-- Message Field -->
    <div class="form-field-container">
      <label for="message" class="form-label">Message</label>
      <textarea 
        id="message" 
        name="message" 
        rows="5" 
        placeholder="Your message here..." 
        class="form-textarea"
        data-track-analytics="true"
        data-field-label="Message"
        data-form-id="form-contact"
      ></textarea>
    </div>
  </form>
  
  <!-- Analytics tracking scripts auto-injected -->
  <script>
    // Field analytics initialization
    // Phone input handlers (if phone fields exist)
    // Form submission tracking
  </script>
</div>
```

#### Advanced: Parsing with Pre-filled Values

```typescript
import { parseFormToHTML } from '@pandikumakennady/form-builder-sdk';

// Pre-filled form values (e.g., from saved draft or user profile)
const existingValues = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  country: 'United States'
};

// Generate HTML with pre-filled values
const htmlString = parseFormToHTML(
  template,
  existingValues  // Values parameter
);

// Fields will be pre-populated with these values
document.getElementById('form-container').innerHTML = htmlString;
```

#### Advanced: Custom CSS Classes

```typescript
import { parseFormToHTML } from '@pandikumakennady/form-builder-sdk';

// Custom CSS class mappings
const customClasses = {
  container: 'my-form-wrapper',
  label: 'my-label',
  input: 'my-input',
  textarea: 'my-textarea',
  button: 'my-button'
};

// Generate HTML with custom classes
const htmlString = parseFormToHTML(
  template,
  {},              // No pre-filled values
  customClasses    // Custom CSS classes
);

document.getElementById('form-container').innerHTML = htmlString;
```

#### Complete Real-World Example

```typescript
import { FormBuilderSDK, parseFormToHTML } from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

class DynamicFormRenderer {
  private template: any;
  private containerId: string;

  constructor(containerId: string) {
    this.containerId = containerId;
  }

  async load(projectKey: string, formId: string, environment: string) {
    // Fetch template
    this.template = await sdk.getForm(projectKey, formId, environment);
    
    if (!this.template) {
      throw new Error('Form not found');
    }

    console.log(`📋 Loaded: ${this.template.form.title}`);
  }

  render(prefilledValues = {}, customClasses = {}) {
    if (!this.template) {
      throw new Error('Template not loaded. Call load() first.');
    }

    // Convert template to HTML
    const html = parseFormToHTML(
      this.template,
      prefilledValues,
      customClasses
    );

    // Inject into container
    const container = document.getElementById(this.containerId);
    if (!container) {
      throw new Error(`Container #${this.containerId} not found`);
    }

    container.innerHTML = html;
    console.log('✅ Form rendered');

    // Setup event listeners
    this.setupEventListeners();
  }

  private setupEventListeners() {
    const container = document.getElementById(this.containerId);
    const form = container?.querySelector('form');

    if (!form) return;

    // Form submission
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.handleSubmit(form);
    });

    // Real-time validation
    const inputs = form.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
      input.addEventListener('blur', () => {
        this.validateField(input as HTMLInputElement);
      });
    });
  }

  private async handleSubmit(form: HTMLFormElement) {
    console.log('📤 Submitting form...');

    // Collect form data
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // Validate
    if (!this.validateForm(data)) {
      alert('Please fix validation errors');
      return;
    }

    // Submit
    try {
      const result = await sdk.submitForm(this.template.form.uid, data);

      if (result.success) {
        console.log('✅ Submitted successfully');
        console.log(`⏱️  Completed in ${result.data?.completionTime}s`);
        
        // Show success message
        this.showSuccessMessage();
      } else {
        console.error('❌ Submission failed:', result.message);
        alert('Submission failed. Please try again.');
      }
    } catch (error) {
      console.error('❌ Error:', error);
      alert('An error occurred. Please try again.');
    }
  }

  private validateField(input: HTMLInputElement) {
    const component = this.findComponent(input.id);
    if (!component) return true;

    let isValid = true;
    let errorMessage = '';

    // Check required
    if (component.required && !input.value.trim()) {
      isValid = false;
      errorMessage = `${component.label} is required`;
    }

    // Check validation regex
    if (isValid && component.validationRegex && input.value) {
      const regex = new RegExp(component.validationRegex);
      if (!regex.test(input.value)) {
        isValid = false;
        errorMessage = component.errorText || `Invalid ${component.label}`;
      }
    }

    // Show/hide error
    const errorDiv = document.getElementById(`${input.id}-error`);
    if (errorDiv) {
      if (!isValid) {
        errorDiv.textContent = errorMessage;
        errorDiv.style.display = 'block';
        input.classList.add('error');
      } else {
        errorDiv.style.display = 'none';
        input.classList.remove('error');
      }
    }

    return isValid;
  }

  private validateForm(data: Record<string, any>): boolean {
    let isValid = true;

    this.template.pages.forEach(page => {
      page.components.forEach(component => {
        const input = document.getElementById(component.id) as HTMLInputElement;
        if (input) {
          const fieldValid = this.validateField(input);
          if (!fieldValid) isValid = false;
        }
      });
    });

    return isValid;
  }

  private findComponent(id: string) {
    for (const page of this.template.pages) {
      const component = page.components.find(c => c.id === id);
      if (component) return component;
    }
    return null;
  }

  private showSuccessMessage() {
    const container = document.getElementById(this.containerId);
    if (container) {
      container.innerHTML = `
        <div class="success-message">
          <h2>✅ Thank You!</h2>
          <p>Your form has been submitted successfully.</p>
        </div>
      `;
    }
  }
}

// Usage
const renderer = new DynamicFormRenderer('form-container');

// Load and render form
await renderer.load('proj-1a2b3c4d5e', 'form-contact', 'production');

// Render with pre-filled values
renderer.render({
  firstName: 'Jane',
  email: 'jane@example.com'
});
```

#### What parseFormToHTML Automatically Handles

✅ **Analytics Tracking**
- Automatically injects analytics scripts if `form.analytics = true`
- Adds data attributes for field tracking
- Includes form submission tracking

✅ **Phone Input Fields**
- Generates country code dropdowns
- Creates hidden fields for full phone numbers
- Injects phone input handling scripts

✅ **Validation**
- Adds `required` attributes
- Includes `pattern` attributes for regex validation
- Generates error message placeholders

✅ **Button Actions**
- Analytics submission (`submitToAnalytics: true`)
- URL redirects (`redirectUrl` property)
- Custom onclick handlers

✅ **Form Timer**
- Automatically starts completion time tracking
- Timer data used when form is submitted

---

## Styling & Theming

The SDK provides built-in styling support with customizable themes.

### Theme Variants

| Variant | Description | Best For |
|---------|-------------|----------|
| `default` | Simple, clean styling | General purpose |
| `modern` | Contemporary design | Modern web apps |
| `minimal` | Bare minimum styling | Custom designs |
| `material` | Material Design inspired | Material UI apps |

### Applying Themes

```typescript
// Option 1: Set default theme
sdk.setTheme({ variant: 'modern' });

// Option 2: Apply to specific form
const styledForm = sdk.processForm(formData, {
  enableStyling: true,
  theme: { variant: 'material' }
});

// Option 3: Initialize with theme
const sdk = new FormBuilderSDK(undefined, {
  variant: 'modern',
  prefix: 'app-'
});
```

### Custom CSS Classes

```typescript
const customTheme = {
  variant: 'modern',
  prefix: 'myform-',
  customClasses: {
    'text-input': {
      container: 'custom-text-wrapper',
      label: 'custom-text-label',
      input: 'custom-text-input',
      error: 'custom-error-message',
      helper: 'custom-helper-text'
    },
    'email': {
      container: 'email-wrapper',
      input: 'email-input-field'
    }
  }
};

const styledForm = sdk.processForm(formData, {
  enableStyling: true,
  theme: customTheme
});
```

### Accessing Style Information

```typescript
const enhancedForm = sdk.processForm(formData, {
  enableStyling: true,
  theme: { variant: 'modern' }
});

enhancedForm.pages[0].components.forEach(field => {
  // CSS Classes
  console.log('Container class:', field.cssClasses?.container);
  console.log('Label class:', field.cssClasses?.label);
  console.log('Input class:', field.cssClasses?.input);
  
  // Inline Styles
  console.log('Input styles:', field.inlineStyles?.input);
  
  // Example output:
  // Container class: "modern-text-input-container"
  // Label class: "modern-label"
  // Input class: "modern-input modern-text-input"
});
```

---

## Complete Examples

### Example 1: Simple Contact Form

```typescript
import { FormBuilderSDK, startFormTimer } from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

async function simpleContactForm() {
  try {
    // Fetch form
    const form = await sdk.getForm(
      'proj-1a2b3c4d5e',
      'form-contact-us',
      'production'
    );
    
    if (!form) {
      console.error('Form not found');
      return;
    }
    
    console.log('✅ Form loaded:', form.form.title);
    
    // Start analytics timer
    startFormTimer();
    
    // Simulate user filling form
    const userData = {
      firstName: 'Alice',
      lastName: 'Johnson',
      email: 'alice@example.com',
      phone: '+1 555-987-6543',
      message: 'I would like to schedule a demo'
    };
    
    // Submit form
    const result = await sdk.submitForm(form.form.uid, userData);
    
    if (result.success) {
      console.log('✅ Form submitted successfully!');
      console.log('📊 Completion time:', result.data?.completionTime, 'seconds');
      console.log('🆔 Submission ID:', result.submissionId);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

simpleContactForm();
```

### Example 2: Form with Advanced Analytics

```typescript
import {
  FormBuilderSDK,
  configureAnalytics,
  analyticsSDK,
  startFormTimer
} from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

// Configure analytics
configureAnalytics({
  apiEndpoint: 'http://localhost:4000/api/analytics/track',
  enableAPITracking: true
});

async function advancedAnalyticsExample() {
  // Fetch form
  const form = await sdk.getForm(
    'proj-1a2b3c4d5e',
    'form-survey',
    'production'
  );
  
  // Check if advanced analytics is enabled
  if (!form.form.advanced_analytics) {
    console.log('⚠️ Advanced analytics not enabled');
    return;
  }
  
  console.log('✅ Advanced analytics enabled');
  
  // Process form with analytics
  const trackedForm = sdk.processForm(form, {
    enableAnalytics: true,
    enableStyling: true,
    theme: { variant: 'modern' }
  });
  
  // Start timer
  startFormTimer();
  
  // Simulate user interaction
  console.log('\n📝 Simulating user interaction...\n');
  
  const firstPage = trackedForm.pages[0];
  
  for (const field of firstPage.components) {
    if (field.onFocus) {
      console.log(`👆 User focused on: ${field.label}`);
      field.onFocus();
      
      // Simulate typing delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (field.onChange) {
        const testValue = `value-for-${field.id}`;
        console.log(`⌨️  User entered: "${testValue}"`);
        field.onChange(testValue);
      }
      
      // Simulate moving to next field
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (field.onBlur) {
        console.log(`👋 User left: ${field.label}\n`);
        field.onBlur();
      }
    }
  }
  
  // Export analytics report
  console.log('📊 Analytics Report:');
  const report = analyticsSDK.exportAnalytics();
  console.log(report);
  
  // Submit form
  const submissionData = {
    firstName: 'Bob',
    email: 'bob@example.com',
    feedback: 'Great product!'
  };
  
  const result = await sdk.submitForm(form.form.uid, submissionData);
  console.log('\n✅ Form submitted:', result.success);
  console.log('⏱️  Completion time:', result.data?.completionTime, 'seconds');
  
  // Clear analytics for next form
  analyticsSDK.clearAnalyticsData();
}

advancedAnalyticsExample();
```

### Example 3: React Component

```typescript
import React, { useState, useEffect } from 'react';
import {
  FormBuilderSDK,
  configureAnalytics,
  startFormTimer,
  TrackedFormData,
  TrackedComponent
} from '@pandikumakennady/form-builder-sdk';

// Initialize SDK
const sdk = new FormBuilderSDK();

// Configure analytics
configureAnalytics({
  apiEndpoint: 'http://localhost:4000/api/analytics/track',
  enableAPITracking: true
});

interface DynamicFormProps {
  projectKey: string;
  formId: string;
  environment: string;
  onSuccess?: (submissionId: string) => void;
}

function DynamicForm({ projectKey, formId, environment, onSuccess }: DynamicFormProps) {
  const [form, setForm] = useState<TrackedFormData | null>(null);
  const [values, setValues] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load form on mount
  useEffect(() => {
    async function loadForm() {
      try {
        setLoading(true);
        
        // Fetch form
        const formData = await sdk.getForm(projectKey, formId, environment);
        
        if (!formData) {
          setError('Form not found');
          return;
        }
        
        // Process with all features
        const enhanced = sdk.processForm(formData, {
          enableAnalytics: true,
          enableStyling: true,
          theme: { variant: 'modern', prefix: 'form-' }
        });
        
        setForm(enhanced);
        
        // Start analytics timer
        startFormTimer();
      } catch (err: any) {
        setError(err.message || 'Failed to load form');
      } finally {
        setLoading(false);
      }
    }
    
    loadForm();
  }, [projectKey, formId, environment]);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form) return;
    
    try {
      setSubmitting(true);
      
      const result = await sdk.submitForm(form.form.uid, values);
      
      if (result.success) {
        setSubmitted(true);
        console.log('✅ Submitted in', result.data?.completionTime, 'seconds');
        onSuccess?.(result.submissionId || '');
      } else {
        setError(result.message || 'Submission failed');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit form');
    } finally {
      setSubmitting(false);
    }
  };

  // Render field
  const renderField = (field: TrackedComponent) => {
    const handleFieldChange = (value: any) => {
      // Call analytics handler
      field.onChange?.(value);
      
      // Update form values
      setValues(prev => ({ ...prev, [field.id]: value }));
    };

    return (
      <div key={field.id} className={field.cssClasses?.container}>
        <label htmlFor={field.id} className={field.cssClasses?.label}>
          {field.label}
          {field.required && <span className="required">*</span>}
        </label>
        
        {field.renderMetadata?.renderStrategy === 'textarea' ? (
          <textarea
            id={field.id}
            name={field.id}
            placeholder={field.placeholder}
            required={field.required}
            rows={field.rows || 4}
            className={field.cssClasses?.input}
            style={field.inlineStyles?.input}
            onFocus={() => field.onFocus?.()}
            onBlur={() => field.onBlur?.()}
            onChange={(e) => handleFieldChange(e.target.value)}
            value={values[field.id] || ''}
          />
        ) : (
          <input
            type={field.type || 'text'}
            id={field.id}
            name={field.id}
            placeholder={field.placeholder}
            required={field.required}
            className={field.cssClasses?.input}
            style={field.inlineStyles?.input}
            onFocus={() => field.onFocus?.()}
            onBlur={() => field.onBlur?.()}
            onChange={(e) => handleFieldChange(e.target.value)}
            value={values[field.id] || ''}
          />
        )}
        
        {field.helpText && (
          <small className={field.cssClasses?.helper}>
            {field.helpText}
          </small>
        )}
        
        {field.errorText && values[field.id] && (
          <span className={field.cssClasses?.error}>
            {field.errorText}
          </span>
        )}
      </div>
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="form-loading">
        <p>Loading form...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="form-error">
        <p>Error: {error}</p>
      </div>
    );
  }

  // No form
  if (!form) {
    return (
      <div className="form-error">
        <p>Form not found</p>
      </div>
    );
  }

  // Success state
  if (submitted) {
    return (
      <div className="form-success">
        <h2>✅ Thank You!</h2>
        <p>Your form has been submitted successfully.</p>
      </div>
    );
  }

  // Render form
  return (
    <div className="dynamic-form-wrapper">
      <h1>{form.form.title}</h1>
      {form.form.description && <p>{form.form.description}</p>}
      
      <form onSubmit={handleSubmit} className="dynamic-form">
        {form.pages.map((page, pageIndex) => (
          <div key={pageIndex} className="form-page">
            <h2>{page.title}</h2>
            {page.components.map(field => renderField(field))}
          </div>
        ))}
        
        <button 
          type="submit" 
          disabled={submitting}
          className="submit-button"
        >
          {submitting ? 'Submitting...' : 'Submit Form'}
        </button>
      </form>
    </div>
  );
}

export default DynamicForm;
```

### Example 4: Vue Component

```vue
<template>
  <div class="dynamic-form-wrapper">
    <div v-if="loading">Loading form...</div>
    <div v-else-if="error">Error: {{ error }}</div>
    <div v-else-if="submitted">
      <h2>✅ Thank You!</h2>
      <p>Your form has been submitted successfully.</p>
    </div>
    <div v-else-if="form">
      <h1>{{ form.form.title }}</h1>
      <p v-if="form.form.description">{{ form.form.description }}</p>
      
      <form @submit.prevent="handleSubmit">
        <div v-for="page in form.pages" :key="page.id" class="form-page">
          <h2>{{ page.title }}</h2>
          
          <div
            v-for="field in page.components"
            :key="field.id"
            :class="field.cssClasses?.container"
          >
            <label :for="field.id" :class="field.cssClasses?.label">
              {{ field.label }}
              <span v-if="field.required">*</span>
            </label>
            
            <textarea
              v-if="field.renderMetadata?.renderStrategy === 'textarea'"
              :id="field.id"
              :name="field.id"
              :placeholder="field.placeholder"
              :required="field.required"
              :rows="field.rows || 4"
              :class="field.cssClasses?.input"
              :style="field.inlineStyles?.input"
              v-model="values[field.id]"
              @focus="field.onFocus?.()"
              @blur="field.onBlur?.()"
              @input="field.onChange?.($event.target.value)"
            />
            
            <input
              v-else
              :type="field.type || 'text'"
              :id="field.id"
              :name="field.id"
              :placeholder="field.placeholder"
              :required="field.required"
              :class="field.cssClasses?.input"
              :style="field.inlineStyles?.input"
              v-model="values[field.id]"
              @focus="field.onFocus?.()"
              @blur="field.onBlur?.()"
              @input="field.onChange?.($event.target.value)"
            />
            
            <small v-if="field.helpText" :class="field.cssClasses?.helper">
              {{ field.helpText }}
            </small>
          </div>
        </div>
        
        <button type="submit" :disabled="submitting">
          {{ submitting ? 'Submitting...' : 'Submit Form' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import {
  FormBuilderSDK,
  configureAnalytics,
  startFormTimer
} from '@pandikumakennady/form-builder-sdk';

export default {
  name: 'DynamicForm',
  props: {
    projectKey: String,
    formId: String,
    environment: String
  },
  setup(props) {
    const sdk = new FormBuilderSDK();
    
    configureAnalytics({
      apiEndpoint: 'http://localhost:4000/api/analytics/track',
      enableAPITracking: true
    });
    
    const form = ref(null);
    const values = ref({});
    const loading = ref(true);
    const submitting = ref(false);
    const submitted = ref(false);
    const error = ref(null);
    
    onMounted(async () => {
      try {
        const formData = await sdk.getForm(
          props.projectKey,
          props.formId,
          props.environment
        );
        
        if (formData) {
          form.value = sdk.processForm(formData, {
            enableAnalytics: true,
            enableStyling: true,
            theme: { variant: 'modern' }
          });
          
          startFormTimer();
        } else {
          error.value = 'Form not found';
        }
      } catch (err) {
        error.value = err.message;
      } finally {
        loading.value = false;
      }
    });
    
    const handleSubmit = async () => {
      try {
        submitting.value = true;
        
        const result = await sdk.submitForm(
          form.value.form.uid,
          values.value
        );
        
        if (result.success) {
          submitted.value = true;
        } else {
          error.value = result.message;
        }
      } catch (err) {
        error.value = err.message;
      } finally {
        submitting.value = false;
      }
    };
    
    return {
      form,
      values,
      loading,
      submitting,
      submitted,
      error,
      handleSubmit
    };
  }
};
</script>
```

---

## Error Handling

The SDK provides comprehensive error types for better error management.

### Error Types

```typescript
import {
  ValidationError,
  AuthenticationError,
  NotFoundError,
  NetworkError,
  ServerError,
  APIError
} from '@pandikumakennady/form-builder-sdk';
```

### Error Hierarchy

```
FormBuilderSDKError (base class)
├── ValidationError      - Invalid input data
├── AuthenticationError  - Auth/permission issues
├── NotFoundError       - Resource not found
├── NetworkError        - Network/connection issues
├── ServerError         - Server-side errors (5xx)
└── APIError            - Generic API errors
```

### Comprehensive Error Handling

```typescript
import { 
  FormBuilderSDK, 
  ValidationError,
  NotFoundError,
  NetworkError,
  ServerError,
  AuthenticationError
} from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

async function fetchFormWithErrorHandling() {
  try {
    const form = await sdk.getForm('project-key', 'form-id', 'production');
    return form;
  } catch (error) {
    if (error instanceof ValidationError) {
      console.error('❌ Validation Error');
      console.error('Message:', error.message);
      console.error('Field:', error.field);
      // Example: "Stack API key is required" (field: "stackKey") - the SDK's
      // wording for a missing project key
      
    } else if (error instanceof NotFoundError) {
      console.error('❌ Not Found');
      console.error('Message:', error.message);
      console.error('Status:', error.statusCode);
      // Example: Form doesn't exist or isn't published
      
    } else if (error instanceof NetworkError) {
      console.error('❌ Network Error');
      console.error('Message:', error.message);
      // Example: No internet connection
      // Suggestion: Retry or check connection
      
    } else if (error instanceof AuthenticationError) {
      console.error('❌ Authentication Error');
      console.error('Message:', error.message);
      console.error('Status:', error.statusCode);
      // Example: Invalid API key or insufficient permissions
      
    } else if (error instanceof ServerError) {
      console.error('❌ Server Error');
      console.error('Message:', error.message);
      console.error('Status:', error.statusCode);
      // Example: Backend service is down
      // Suggestion: Try again later
      
    } else {
      console.error('❌ Unknown Error');
      console.error(error);
    }
  }
}
```

### Error Properties

```typescript
// All SDK errors have these properties
interface FormBuilderSDKError {
  name: string;           // Error type name
  message: string;        // Human-readable message
  timestamp: Date;        // When error occurred
  originalError?: any;    // Original error if wrapped
}

// API errors also have
interface APIError extends FormBuilderSDKError {
  statusCode?: number;    // HTTP status code
}

// Validation errors also have
interface ValidationError extends FormBuilderSDKError {
  field?: string;         // Which field failed validation
}
```

### Common Error Messages

| Error Type | Message | Cause | Solution |
|------------|---------|-------|----------|
| `ValidationError` | "Stack API key is required" | Missing project key (the SDK names this parameter `stackKey`) | Provide the form's project key |
| `ValidationError` | "Form ID is required" | Missing formId parameter | Provide valid form ID |
| `ValidationError` | "Environment is required" | Missing environment parameter | Provide environment name |
| `NotFoundError` | "Form not found" | Invalid form ID or not published | Check form ID and publish status |
| `NetworkError` | "Network request failed" | No internet connection | Check connectivity |
| `ServerError` | "Internal server error" | Backend service issue | Try again later |

---

## API Reference

### FormBuilderSDK Class

#### Constructor

```typescript
new FormBuilderSDK(baseUrl?: string, theme?: ThemeConfig)
```

**Parameters:**
- `baseUrl` (optional): Custom API base URL for testing/development
- `theme` (optional): Default theme configuration

**Example:**
```typescript
const sdk = new FormBuilderSDK('http://localhost:3000', {
  variant: 'modern',
  prefix: 'app-'
});
```

#### Methods

##### getForm()

```typescript
async getForm(
  stackKey: string,
  formId: string,
  environment: string
): Promise<PublishedFormResponse | null>
```

Fetch a published form.

**Parameters:**
- `stackKey`: The form's project key (parameter name is stale in the SDK source)
- `formId`: Form unique identifier
- `environment`: Environment name

**Returns:** Form data or `null` if not found

**Throws:** `ValidationError`, `NetworkError`, `ServerError`

##### submitForm()

```typescript
async submitForm(
  formId: string,
  submissionData: Record<string, any>
): Promise<FormSubmissionResponse>
```

Submit form data with analytics.

**Parameters:**
- `formId`: Form unique identifier
- `submissionData`: User-filled form data

**Returns:** Submission response

**Throws:** `ValidationError`, `NetworkError`, `ServerError`

##### processForm()

```typescript
processForm(
  formData: FormData,
  config?: Partial<FormProcessorConfig>
): TrackedFormData
```

Process form with analytics and styling.

**Parameters:**
- `formData`: Raw form data
- `config`: Processing configuration

**Returns:** Enhanced form data

##### setTheme()

```typescript
setTheme(theme: ThemeConfig): void
```

Set default theme.

**Parameters:**
- `theme`: Theme configuration

### Analytics Functions

#### configureAnalytics()

```typescript
configureAnalytics(options: AnalyticsConfig): void
```

Configure analytics settings.

**Parameters:**
```typescript
{
  apiEndpoint?: string;        // Custom API endpoint
  enableAPITracking?: boolean; // Enable/disable tracking
}
```

#### startFormTimer()

```typescript
startFormTimer(): void
```

Start form completion timer.

#### getFormCompletionTime()

```typescript
getFormCompletionTime(): number | undefined
```

Get completion time in seconds.

**Returns:** Time or `undefined` if timer not started

#### resetFormTimer()

```typescript
resetFormTimer(): void
```

Reset the timer.

#### getUserIp()

```typescript
async getUserIp(): Promise<string>
```

Get user's IP address.

**Returns:** IP address or "unknown"

#### injectTrackers()

```typescript
injectTrackers(formData: FormData): TrackedFormData
```

Inject analytics handlers.

**Parameters:**
- `formData`: Form data

**Returns:** Form with tracking handlers

### analyticsSDK Instance

```typescript
import { analyticsSDK } from '@pandikumakennady/form-builder-sdk';

// Methods
analyticsSDK.configure(options: AnalyticsConfig): void
analyticsSDK.getAnalyticsData(): Map<string, Record<string, any>>
analyticsSDK.exportAnalytics(): string
analyticsSDK.clearAnalyticsData(): void
```

---

## Best Practices

### 1. Initialize SDK Once

```typescript
// ✅ Good - single instance
const sdk = new FormBuilderSDK();
export default sdk;

// ❌ Bad - multiple instances
function getForm() {
  const sdk = new FormBuilderSDK(); // Creates new instance every time
  return sdk.getForm(...);
}
```

### 2. Always Start Timer Before Rendering

```typescript
// ✅ Good
const form = await sdk.getForm(...);
startFormTimer();  // Start before rendering
renderForm(form);

// ❌ Bad
const form = await sdk.getForm(...);
renderForm(form);
startFormTimer();  // Started after rendering
```

### 3. Handle Errors Gracefully

```typescript
// ✅ Good
try {
  const form = await sdk.getForm(...);
  if (!form) {
    showErrorMessage('Form not found');
    return;
  }
  renderForm(form);
} catch (error) {
  if (error instanceof NetworkError) {
    showRetryButton();
  } else {
    logError(error);
  }
}

// ❌ Bad
const form = await sdk.getForm(...);
renderForm(form); // No error handling
```

### 4. Clear Analytics Between Forms

```typescript
// ✅ Good
await sdk.submitForm(form1Id, data1);
analyticsSDK.clearAnalyticsData();  // Clear before next form

await sdk.submitForm(form2Id, data2);

// ❌ Bad
await sdk.submitForm(form1Id, data1);
await sdk.submitForm(form2Id, data2);  // Mixed analytics data
```

### 5. Use TypeScript for Type Safety

```typescript
// ✅ Good
import { TrackedFormData, FormBuilderSDK } from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();
const form: TrackedFormData = sdk.processForm(rawForm);

// ❌ Bad
const sdk = new FormBuilderSDK();
const form = sdk.processForm(rawForm); // No type checking
```

### 6. Configure Analytics Early

```typescript
// ✅ Good - configure once at app startup
import { configureAnalytics } from '@pandikumakennady/form-builder-sdk';

configureAnalytics({
  apiEndpoint: process.env.ANALYTICS_ENDPOINT,
  enableAPITracking: true
});

// ❌ Bad - configure before every form
function loadForm() {
  configureAnalytics({ ... });  // Reconfigures every time
  sdk.getForm(...);
}
```

### 7. Use Environment Variables

```typescript
// ✅ Good
const sdk = new FormBuilderSDK(process.env.FORM_API_URL);

configureAnalytics({
  apiEndpoint: process.env.ANALYTICS_API_URL,
  enableAPITracking: process.env.NODE_ENV === 'production'
});

// ❌ Bad
const sdk = new FormBuilderSDK('http://localhost:3000'); // Hardcoded
```

---

## Support & Resources

### Documentation
- **SDK Reference**: This document
- **API Reference**: See API_REFERENCE.md
- **Examples**: Check `/examples` directory in repository

### Links
- **Repository**: https://github.com/PandikumarKennady/form-builder-sdk
- **NPM Package**: @pandikumakennady/form-builder-sdk
- **Issue Tracker**: https://github.com/PandikumarKennady/form-builder-sdk/issues

### Contact
- **Author**: Pandi Kumar
- Please raise questions on the issue tracker linked above

### License
MIT License - see LICENSE file for details

---

**Last Updated:** November 12, 2025  
**Version:** 1.0.1  
**Package:** @pandikumakennady/form-builder-sdk


# Form Builder SDK

A powerful, feature-rich TypeScript SDK for building, rendering, and managing dynamic forms with advanced analytics, styling, and submission capabilities.

## ✨ Features

### Core Features
- 📝 **Form Retrieval** - Fetch published forms from your backend
- 🎨 **HTML Generation** - Convert form data to production-ready HTML
- 📊 **Dual Analytics Tracking** - Field-level + submission tracking
- 🚀 **Form Submission** - Submit with automatic completion time & IP tracking
- 🎭 **Theming System** - Built-in themes + custom styling support
- 📱 **Phone Input** - International phone numbers with country code selector

### Advanced Features
- 🔄 **Conditional Fields** - Show/hide based on field values
- 🔗 **Button Actions** - Redirects & analytics submission
- ⏱️ **Completion Time Tracking** - Automatic form timing
- 🌍 **IP Address Capture** - User location tracking
- 🔒 **Type-Safe** - Full TypeScript support
- 🛡️ **Error Handling** - Comprehensive error types
- 🎯 **Multi-Environment** - Development, staging, production support

## 📚 Documentation

- **[Complete Documentation](./COMPLETE_SDK_DOCUMENTATION.md)** - Full API reference with detailed examples
- **[Quick Reference](./QUICK_REFERENCE.md)** - Fast lookup guide for common tasks
- **[Button Redirects Guide](./BUTTON_REDIRECT_GUIDE.md)** - URL redirection feature
- **[Phone Input Guide](./PHONE_INPUT_GUIDE.md)** - International phone input setup
- **[Analytics Guides](./ANALYTICS_SUBMISSION_UPDATE.md)** - Analytics implementation details

## Installation

```bash
npm install form-builder-sdk
```

## 🚀 Quick Start

### Basic Usage

```typescript
import { FormBuilderSDK, parseFormToHTML } from 'form-builder-sdk';

// 1. Initialize SDK
const sdk = new FormBuilderSDK();

// 2. Get form
const formData = await sdk.getForm(
  'your-project-key',
  'form-uid-123',
  'production'
);

// 3. Generate HTML
const html = parseFormToHTML(formData);

// 4. Render to page
document.getElementById('form-container').innerHTML = html;

// Analytics tracking is now automatic!
```

### With Full Features

```typescript
import { FormBuilderSDK, parseFormToHTML } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();

// Get form
const formData = await sdk.getForm('project-key', 'form-id', 'production');

// Process with analytics + styling
const enhanced = sdk.processForm(formData, {
  enableAnalytics: true,
  enableStyling: true,
  theme: { variant: 'modern' }
});

// Generate and render
const html = parseFormToHTML(enhanced);
document.getElementById('container').innerHTML = html;

// Submit form data later
const result = await sdk.submitForm('form-id', {
  firstName: 'John',
  email: 'john@example.com'
});

console.log('Submitted in', result.data.completionTime, 'seconds');
```

### See [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) for more examples

## 📊 Feature Comparison

| Feature | Description | Status |
|---------|-------------|--------|
| **Form Retrieval** | Fetch published forms from backend | ✅ |
| **HTML Generation** | Convert form data to HTML string | ✅ |
| **Form Submission** | Submit with analytics data | ✅ |
| **Field Analytics** | Track focus, blur, change events | ✅ |
| **Completion Time** | Auto-track form fill time | ✅ |
| **IP Tracking** | Capture user IP address | ✅ |
| **Phone Input** | International phone with country codes | ✅ |
| **Conditional Fields** | Show/hide based on values | ✅ |
| **Button Redirects** | Auto-redirect on click | ✅ |
| **Theme System** | 4 built-in themes + custom | ✅ |
| **Custom Styling** | CSS classes & inline styles | ✅ |
| **TypeScript** | Full type definitions | ✅ |
| **Error Handling** | Comprehensive error types | ✅ |
| **Multi-Environment** | Dev/staging/production support | ✅ |
| **Validation** | HTML5 + custom regex patterns | ✅ |

## Configuration

The SDK uses environment variables for configuration:

- **`DOMAIN`** - API base URL (default: `http://localhost:3000`)
- **`BASE_PATH`** - Base path for embed endpoint (default: `/embed`)

Set via environment:

```bash
export DOMAIN=https://your-api-domain.com
export BASE_PATH=/embed
```

Or use a `.env` file:

```env
DOMAIN=https://your-api-domain.com
BASE_PATH=/embed
```

## Core Features

### 1. Get Published Form

Retrieve a form by providing the project key, form ID, and environment. The project key
is the one stored on the form's project connection.

```javascript
const sdk = new FormBuilderSDK();

const form = await sdk.getForm('project-key', 'form-uid-123', 'production');

if (form) {
  console.log('Form:', form.form.title);
  console.log('Pages:', form.pages);
  console.log('Project:', form.project.project_name);
} else {
  console.log('Form not found');
}
```

> The first argument is positional and takes the project key. The SDK source still names
> that parameter `stackKey`; only the name is stale, not the value it expects.

**Response structure:**

```javascript
{
  uid: 'publish-uid-xxx',
  form: {
    uid: 'form-uid-123',
    title: 'Contact Form',
    description: 'A contact form for customer inquiries',
    type: 'contact'
  },
  project: {
    project_name: 'My Application',
    project_key: 'your-project-key',
    access_token: 'tok-xxxxxxxx',
    region: 'us'
  },
  pages: [
    // Form pages data
  ],
  environment_uid: 'production',
  created_at: '2024-01-15T10:30:00.000Z'
}
```

> The service returns the connection under `project`. The SDK's bundled
> `PublishedFormResponse` type still declares it as `stack: StackInfo`, so TypeScript
> consumers may need a cast until the SDK types are regenerated.

### Different Environments

Fetch forms from different environments:

```javascript
const sdk = new FormBuilderSDK();

// Production environment
const prodForm = await sdk.getForm('project-key', 'form-id', 'production');

// Development environment
const devForm = await sdk.getForm('project-key', 'form-id', 'development');

// Staging environment
const stageForm = await sdk.getForm('project-key', 'form-id', 'staging');
```

### Multiple Projects

Work with different projects:

```javascript
const sdk = new FormBuilderSDK();

// Form from the first project
const form1 = await sdk.getForm('project-key-1', 'form-123', 'production');

// Form from the second project
const form2 = await sdk.getForm('project-key-2', 'form-456', 'production');
```

### 2. Analytics Tracking

Track user interactions with form fields including focus, blur, and change events.

#### Configure Analytics

```javascript
import { configureAnalytics } from 'form-builder-sdk';

// Configure analytics endpoint and settings
configureAnalytics({
  apiEndpoint: 'https://analytics.example.com/track',
  enableAPITracking: true
});
```

#### Inject Trackers into Form

```javascript
import { injectTrackers } from 'form-builder-sdk';

// Get your form data
const formData = {
  form: {
    id: 'form-123',
    title: 'Contact Form',
    description: 'Get in touch',
    type: 'single'
  },
  pages: [{
    id: 'page-1',
    title: 'Contact Info',
    components: [
      {
        id: 'name-field',
        label: 'Full Name',
        value: 'text-input',
        required: true
      },
      {
        id: 'email-field',
        label: 'Email',
        value: 'email',
        required: true
      }
    ]
  }],
  timestamp: new Date().toISOString(),
  version: '1.0',
  status: 'published',
  advanceAnalytics: true // Enable analytics for this form
};

// Inject analytics trackers
const trackedForm = injectTrackers(formData);

// Now each component has onFocus, onBlur, and onChange handlers
// Use these in your form renderer
```

#### Using Tracked Form Components

```javascript
// In your form renderer component
const nameComponent = trackedForm.pages[0].components[0];

// Attach handlers to your input element
<input
  id={nameComponent.id}
  onFocus={nameComponent.onFocus}
  onBlur={nameComponent.onBlur}
  onChange={(e) => nameComponent.onChange?.(e.target.value)}
/>
```

#### Access Analytics Data

```javascript
import { analyticsSDK } from 'form-builder-sdk';

// Get all collected analytics data
const analyticsData = analyticsSDK.getAnalyticsData();
console.log('Events collected:', analyticsData.size);

// Export analytics as JSON
const exportedData = analyticsSDK.exportAnalytics();
console.log(exportedData);

// Clear analytics data
analyticsSDK.clearAnalyticsData();
```

#### Convenience Method: Get Form with Tracking

```javascript
const sdk = new FormBuilderSDK();

// Get form data
const formData = await sdk.getForm('project-key', 'form-123', 'production');

// Inject trackers using SDK method
const trackedForm = sdk.getFormWithTracking(formData);
```

### 3. Form Submission

Submit form data to your backend API.

```javascript
import { FormBuilderSDK } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();

// Submit form data
try {
  const result = await sdk.submitForm('form-123', {
    formTitle: 'Contact Form',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    message: 'Hello, I would like to get in touch.'
  });

  if (result.success) {
    console.log('Form submitted successfully!');
    console.log('Submission ID:', result.submissionId);
    console.log('Message:', result.message);
  } else {
    console.error('Submission failed:', result.message);
  }
} catch (error) {
  console.error('Error submitting form:', error);
}
```

**Submission Response:**

```javascript
{
  success: true,
  message: 'Form submitted successfully',
  submissionId: 'sub-12345',
  data: {
    formId: 'form-123',
    formTitle: 'Contact Form',
    submissionData: { /* your form data */ },
    timestamp: '2024-01-15T10:30:00.000Z'
  }
}
```

### 4. Button Redirects

Add automatic URL redirection to button components using the `redirectUrl` property.

```javascript
// Define a button with redirect URL
const formData = {
  form: { id: 'survey', title: 'Survey', type: 'single' },
  pages: [{
    id: 'page-1',
    title: 'Survey Questions',
    components: [
      {
        id: 'submit-btn',
        label: 'Submit Survey',
        htmlElement: 'button',
        buttonType: 'submit',
        redirectUrl: 'https://example.com/thank-you'
      },
      {
        id: 'cancel-btn',
        label: 'Cancel',
        htmlElement: 'button',
        buttonType: 'button',
        redirectUrl: 'https://example.com/home'
      }
    ]
  }],
  // ... other form properties
};
```

**Generated HTML:**

```html
<button 
  type="submit" 
  class="form-button" 
  onclick="window.location.href='https://example.com/thank-you'; return false;"
>
  Submit Survey
</button>
```

**Features:**
- Automatic redirection when button is clicked
- Works with all button types (button, submit, reset)
- Supports both internal routes and external URLs
- Can be combined with conditional rendering

For more details, see [BUTTON_REDIRECT_GUIDE.md](./BUTTON_REDIRECT_GUIDE.md).

## Complete Example

```javascript
import { 
  FormBuilderSDK,
  configureAnalytics,
  injectTrackers,
  analyticsSDK
} from 'form-builder-sdk';

async function completeWorkflow() {
  const sdk = new FormBuilderSDK();
  
  try {
    // Step 1: Configure analytics
    configureAnalytics({
      apiEndpoint: 'https://analytics.example.com/track',
      enableAPITracking: true
    });
    
    // Step 2: Fetch production form
    console.log('Fetching production form...');
    const prodForm = await sdk.getForm('my-project-key', 'form-123', 'production');
    
    if (!prodForm) {
      console.log('Form not found');
      return;
    }
    
    console.log('Form Title:', prodForm.form.title);
    console.log('Form Description:', prodForm.form.description);
    console.log('Project Name:', prodForm.project.project_name);
    
    // Step 3: Inject analytics trackers
    const trackedForm = sdk.getFormWithTracking(prodForm);
    console.log('Analytics trackers injected');
    
    // Step 4: Render form and collect user input
    // (This would be done in your UI framework)
    const formData = {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      message: 'Hello!'
    };
    
    // Step 5: Submit form data
    const result = await sdk.submitForm('form-123', {
      formTitle: prodForm.form.title,
      ...formData
    });
    
    if (result.success) {
      console.log('✅ Form submitted successfully!');
      console.log('Submission ID:', result.submissionId);
      
      // Step 6: Export analytics data
      const analytics = analyticsSDK.exportAnalytics();
      console.log('Analytics collected:', analytics);
    } else {
      console.error('❌ Form submission failed:', result.message);
    }
    
  } catch (error) {
    console.error('Error in workflow:', error);
  }
}

completeWorkflow();
```

## Error Handling

The SDK provides comprehensive error handling:

### Server and Network Errors (Thrown)

Server errors (5xx) and network errors are **thrown**:

```javascript
import { FormBuilderSDK, ServerError, NetworkError } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();

try {
  const form = await sdk.getForm('project-key', 'form-123', 'production');
} catch (error) {
  if (error instanceof ServerError) {
    console.error('Server error:', error.message, error.statusCode);
  } else if (error instanceof NetworkError) {
    console.error('Network error:', error.message);
  }
}
```

### Client Errors (Return Null)

Client errors (4xx) return `null`:

```javascript
const form = await sdk.getForm('project-key', 'non-existent-form', 'production');
if (form === null) {
  console.log('Form not found or access denied');
}
```

### Validation Errors (Thrown)

Validation errors are **always thrown**:

```javascript
import { FormBuilderSDK, ValidationError } from 'form-builder-sdk';

const sdk = new FormBuilderSDK();

try {
  await sdk.getForm('', 'form-123', 'production'); // Empty project key
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Validation error:', error.message);
    console.error('Field:', error.field);
  }
}
```

### Error Types

- **`ServerError`** - Server-side errors (500, 502, 503, 504)
- **`NetworkError`** - Network connectivity issues
- **`ValidationError`** - Invalid input parameters
- **`AuthenticationError`** - Auth failures (401, 403)
- **`NotFoundError`** - Resource not found (404)
- **`APIError`** - Generic API errors

All errors extend `FormBuilderSDKError` and include:
- `message` - Error message
- `code` - Error code
- `statusCode` - HTTP status (when applicable)
- `originalError` - Original error object

### Complete Error Handling Example

```javascript
import { 
  FormBuilderSDK,
  ServerError,
  NetworkError,
  AuthenticationError,
  ValidationError
} from 'form-builder-sdk';

const sdk = new FormBuilderSDK();

async function handleFormFetch() {
  try {
    const form = await sdk.getForm('project-key', 'form-123', 'production');
    
    if (form === null) {
      console.log('Form not found');
    } else {
      console.log('Form:', form);
    }
  } catch (error) {
    if (error instanceof ServerError) {
      console.error('Server issues. Try again later. Status:', error.statusCode);
    } else if (error instanceof NetworkError) {
      console.error('Network connection failed.');
    } else if (error instanceof AuthenticationError) {
      console.error('Authentication failed.');
    } else if (error instanceof ValidationError) {
      console.error('Invalid input:', error.field);
    } else {
      console.error('Unexpected error:', error.message);
    }
  }
}

handleFormFetch();
```

## API Endpoint

The SDK calls:

**`GET /publish/{projectKey}/{formId}`** with an `environment` header

The service mounts the same handler at `/embed`, so `GET /embed/{projectKey}/{formId}` is
an equivalent route. The base URL and base path come from `src/client/config.ts`.

## TypeScript Support

Full TypeScript support with comprehensive type definitions:

```typescript
import { 
  FormBuilderSDK,
  PublishedFormResponse,
  FormMetadata,
  FormData,
  TrackedFormData,
  FormSubmissionResponse,
  AnalyticsConfig,
  FieldValue,
  Component,
  TrackedComponent
} from 'form-builder-sdk';

const sdk = new FormBuilderSDK();

// Type-safe form retrieval
const form: PublishedFormResponse | null = await sdk.getForm(
  'project-key',
  'form-123',
  'production'
);

if (form) {
  const formMeta: FormMetadata = form.form;
  
  console.log(formMeta.title);
  console.log(form.pages.length);
}

// Type-safe analytics configuration
const config: AnalyticsConfig = {
  apiEndpoint: 'https://api.example.com/track',
  enableAPITracking: true
};

// Type-safe form data
const formData: FormData = {
  form: {
    id: 'form-123',
    title: 'Contact Form',
    description: 'Get in touch',
    type: 'single'
  },
  pages: [{
    id: 'page-1',
    title: 'Contact',
    components: []
  }],
  timestamp: new Date().toISOString(),
  version: '1.0',
  status: 'published',
  advanceAnalytics: true
};

// Type-safe tracked form
const trackedForm: TrackedFormData = sdk.getFormWithTracking(formData);

// Type-safe form submission
const result: FormSubmissionResponse = await sdk.submitForm('form-123', {
  name: 'John Doe',
  email: 'john@example.com'
});
```

### Available Types

- **`FormData`** - Complete form structure
- **`TrackedFormData`** - Form with analytics handlers
- **`Component`** - Form component definition
- **`TrackedComponent`** - Component with analytics handlers
- **`Page`** - Form page structure
- **`FieldValue`** - Field value types (string | boolean | object)
- **`AnalyticsConfig`** - Analytics configuration options
- **`AnalyticsEvent`** - Analytics event structure
- **`FormSubmissionData`** - Form submission payload
- **`FormSubmissionResponse`** - Form submission result
- **`PublishedFormResponse`** - Published form response
- **`FormMetadata`** - Form metadata
- **`StackInfo`** - Legacy project-connection shape; `PublishedFormResponse` still declares the connection as `stack: StackInfo` even though the service returns it as `project`
- **`Condition`** - Conditional field logic

## Development

### Build

```bash
npm run build
```

### Watch Mode

```bash
npm run dev
```

### Run Tests

```bash
npm test
```

### Lint

```bash
npm run lint
```

## License

MIT

## Author

Pandi Kumar Kennady <pandilife098@gmail.com>

## Repository

https://github.com/PandikumarKennady/form-builder-sdk

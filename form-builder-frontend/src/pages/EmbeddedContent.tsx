import { useAppSelector } from '../store/hooks';

export interface CodeBlockData {
  code: string;
  language: string;
  blockId: string;
}

export const useEmbeddedContent = () => {
  const currentForm = useAppSelector((state) => state.form.currentForm);
  const formId = currentForm.uid || 'YOUR_FORM_ID';

  // JS SDK Content
  const jsSDKContent = {
    title: 'JavaScript SDK Integration',
    description: 'A TypeScript/JavaScript library that provides seamless integration of dynamic forms with automatic analytics tracking, error handling, and theming. Works with React, Vue, Angular, or vanilla JS.',
    
    features: [
      {
        title: 'Type-Safe',
        description: 'Full TypeScript support with comprehensive type definitions',
      },
      {
        title: 'Analytics Built-In',
        description: 'Basic and advanced analytics with zero configuration',
      },
      {
        title: 'Automatic Error Handling',
        description: 'Comprehensive error types with helpful messages',
      },
      {
        title: 'Theme Support',
        description: 'Pre-built themes (default, modern, minimal, material) and custom styling',
      },
      {
        title: 'Framework Agnostic',
        description: 'Works with React, Vue, Angular, and vanilla JS',
      },
      {
        title: 'Lightweight',
        description: 'Minimal dependencies (only axios)',
      },
    ],

    steps: [
      {
        title: 'Step 1: Install the Package',
        description: 'Install the Form Builder SDK using npm, yarn, or pnpm:',
        code: `npm install @pandikumakennady/form-builder-sdk
# or
yarn add @pandikumakennady/form-builder-sdk
# or
pnpm add @pandikumakennady/form-builder-sdk`,
        language: 'bash',
        blockId: 'js-install',
      },
      {
        title: 'Step 2: Basic Usage',
        description: 'Initialize the SDK and fetch your form with automatic analytics:',
        code: `import { FormBuilderSDK, startFormTimer } from '@pandikumakennady/form-builder-sdk';

// Initialize SDK
const sdk = new FormBuilderSDK();

// Fetch form
const form = await sdk.getForm(
  'your-project-key',
  '${formId}',
  'production'
);

// Start analytics timer
startFormTimer();

// Display form to user (your rendering logic)
renderForm(form);

// Submit when user completes form
const result = await sdk.submitForm('${formId}', {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com'
});

console.log('Submitted!', result.success);`,
        language: 'javascript',
        blockId: 'js-basic',
      },
      {
        title: 'Step 3: Advanced Analytics',
        description: 'Enable field-level tracking with advanced analytics to track user interactions in real-time:',
        code: `import {
  FormBuilderSDK,
  configureAnalytics,
  startFormTimer
} from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

// Configure analytics endpoint
configureAnalytics({
  apiEndpoint: 'http://localhost:4000/api/analytics/track',
  enableAPITracking: true
});

// Fetch form
const form = await sdk.getForm(
  'your-project-key',
  '${formId}',
  'production'
);

// Check if advanced analytics is enabled
if (form.form.advanced_analytics) {
  // Process form with analytics tracking
  const trackedForm = sdk.processForm(form, {
    enableAnalytics: true,
    enableStyling: true,
    theme: { variant: 'modern' }
  });
  
  // Start timer
  startFormTimer();
  
  // Render form - each field now has analytics handlers
  // onFocus, onBlur, onChange are automatically attached
  renderForm(trackedForm);
}`,
        language: 'javascript',
        blockId: 'js-advanced',
      },
      {
        title: 'Step 4: React Integration',
        description: 'Complete example of integrating the SDK in a React component with error handling:',
        code: `import React, { useState, useEffect } from 'react';
import {
  FormBuilderSDK,
  configureAnalytics,
  startFormTimer,
  ValidationError,
  NetworkError
} from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

configureAnalytics({
  apiEndpoint: 'http://localhost:4000/api/analytics/track',
  enableAPITracking: true
});

function DynamicForm({ projectKey, formId, environment }) {
  const [form, setForm] = useState(null);
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadForm() {
      try {
        const formData = await sdk.getForm(projectKey, formId, environment);
        
        if (!formData) {
          setError('Form not found');
          return;
        }
        
        const enhanced = sdk.processForm(formData, {
          enableAnalytics: true,
          enableStyling: true,
          theme: { variant: 'modern' }
        });
        
        setForm(enhanced);
        startFormTimer();
      } catch (err) {
        if (err instanceof NetworkError) {
          setError('Network error. Please check your connection.');
        } else if (err instanceof ValidationError) {
          setError(\`Validation error: \${err.message}\`);
        } else {
          setError('Failed to load form');
        }
      } finally {
        setLoading(false);
      }
    }
    loadForm();
  }, [projectKey, formId, environment]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const result = await sdk.submitForm(form.form.uid, values);
      
      if (result.success) {
        alert(\`Form submitted! Completion time: \${result.data?.completionTime}s\`);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Failed to submit form');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Loading form...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <form onSubmit={handleSubmit} className={form.cssClasses?.container}>
      {form.pages[0].components.map(field => (
        <div key={field.id} className={field.cssClasses?.container}>
          <label htmlFor={field.id} className={field.cssClasses?.label}>
            {field.label}
            {field.required && <span>*</span>}
          </label>
          <input
            type={field.type}
            id={field.id}
            placeholder={field.placeholder}
            required={field.required}
            className={field.cssClasses?.input}
            onFocus={() => field.onFocus?.()}
            onBlur={() => field.onBlur?.()}
            onChange={(e) => {
              field.onChange?.(e.target.value);
              setValues(prev => ({ ...prev, [field.id]: e.target.value }));
            }}
            value={values[field.id] || ''}
          />
          {field.helpText && (
            <small className={field.cssClasses?.helper}>
              {field.helpText}
            </small>
          )}
        </div>
      ))}
      <button type="submit" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit Form'}
      </button>
    </form>
  );
}`,
        language: 'jsx',
        blockId: 'js-react',
      },
      {
        title: 'Step 5: HTML Rendering with parseFormToHTML',
        description: 'Convert form template to complete HTML string for vanilla JS or server-side rendering:',
        code: `import { FormBuilderSDK, parseFormToHTML, startFormTimer } from '@pandikumakennady/form-builder-sdk';

const sdk = new FormBuilderSDK();

async function renderFormAsHTML() {
  // 1. Fetch form template
  const template = await sdk.getForm(
    'your-project-key',
    '${formId}',
    'production'
  );

  if (!template) {
    console.error('Form not found');
    return;
  }

  // 2. Start analytics timer
  startFormTimer();

  // 3. Convert template to HTML
  const htmlString = parseFormToHTML(template);

  // 4. Inject into DOM
  document.getElementById('form-container').innerHTML = htmlString;

  // 5. Setup form submission handler
  const form = document.querySelector('form');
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

renderFormAsHTML();`,
        language: 'javascript',
        blockId: 'js-html',
      },
      {
        title: 'Step 6: Vue.js Integration',
        description: 'Complete example of integrating the SDK in a Vue component:',
        code: `<template>
  <div class="form-wrapper">
    <div v-if="loading">Loading form...</div>
    <div v-else-if="error">Error: {{ error }}</div>
    <div v-else-if="submitted">
      <h2>✅ Thank You!</h2>
      <p>Form submitted successfully!</p>
    </div>
    <form v-else @submit.prevent="handleSubmit">
      <div v-for="page in form.pages" :key="page.id">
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
            v-if="field.htmlElement === 'textarea'"
            :id="field.id"
            :placeholder="field.placeholder"
            :required="field.required"
            :class="field.cssClasses?.input"
            v-model="values[field.id]"
            @focus="field.onFocus?.()"
            @blur="field.onBlur?.()"
            @input="field.onChange?.($event.target.value)"
          />
          
          <input
            v-else
            :type="field.type || 'text'"
            :id="field.id"
            :placeholder="field.placeholder"
            :required="field.required"
            :class="field.cssClasses?.input"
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
  props: ['projectKey', 'formId', 'environment'],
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
        
        form.value = sdk.processForm(formData, {
          enableAnalytics: true,
          enableStyling: true,
          theme: { variant: 'modern' }
        });
        
        startFormTimer();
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
</script>`,
        language: 'vue',
        blockId: 'js-vue',
      },
    ],

    configurationOptions: [
      { property: 'projectKey', type: 'string', required: 'Yes', description: 'Your project key' },
      { property: 'formId', type: 'string', required: 'Yes', description: 'Form unique identifier' },
      { property: 'environment', type: 'string', required: 'Yes', description: 'Environment name (e.g., \'production\', \'development\')' },
      { property: 'baseUrl', type: 'string', required: 'No', description: 'Custom API base URL (default: http://localhost:3000)' },
      { property: 'theme.variant', type: 'string', required: 'No', description: 'Theme variant: \'default\', \'modern\', \'minimal\', \'material\'' },
      { property: 'theme.prefix', type: 'string', required: 'No', description: 'CSS class prefix for custom namespacing' },
      { property: 'theme.customClasses', type: 'object', required: 'No', description: 'Custom CSS class mappings per component type' },
      { property: 'enableAnalytics', type: 'boolean', required: 'No', description: 'Enable analytics tracking (auto-detected from form)' },
      { property: 'enableStyling', type: 'boolean', required: 'No', description: 'Enable automatic styling (default: true)' },
      { property: 'apiEndpoint', type: 'string', required: 'No', description: 'Analytics API endpoint (default: http://localhost:4000/api/analytics/track)' },
      { property: 'enableAPITracking', type: 'boolean', required: 'No', description: 'Enable real-time API tracking for advanced analytics' },
    ],

    sdkMethods: [
      { method: 'getForm(projectKey, formId, environment)', returns: 'Promise<FormData>', description: 'Fetch published form from API' },
      { method: 'submitForm(formId, submissionData)', returns: 'Promise<SubmissionResponse>', description: 'Submit form data with analytics metadata' },
      { method: 'processForm(formData, config)', returns: 'TrackedFormData', description: 'Enhance form with analytics and styling' },
      { method: 'setTheme(theme)', returns: 'void', description: 'Set default theme for all processed forms' },
      { method: 'parseFormToHTML(formData)', returns: 'string', description: 'Convert form to complete HTML string' },
    ],

    analyticsFeatures: [
      { feature: 'Basic Analytics', description: 'Form-level tracking (submission time, completion time, user IP)' },
      { feature: 'Advanced Analytics', description: 'Field-level tracking (focus, blur, change events with timestamps)' },
      { feature: 'Automatic Timer', description: 'startFormTimer() tracks completion time automatically' },
      { feature: 'User IP Detection', description: 'getUserIp() fetches user\'s IP address for identification' },
      { feature: 'Event Export', description: 'analyticsSDK.exportAnalytics() exports all tracked events as JSON' },
    ],

    errorTypes: [
      { type: 'ValidationError', description: 'Invalid input parameters or missing required fields' },
      { type: 'NetworkError', description: 'Network connectivity issues or timeout' },
      { type: 'NotFoundError', description: 'Form not found or not published' },
      { type: 'AuthenticationError', description: 'Invalid API key or insufficient permissions' },
      { type: 'ServerError', description: 'Server-side error (5xx status codes)' },
    ],

    note: 'Version 1.0.1 | Package: @pandikumakennady/form-builder-sdk | The SDK automatically handles analytics tracking, form submission, user IP detection, and error handling. Advanced analytics requires configuring the analytics endpoint. All methods return promises and support TypeScript.',
  };

  // API SDK Content
  const apiSDKContent = {
    title: 'REST API Integration',
    description: 'Integrate forms into any application using our REST API. Perfect for backend services, mobile apps, or any programming language.',
    
    features: [
      {
        title: 'Language Agnostic',
        description: 'Use any programming language or platform',
      },
      {
        title: 'RESTful Design',
        description: 'Standard HTTP methods and JSON responses',
      },
      {
        title: 'CORS Enabled',
        description: 'Can be called directly from web browsers',
      },
      {
        title: 'No Authentication',
        description: 'Public endpoints for published forms',
      },
    ],

    curlExamples: [
      {
        title: 'Fetch Published Form',
        description: 'Retrieve the complete form structure including all fields, validation rules, and configuration:',
        code: `curl -X GET "http://localhost:3000/publish/YOUR_PROJECT_KEY/${formId}" \\
  -H "environment: production"`,
        language: 'bash',
        blockId: 'api-fetch',
      },
      {
        title: 'Submit Form Data',
        description: 'Submit form data with analytics metadata (completion time, user identification):',
        code: `curl -X POST "http://localhost:4000/api/submissions/submit" \\
  -H "Content-Type: application/json" \\
  -d '{
    "formId": "${formId}",
    "formTitle": "Contact Form",
    "submittedData": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "message": "Hello!"
    },
    "timestamp": "2025-11-12T14:30:00.000Z",
    "userId": "192.168.1.100",
    "completionTime": 45
  }'`,
        language: 'bash',
        blockId: 'api-submit',
      },
      {
        title: 'Track Field Analytics (Advanced)',
        description: 'Track individual field interactions for advanced analytics (focus, blur, change events):',
        code: `curl -X POST "http://localhost:4000/api/analytics/track" \\
  -H "Content-Type: application/json" \\
  -d '{
    "eventType": "change",
    "fieldId": "email",
    "fieldLabel": "Email Address",
    "value": "user@example.com",
    "formId": "${formId}",
    "timestamp": "2025-11-12T14:25:35.456Z"
  }'`,
        language: 'bash',
        blockId: 'api-analytics',
      },
    ],

    examples: [
      {
        title: 'Node.js Example',
        description: 'Complete example using Node.js with form fetching and submission:',
        code: `const axios = require('axios');

const PROJECT_KEY = 'your-project-key';
const FORM_ID = '${formId}';
const ENVIRONMENT = 'production';
const FORM_API = 'http://localhost:3000';
const ANALYTICS_API = 'http://localhost:4000';

// Fetch published form
async function getForm() {
  try {
    const response = await axios.get(
      \`\${FORM_API}/publish/\${PROJECT_KEY}/\${FORM_ID}\`,
      {
        headers: {
          'environment': ENVIRONMENT
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching form:', error);
    throw error;
  }
}

// Submit form data
async function submitForm(formData) {
  try {
    const response = await axios.post(
      \`\${ANALYTICS_API}/api/submissions/submit\`,
      {
        formId: FORM_ID,
        formTitle: 'Contact Form',
        submittedData: formData,
        timestamp: new Date().toISOString(),
        userId: '192.168.1.100',
        completionTime: 45
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error submitting form:', error);
    throw error;
  }
}

// Example usage
(async () => {
  // Get form
  const form = await getForm();
  console.log('Form:', form.form.title);
  console.log('Pages:', form.pages.length);
  console.log('Analytics enabled:', form.form.analytics);

  // Submit form
  const result = await submitForm({
    firstName: 'John',
    email: 'john@example.com',
    message: 'Hello from Node.js!'
  });
  console.log('Submitted!', result.success);
})();`,
        language: 'javascript',
        blockId: 'api-nodejs',
      },
      {
        title: 'Python Example',
        description: 'Complete example using Python and Requests library:',
        code: `import requests
from datetime import datetime

PROJECT_KEY = 'your-project-key'
FORM_ID = '${formId}'
ENVIRONMENT = 'production'
FORM_API = 'http://localhost:3000'
ANALYTICS_API = 'http://localhost:4000'

def get_form():
    """Fetch published form"""
    url = f"{FORM_API}/publish/{PROJECT_KEY}/{FORM_ID}"
    headers = {'environment': ENVIRONMENT}
    
    response = requests.get(url, headers=headers)
    response.raise_for_status()
    return response.json()

def submit_form(form_data):
    """Submit form data"""
    url = f"{ANALYTICS_API}/api/submissions/submit"
    
    payload = {
        'formId': FORM_ID,
        'formTitle': 'Contact Form',
        'submittedData': form_data,
        'timestamp': datetime.utcnow().isoformat() + 'Z',
        'userId': '192.168.1.100',
        'completionTime': 45
    }
    
    response = requests.post(url, json=payload)
    response.raise_for_status()
    return response.json()

# Example usage
if __name__ == '__main__':
    # Get form
    form = get_form()
    print(f"Form: {form['form']['title']}")
    print(f"Analytics enabled: {form['form']['analytics']}")
    
    # Submit form
    result = submit_form({
        'firstName': 'John',
        'email': 'john@example.com',
        'message': 'Hello from Python!'
    })
    print(f"Submitted: {result['success']}")`,
        language: 'python',
        blockId: 'api-python',
      },
      {
        title: 'PHP Example',
        description: 'Complete example using PHP and cURL:',
        code: `<?php
$projectKey = 'your-project-key';
$formId = '${formId}';
$environment = 'production';
$formAPI = 'http://localhost:3000';
$analyticsAPI = 'http://localhost:4000';

// Fetch form
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, "$formAPI/publish/$projectKey/$formId");
curl_setopt($ch, CURLOPT_HTTPHEADER, array("environment: $environment"));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
$form = json_decode($response, true);

echo "Form: " . $form['form']['title'] . "\\n";
curl_close($ch);

// Submit form
$submissionData = array(
    'formId' => $formId,
    'formTitle' => 'Contact Form',
    'submittedData' => array(
        'firstName' => 'John',
        'email' => 'john@example.com',
        'message' => 'Hello from PHP!'
    ),
    'timestamp' => gmdate('Y-m-d\\TH:i:s\\Z'),
    'userId' => '192.168.1.100',
    'completionTime' => 45
);

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, "$analyticsAPI/api/submissions/submit");
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($submissionData));
curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
$result = json_decode($response, true);

echo "Submitted: " . ($result['success'] ? 'Yes' : 'No') . "\\n";
curl_close($ch);
?>`,
        language: 'php',
        blockId: 'api-php',
      },
    ],

    endpoints: [
      { endpoint: 'GET /publish/:projectKey/:formId', method: 'GET', description: 'Retrieve published form structure and configuration' },
      { endpoint: 'POST /api/submissions/submit', method: 'POST', description: 'Submit form data with analytics metadata' },
      { endpoint: 'POST /api/analytics/track', method: 'POST', description: 'Track field-level analytics events (focus, blur, change)' },
      { endpoint: 'GET /api/analytics/submissions/:formId', method: 'GET', description: 'Get submission analytics for a form' },
    ],

    note: 'Form API runs on port 3000, Analytics API runs on port 4000. The environment header is required for fetching forms. Analytics tracking is optional but provides valuable insights.',
  };

  // iframe Integration Content
  const iframeContent = {
    title: 'iframe Integration',
    description: 'Embed forms directly into any website using HTML iframes. Perfect for quickly adding forms to existing pages without JavaScript.',
    
    features: [
      {
        title: 'Zero Dependencies',
        description: 'No JavaScript libraries or frameworks required',
      },
      {
        title: 'Self-Hosted HTML Export',
        description: 'Download a self-contained HTML file per environment and host it wherever you like',
      },
      {
        title: 'Cross-Domain Compatible',
        description: 'Works across different domains and subdomains',
      },
      {
        title: 'Responsive',
        description: 'Forms adapt to container size automatically',
      },
      {
        title: 'Easy Updates',
        description: 'Re-export the HTML and replace the hosted file to update the embedded form',
      },
    ],

    steps: [
      {
        title: 'Step 1: Publish and Export Your Form',
        description: 'Publishing stores the form in form-builder-service so the API can serve it. To embed the form as a standalone page, download the generated HTML from the builder:',
        code: `1. Build your form in the Form Builder
2. Click the "Publish" button
3. Select environments (e.g., production, staging)
4. The system saves the form and publishes it to form-builder-service
5. Click "Download HTML" in the builder to export a self-contained
   HTML file for each selected environment

Filename format: {formId}_{environment}.html
Example: ${formId}_production.html`,
        language: 'text',
        blockId: 'iframe-publish',
      },
      {
        title: 'Step 2: Host the Exported HTML File',
        description: 'The exported file is a plain, self-contained HTML page with no external dependencies. Upload it to any static host or CDN you control and copy its public URL:',
        code: `1. Locate the files you downloaded, for example:
   - ${formId}_production.html
   - ${formId}_staging.html
2. Upload the file to your own hosting: an S3 bucket, your CDN,
   a static host, or your application's public directory
3. Copy the public URL of the uploaded file
4. Use that URL as the iframe source

Example URL format:
https://your-cdn.example.com/forms/form-123_production.html`,
        language: 'text',
        blockId: 'iframe-asset',
      },
      {
        title: 'Step 3: Basic iframe Embed',
        description: 'Add the iframe to any HTML page, pointing it at the URL where you host the exported form HTML:',
        code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Page with Form</title>
</head>
<body>
  <h1>Contact Us</h1>
  <p>Fill out the form below:</p>
  
  <!-- Replace YOUR_HOSTED_FORM_URL with the public URL of your hosted form HTML -->
  <iframe 
    src="YOUR_HOSTED_FORM_URL"
    width="100%"
    height="600"
    frameborder="0"
    title="Contact Form"
    style="border: none; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);"
  ></iframe>
</body>
</html>`,
        language: 'html',
        blockId: 'iframe-basic',
      },
      {
        title: 'Step 4: Responsive iframe with Auto-Height',
        description: 'Create a responsive iframe that automatically adjusts its height based on content:',
        code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Responsive Form</title>
  <style>
    .form-container {
      max-width: 800px;
      margin: 2rem auto;
      padding: 0 1rem;
    }
    
    .form-iframe {
      width: 100%;
      min-height: 500px;
      border: none;
      border-radius: 8px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    }
  </style>
</head>
<body>
  <div class="form-container">
    <h1>Get in Touch</h1>
    
    <iframe 
      id="formIframe"
      class="form-iframe"
      src="YOUR_HOSTED_FORM_URL"
      title="Contact Form"
      onload="resizeIframe(this)"
    ></iframe>
  </div>

  <script>
    // Auto-resize iframe to fit content
    function resizeIframe(iframe) {
      try {
        // Try to get content height (works only if same-origin)
        iframe.style.height = iframe.contentWindow.document.body.scrollHeight + 'px';
      } catch (e) {
        // Fallback for cross-origin iframes
        console.log('Cross-origin iframe - using fixed height');
      }
    }

    // Listen for resize events
    window.addEventListener('message', function(e) {
      if (e.data && e.data.type === 'resize') {
        document.getElementById('formIframe').style.height = e.data.height + 'px';
      }
    });
  </script>
</body>
</html>`,
        language: 'html',
        blockId: 'iframe-responsive',
      },
      {
        title: 'Step 5: React Integration',
        description: 'Embed the form in a React application:',
        code: `import React, { useRef, useEffect } from 'react';

function FormEmbed({ formUrl }) {
  const iframeRef = useRef(null);

  useEffect(() => {
    const handleMessage = (event) => {
      // Listen for form submission or resize events
      if (event.data && event.data.type === 'formSubmit') {
        console.log('Form submitted:', event.data.formData);
        // Handle form submission (e.g., show thank you message)
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div className="form-container">
      <h1>Contact Us</h1>
      <iframe
        ref={iframeRef}
        src={formUrl}
        width="100%"
        height="600"
        frameBorder="0"
        title="Contact Form"
        style={{
          border: 'none',
          borderRadius: '8px',
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.1)',
        }}
      />
    </div>
  );
}

// Usage
function App() {
  return (
    <FormEmbed formUrl="YOUR_HOSTED_FORM_URL" />
  );
}

export default App;`,
        language: 'jsx',
        blockId: 'iframe-react',
      },
      {
        title: 'Step 6: WordPress Integration',
        description: 'Add the form to WordPress pages or posts using the HTML block:',
        code: `<!-- Add this in WordPress HTML block -->

<div class="custom-form-wrapper">
  <iframe 
    src="YOUR_HOSTED_FORM_URL"
    width="100%"
    height="600"
    frameborder="0"
    title="Contact Form"
    style="border: none; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); max-width: 800px; margin: 0 auto; display: block;"
  ></iframe>
</div>

<!-- Or use WordPress shortcode (add this to functions.php first) -->

<?php
// Add to functions.php
function form_iframe_shortcode($atts) {
    $atts = shortcode_atts(array(
        'url' => '',
        'height' => '600',
        'title' => 'Form'
    ), $atts);
    
    return sprintf(
        '<iframe src="%s" width="100%%" height="%s" frameborder="0" title="%s" style="border: none; border-radius: 8px;"></iframe>',
        esc_url($atts['url']),
        esc_attr($atts['height']),
        esc_attr($atts['title'])
    );
}
add_shortcode('form_iframe', 'form_iframe_shortcode');

// Then use in WordPress posts/pages:
[form_iframe url="YOUR_HOSTED_FORM_URL" height="600" title="Contact Form"]
?>`,
        language: 'php',
        blockId: 'iframe-wordpress',
      },
    ],

    benefits: [
      { benefit: 'No Coding Required', description: 'Simply copy and paste the iframe code' },
      { benefit: 'Host It Anywhere', description: 'Host the exported HTML file on any static host or CDN you control' },
      { benefit: 'Self-Contained File', description: 'The export is a single HTML file with no external dependencies' },
      { benefit: 'Multi-Environment', description: 'One exported file per environment, so production and staging stay separate' },
      { benefit: 'Built-in Analytics', description: 'Analytics are embedded if enabled in the form' },
      { benefit: 'Fully Functional', description: 'All form features work: validation, conditional logic, submission' },
    ],

    iframeAttributes: [
      { attribute: 'src', description: 'Public URL of your hosted form HTML file', required: true },
      { attribute: 'width', description: 'Width of the iframe (e.g., "100%", "800px")', required: false, default: '100%' },
      { attribute: 'height', description: 'Height of the iframe (e.g., "600", "auto")', required: false, default: '600' },
      { attribute: 'frameborder', description: 'Border around iframe (0 for no border)', required: false, default: '0' },
      { attribute: 'title', description: 'Accessibility label for screen readers', required: true, default: 'N/A' },
      { attribute: 'loading', description: 'Lazy loading attribute ("lazy", "eager")', required: false, default: 'eager' },
      { attribute: 'sandbox', description: 'Security restrictions (e.g., "allow-forms allow-scripts")', required: false, default: 'N/A' },
    ],

    note: 'Publishing stores the form in form-builder-service. Use "Download HTML" in the builder to export a self-contained HTML file for each environment (e.g., form-123_production.html), then host that file yourself and point the iframe at your own URL. The iframe method requires no JavaScript knowledge and works on any platform.',
  };

  return {
    jsSDKContent,
    apiSDKContent,
    iframeContent,
  };
};


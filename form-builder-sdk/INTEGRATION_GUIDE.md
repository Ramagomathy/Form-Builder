# Integration Guide

This guide shows how to integrate the Form Builder SDK into your application with analytics tracking and form submission.

## Table of Contents

- [React Integration](#react-integration)
- [Vue Integration](#vue-integration)
- [Angular Integration](#angular-integration)
- [Vanilla JavaScript](#vanilla-javascript)
- [Best Practices](#best-practices)

## React Integration

### Basic Setup

```typescript
// src/hooks/useFormBuilder.ts
import { useState, useEffect } from 'react';
import { 
  FormBuilderSDK,
  configureAnalytics,
  FormData,
  TrackedFormData,
  FormSubmissionResponse
} from 'form-builder-sdk';

export function useFormBuilder(
  stackKey: string,
  formId: string,
  environment: string
) {
  const [form, setForm] = useState<TrackedFormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const sdk = new FormBuilderSDK();
    
    // Configure analytics
    configureAnalytics({
      apiEndpoint: process.env.REACT_APP_ANALYTICS_ENDPOINT || 'http://localhost:4000/api/analytics/track',
      enableAPITracking: true
    });

    async function fetchForm() {
      try {
        const formData = await sdk.getForm(stackKey, formId, environment);
        if (formData) {
          // Inject analytics trackers
          const trackedForm = sdk.getFormWithTracking(formData as FormData);
          setForm(trackedForm);
        }
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }

    fetchForm();
  }, [stackKey, formId, environment]);

  return { form, loading, error };
}
```

### Form Renderer Component

```typescript
// src/components/DynamicForm.tsx
import React, { useState } from 'react';
import { FormBuilderSDK, TrackedFormData } from 'form-builder-sdk';
import { useFormBuilder } from '../hooks/useFormBuilder';

interface DynamicFormProps {
  stackKey: string;
  formId: string;
  environment: string;
  onSubmitSuccess?: (result: any) => void;
  onSubmitError?: (error: Error) => void;
}

export function DynamicForm({
  stackKey,
  formId,
  environment,
  onSubmitSuccess,
  onSubmitError
}: DynamicFormProps) {
  const { form, loading, error } = useFormBuilder(stackKey, formId, environment);
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <div>Loading form...</div>;
  if (error) return <div>Error loading form: {error.message}</div>;
  if (!form) return <div>Form not found</div>;

  const handleChange = (componentId: string, value: any, onChange?: (value: any) => void) => {
    setFormValues(prev => ({ ...prev, [componentId]: value }));
    // Trigger analytics tracking
    onChange?.(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const sdk = new FormBuilderSDK();
      const result = await sdk.submitForm(formId, {
        formTitle: form.form.title,
        ...formValues
      });

      if (result.success) {
        onSubmitSuccess?.(result);
      } else {
        onSubmitError?.(new Error(result.message));
      }
    } catch (err) {
      onSubmitError?.(err as Error);
    } finally {
      setSubmitting(false);
    }
  };

  const renderComponent = (component: any) => {
    const value = formValues[component.id] || '';

    switch (component.value) {
      case 'text-input':
      case 'email':
        return (
          <div key={component.id} className="form-group">
            <label htmlFor={component.id}>
              {component.label} {component.required && '*'}
            </label>
            <input
              type={component.value === 'email' ? 'email' : 'text'}
              id={component.id}
              value={value}
              onFocus={component.onFocus}
              onBlur={component.onBlur}
              onChange={(e) => handleChange(component.id, e.target.value, component.onChange)}
              placeholder={component.placeholder}
              required={component.required}
            />
          </div>
        );

      case 'textarea':
        return (
          <div key={component.id} className="form-group">
            <label htmlFor={component.id}>
              {component.label} {component.required && '*'}
            </label>
            <textarea
              id={component.id}
              value={value}
              onFocus={component.onFocus}
              onBlur={component.onBlur}
              onChange={(e) => handleChange(component.id, e.target.value, component.onChange)}
              placeholder={component.placeholder}
              required={component.required}
              rows={component.rows || 4}
            />
          </div>
        );

      case 'checkbox':
        return (
          <div key={component.id} className="form-group">
            <label>
              <input
                type="checkbox"
                id={component.id}
                checked={value || false}
                onFocus={component.onFocus}
                onBlur={component.onBlur}
                onChange={(e) => handleChange(component.id, e.target.checked, component.onChange)}
                required={component.required}
              />
              {component.label} {component.required && '*'}
            </label>
          </div>
        );

      case 'select':
        return (
          <div key={component.id} className="form-group">
            <label htmlFor={component.id}>
              {component.label} {component.required && '*'}
            </label>
            <select
              id={component.id}
              value={value}
              onFocus={component.onFocus}
              onBlur={component.onBlur}
              onChange={(e) => handleChange(component.id, e.target.value, component.onChange)}
              required={component.required}
            >
              <option value="">Select an option</option>
              {component.options?.map((option: any) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        );

      case 'group':
        return (
          <div key={component.id} className="form-group-container">
            <h3>{component.label}</h3>
            {component.children?.map(renderComponent)}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="dynamic-form">
      <h2>{form.form.title}</h2>
      {form.form.description && <p>{form.form.description}</p>}

      <form onSubmit={handleSubmit}>
        {form.pages.map((page) => (
          <div key={page.id} className="form-page">
            <h3>{page.title}</h3>
            {page.components.map(renderComponent)}
          </div>
        ))}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit'}
        </button>
      </form>
    </div>
  );
}
```

### Usage in App

```typescript
// src/App.tsx
import React from 'react';
import { DynamicForm } from './components/DynamicForm';

function App() {
  return (
    <div className="App">
      <DynamicForm
        stackKey="your-stack-key"
        formId="form-123"
        environment="production"
        onSubmitSuccess={(result) => {
          console.log('Form submitted successfully!', result);
          alert('Thank you for your submission!');
        }}
        onSubmitError={(error) => {
          console.error('Form submission failed:', error);
          alert('Submission failed. Please try again.');
        }}
      />
    </div>
  );
}

export default App;
```

## Vue Integration

### Composable

```typescript
// src/composables/useFormBuilder.ts
import { ref, onMounted } from 'vue';
import { 
  FormBuilderSDK,
  configureAnalytics,
  FormData,
  TrackedFormData
} from 'form-builder-sdk';

export function useFormBuilder(
  stackKey: string,
  formId: string,
  environment: string
) {
  const form = ref<TrackedFormData | null>(null);
  const loading = ref(true);
  const error = ref<Error | null>(null);

  onMounted(async () => {
    const sdk = new FormBuilderSDK();
    
    configureAnalytics({
      apiEndpoint: import.meta.env.VITE_ANALYTICS_ENDPOINT || 'http://localhost:4000/api/analytics/track',
      enableAPITracking: true
    });

    try {
      const formData = await sdk.getForm(stackKey, formId, environment);
      if (formData) {
        form.value = sdk.getFormWithTracking(formData as FormData);
      }
    } catch (err) {
      error.value = err as Error;
    } finally {
      loading.value = false;
    }
  });

  return { form, loading, error };
}
```

### Component

```vue
<!-- src/components/DynamicForm.vue -->
<template>
  <div class="dynamic-form">
    <div v-if="loading">Loading form...</div>
    <div v-else-if="error">Error: {{ error.message }}</div>
    <div v-else-if="!form">Form not found</div>
    
    <form v-else @submit.prevent="handleSubmit">
      <h2>{{ form.form.title }}</h2>
      <p v-if="form.form.description">{{ form.form.description }}</p>

      <div v-for="page in form.pages" :key="page.id">
        <h3>{{ page.title }}</h3>
        <component
          v-for="component in page.components"
          :key="component.id"
          :is="getComponentType(component)"
          :component="component"
          :value="formValues[component.id]"
          @update:value="(val) => updateValue(component.id, val, component.onChange)"
        />
      </div>

      <button type="submit" :disabled="submitting">
        {{ submitting ? 'Submitting...' : 'Submit' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { FormBuilderSDK } from 'form-builder-sdk';
import { useFormBuilder } from '../composables/useFormBuilder';

const props = defineProps<{
  stackKey: string;
  formId: string;
  environment: string;
}>();

const emit = defineEmits<{
  submitSuccess: [result: any];
  submitError: [error: Error];
}>();

const { form, loading, error } = useFormBuilder(
  props.stackKey,
  props.formId,
  props.environment
);

const formValues = ref<Record<string, any>>({});
const submitting = ref(false);

const updateValue = (id: string, value: any, onChange?: (value: any) => void) => {
  formValues.value[id] = value;
  onChange?.(value);
};

const handleSubmit = async () => {
  submitting.value = true;

  try {
    const sdk = new FormBuilderSDK();
    const result = await sdk.submitForm(props.formId, {
      formTitle: form.value?.form.title,
      ...formValues.value
    });

    if (result.success) {
      emit('submitSuccess', result);
    } else {
      emit('submitError', new Error(result.message));
    }
  } catch (err) {
    emit('submitError', err as Error);
  } finally {
    submitting.value = false;
  }
};

const getComponentType = (component: any) => {
  // Return appropriate component based on component.value
  return 'input'; // Simplified
};
</script>
```

## Angular Integration

### Service

```typescript
// src/app/services/form-builder.service.ts
import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { 
  FormBuilderSDK,
  configureAnalytics,
  FormData,
  TrackedFormData
} from 'form-builder-sdk';

@Injectable({
  providedIn: 'root'
})
export class FormBuilderService {
  private sdk: FormBuilderSDK;

  constructor() {
    this.sdk = new FormBuilderSDK();
    
    configureAnalytics({
      apiEndpoint: environment.analyticsEndpoint,
      enableAPITracking: true
    });
  }

  getForm(stackKey: string, formId: string, env: string): Observable<TrackedFormData> {
    return from(
      this.sdk.getForm(stackKey, formId, env).then(formData => {
        if (formData) {
          return this.sdk.getFormWithTracking(formData as FormData);
        }
        throw new Error('Form not found');
      })
    );
  }

  submitForm(formId: string, data: Record<string, any>): Observable<any> {
    return from(this.sdk.submitForm(formId, data));
  }
}
```

## Vanilla JavaScript

```javascript
// app.js
import { 
  FormBuilderSDK,
  configureAnalytics,
  injectTrackers
} from 'form-builder-sdk';

// Configure analytics
configureAnalytics({
  apiEndpoint: 'http://localhost:4000/api/analytics/track',
  enableAPITracking: true
});

// Initialize SDK
const sdk = new FormBuilderSDK();

// Fetch and render form
async function loadForm() {
  try {
    const form = await sdk.getForm('stack-key', 'form-123', 'production');
    
    if (!form) {
      console.error('Form not found');
      return;
    }

    // Inject trackers
    const trackedForm = injectTrackers(form);
    
    // Render form
    renderForm(trackedForm);
  } catch (error) {
    console.error('Error loading form:', error);
  }
}

function renderForm(form) {
  const formContainer = document.getElementById('form-container');
  
  const formElement = document.createElement('form');
  formElement.innerHTML = `<h2>${form.form.title}</h2>`;
  
  form.pages.forEach(page => {
    const pageDiv = document.createElement('div');
    pageDiv.innerHTML = `<h3>${page.title}</h3>`;
    
    page.components.forEach(component => {
      const input = createInputElement(component);
      pageDiv.appendChild(input);
    });
    
    formElement.appendChild(pageDiv);
  });
  
  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.textContent = 'Submit';
  formElement.appendChild(submitBtn);
  
  formElement.addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleSubmit(form.form.id, new FormData(formElement));
  });
  
  formContainer.appendChild(formElement);
}

function createInputElement(component) {
  const div = document.createElement('div');
  div.className = 'form-group';
  
  const label = document.createElement('label');
  label.textContent = component.label;
  label.htmlFor = component.id;
  
  const input = document.createElement('input');
  input.id = component.id;
  input.name = component.id;
  input.type = component.value === 'email' ? 'email' : 'text';
  input.required = component.required;
  
  // Attach analytics handlers
  if (component.onFocus) input.addEventListener('focus', component.onFocus);
  if (component.onBlur) input.addEventListener('blur', component.onBlur);
  if (component.onChange) {
    input.addEventListener('input', (e) => component.onChange(e.target.value));
  }
  
  div.appendChild(label);
  div.appendChild(input);
  
  return div;
}

async function handleSubmit(formId, formData) {
  try {
    const data = Object.fromEntries(formData);
    const result = await sdk.submitForm(formId, data);
    
    if (result.success) {
      alert('Form submitted successfully!');
    } else {
      alert('Submission failed: ' + result.message);
    }
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// Load form on page load
loadForm();
```

## Best Practices

### 1. Environment Configuration

```typescript
// Use environment variables for configuration
configureAnalytics({
  apiEndpoint: process.env.ANALYTICS_ENDPOINT,
  enableAPITracking: process.env.NODE_ENV === 'production'
});
```

### 2. Error Handling

```typescript
import { 
  ServerError, 
  NetworkError, 
  ValidationError 
} from 'form-builder-sdk';

try {
  const form = await sdk.getForm(stackKey, formId, environment);
} catch (error) {
  if (error instanceof NetworkError) {
    // Handle network issues
    showOfflineMessage();
  } else if (error instanceof ServerError) {
    // Handle server errors
    showServerErrorMessage();
  } else if (error instanceof ValidationError) {
    // Handle validation errors
    showValidationError(error.field);
  }
}
```

### 3. Performance Optimization

```typescript
// Cache form data
const formCache = new Map();

async function getFormCached(stackKey: string, formId: string, env: string) {
  const cacheKey = `${stackKey}-${formId}-${env}`;
  
  if (formCache.has(cacheKey)) {
    return formCache.get(cacheKey);
  }
  
  const form = await sdk.getForm(stackKey, formId, env);
  if (form) {
    formCache.set(cacheKey, form);
  }
  
  return form;
}
```

### 4. Analytics Data Management

```typescript
import { analyticsSDK } from 'form-builder-sdk';

// Export analytics periodically
setInterval(() => {
  const analytics = analyticsSDK.exportAnalytics();
  // Send to your analytics service
  sendToAnalyticsService(analytics);
  // Clear local data
  analyticsSDK.clearAnalyticsData();
}, 60000); // Every minute
```

### 5. Type Safety

```typescript
import type { 
  TrackedFormData,
  FormSubmissionResponse 
} from 'form-builder-sdk';

// Use types for better IDE support
const form: TrackedFormData = await sdk.getFormWithTracking(formData);
const result: FormSubmissionResponse = await sdk.submitForm(formId, data);
```

---

For more examples, see the [example.ts](./example.ts) file in the repository.


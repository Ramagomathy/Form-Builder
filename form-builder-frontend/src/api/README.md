# API Module

This folder contains all API-related functions for the Form Builder application. Functions are organized by domain for easy maintenance and updates.

## 📁 Structure

```
api/
├── index.ts              # Central export point for all API functions
├── formOperations.ts     # Form save and publish operations
├── formManagement.ts     # Form CRUD operations (create, update, delete)
├── formsApi.ts           # Form fetching and field operations (get, search, CRUD)
├── projectApi.ts         # Project connection (deploy target stored on the form)
├── publishApi.ts         # Publish operations (get, update, delete, republish)
├── SamplePublish.json    # Example publish payload
└── README.md            # This file
```

## 📝 Files Overview

### `index.ts`
Central export point for all API functions. Import from this file to access any API function.

**Example:**
```typescript
import { saveForm, publishForm, createNewForm } from '@/api';
```

---

### `formOperations.ts`
Handles form save and publish operations.

**Functions:**
- `saveForm(formData, pages)` - Save current form state
- `publishForm(formData, pages, projectData, selectedEnvironments)` - Publish form to environments

**Usage:**
```typescript
import { saveForm, publishForm } from '@/api';

// Save form
await saveForm(
  { id: '123', title: 'My Form', description: 'Form desc', type: 'single' },
  pages
);

// Publish form
await publishForm(
  formData,
  pages,
  { isConnected: true, projectKey: 'proj-1a2b3c4d5e', region: 'us', projectName: 'My Project' },
  ['development', 'production']
);
```

---

### `formManagement.ts`
Handles form lifecycle management (create, update type).

**Functions:**
- `createNewForm(formData)` - Create a new form
- `updateFormType(uid, type?, connectivityOptions?)` - Change form type and/or the form's project connection

**Usage:**
```typescript
import { createNewForm, updateFormType } from '@/api';

// Create new form
const newForm = await createNewForm({
  name: 'Contact Form',
  description: 'A simple contact form',
  type: 'single'
});

// Update form type
await updateFormType('form-uid-123', 'multiple');

// Update form type and the project connection in one call
await updateFormType('form-uid-123', 'multiple', {
  project_name: 'My Project',
  project_key: 'proj-1a2b3c4d5e',
  access_token: 'tok-xxxxxxxx',
  region: 'us',
});
```

**Note:** `formManagement.ts` still declares the old `stack_*` names in its local
`ConnectivityOptions` interface. The shape the service actually stores is the one in
`projectApi.ts` (`project_name`, `project_key`, `access_token`, `region`,
`environments`) - prefer `saveProjectConnection()` for project connections.

**Form Type Change Behavior:**
When changing form types, the backend should handle field preservation:

- **Single → Multiple**: 
  - Preserve all existing fields from the single page
  - Create a new multi-page structure with Page 1 containing all the fields
  - Return the updated form data with the new pages array
  
- **Multiple → Single**:
  - Merge all fields from all pages into a single page
  - Maintain field order (Page 1 fields first, then Page 2, etc.)
  - Return the updated form data with a single page containing all fields

After calling `updateFormType`, the frontend will call `getFormData` to fetch the updated pages structure and update Redux state so the builder displays the preserved fields correctly.

---

### `formsApi.ts`
Handles fetching and searching forms.

**Functions:**
- `getForms()` - Get all available forms/templates
- `getFormById(formId)` - Get a specific form by ID
- `searchForms(query)` - Search forms by query string
- `getFormData(formId)` - Get complete form data including pages and components

**Usage:**
```typescript
import { getForms, getFormById, searchForms, getFormData } from '@/api';

// Get all forms
const allForms = await getForms();

// Get specific form
const form = await getFormById('123');

// Search forms
const results = await searchForms('contact');

// Get complete form data with pages and components
const formData = await getFormData('123');
// Returns: { form: {...}, pages: [...], timestamp: "...", version: "1.0" }
```

**Note:** 
- `getForms()`, `getFormById()`, and `searchForms()` return data from `/templates/formTemplates.ts`
- `getFormData()` returns complete form data from `/templates/formDataTemplates.ts`
- Replace with actual API calls when backend is ready

---

### `projectApi.ts`
Handles the project connection - the deployment target a form is published to. The
connection lives on the form document itself (`connectivity_options`) and is served by
form-builder-service; no external CMS is involved. Environments are declared as part of
the connection rather than discovered from a third party.

**Functions:**
- `saveProjectConnection(formId, connection)` - Persist the connection on the form and return the environments now available for publishing
- `getProjectConnection(formId)` - Read the stored connection, or `null` when the form has no project yet
- `refreshEnvironments(formId)` - Re-read the environments the form's project exposes
- `fromConnectivityOptions(options)` / `toConnectivityOptions(connection)` - Map between the stored snake_case document and the camelCase shape the UI works with
- `toEnvironments(names)` - Turn environment names into the `{ name, uid }` records the UI renders

**Constants:**
- `DEFAULT_ENVIRONMENTS` - `['development', 'staging', 'production']`, used when a project declares none of its own
- `PROJECT_REGIONS` - Selectable regions (`us`, `eu`, `ap`); purely descriptive metadata

**Usage:**
```typescript
import { saveProjectConnection, getProjectConnection, refreshEnvironments } from '@/api';

// Save a project connection against a form
const { environments } = await saveProjectConnection('form-uid-123', {
  projectName: 'My Project',
  projectKey: 'proj-1a2b3c4d5e',
  accessToken: 'tok-xxxxxxxx',
  region: 'us',
  environments: ['development', 'staging', 'production'],
});

// Read it back (null when no project is connected yet)
const connection = await getProjectConnection('form-uid-123');

// Re-read the available environments
const { environments: envs } = await refreshEnvironments('form-uid-123');
```

**Stored shape** (`connectivity_options` on the form document):
```json
{
  "project_name": "My Project",
  "project_key": "proj-1a2b3c4d5e",
  "access_token": "tok-xxxxxxxx",
  "region": "us",
  "environments": ["development", "staging", "production"]
}
```

---

### `publishApi.ts`
Handles publish records for a form.

**Functions:**
- `getAllPublishes(formId?)` - List publishes, optionally scoped to one form
- `getPublishById(publishId, formId?)` - Fetch a single publish record
- `updatePublish(formId, publishId, pages?, environments?)` - Update an existing publish
- `deletePublish(formId, publishId)` - Delete a publish (unpublish from its environments)
- `republish(formId, publishId, environments?)` - Republish to the same or different environments

**Usage:**
```typescript
import { getAllPublishes, republish } from '@/api';

// All publishes for a form
const { publishes, count } = await getAllPublishes('form-uid-123');

// Republish to a different set of environments
await republish('form-uid-123', 'publish-uid-456', ['staging', 'production']);
```

---

## 🔄 Updating API Functions

### Current State
All functions currently **console log data and show alerts**. They are ready to be replaced with actual API calls.

### How to Update

Each function has a clearly marked `TODO` section showing where to add the actual API call:

```typescript
// TODO: Replace with actual API call
// Example:
// const response = await fetch('/api/forms/save', {
//   method: 'POST',
//   headers: { 'Content-Type': 'application/json' },
//   body: JSON.stringify(payload),
// });
// 
// if (!response.ok) {
//   throw new Error('Failed to save form');
// }
// 
// return await response.json();
```

### Steps to Replace:

1. **Open the relevant API file** (`formOperations.ts`, `formManagement.ts`, or `formsApi.ts`)
2. **Find the TODO comment** in the function you want to update
3. **Replace the TODO section** with your actual API call
4. **Keep the function signature** - don't change parameters or return types
5. **Test thoroughly** - ensure error handling works correctly

### Example Replacement:

**Before:**
```typescript
export const saveForm = async (formData, pages) => {
  const payload = { form: formData, pages };
  console.log('Save Form Data:', payload);

  
  alert('Form saved!');
};
```

**After:**
```typescript
export const saveForm = async (formData, pages) => {
  const payload = { form: formData, pages };
  
  const response = await fetch('/api/forms/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  
  if (!response.ok) {
    throw new Error('Failed to save form');
  }
  
  return await response.json();
};
```

---

## 🧪 Testing

After updating an API function:

1. **Test the happy path** - Verify successful operations work
2. **Test error cases** - Ensure error handling is correct
3. **Check console logs** - Verify proper logging
4. **Update types if needed** - If API response differs from mock

---

## 📦 Import Patterns

### ✅ Recommended
```typescript
// Import from central index
import { saveForm, publishForm } from '@/api';
```

### ❌ Not Recommended
```typescript
// Avoid importing from individual files
import { saveForm } from '@/api/formOperations';
```

---

## 🔐 Security Notes

- **Never commit API keys** or tokens to the repository
- Use environment variables for sensitive data
- Validate all inputs before sending to API
- Handle errors gracefully without exposing sensitive info

---

## 📚 TypeScript Types

All API functions are fully typed. Import types when needed:

```typescript
import type { ProjectConnection, ProjectEnvironment, ConnectivityOptions } from '@/api';
```

---

## 🤝 Contributing

When adding new API functions:

1. Add to the appropriate file (or create a new one if it's a new domain)
2. Export from `index.ts`
3. Add documentation to this README
4. Include TODO comments for future API integration
5. Add proper TypeScript types
6. Include example usage

---

## 📞 Support

If you need help updating the API functions, refer to:
- Function comments in the source files
- TypeScript type definitions
- Example usage in the components


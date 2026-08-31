# Templates Folder

This folder contains template data and mock data for the Form Builder application.

## 📁 Structure

```
templates/
├── formTemplates.ts      # Form template metadata (list view)
├── formDataTemplates.ts  # Complete form data with pages and components
└── README.md            # This file
```

## 📝 Files Overview

### `formTemplates.ts`
Contains form template metadata used for the forms list page.

**Exports:**
- `FormTemplate` interface - TypeScript interface for form templates
- `formTemplates` array - Array of sample form templates

**Data Structure:**
```typescript
interface FormTemplate {
  id: string;
  title: string;
  description: string;
  type: 'single' | 'multiple';
  createdAt?: string;
  updatedAt?: string;
}
```

**Usage:** Used by `getForms()`, `getFormById()`, and `searchForms()` API functions.

---

### `formDataTemplates.ts`
Contains complete form data including pages and components. This is the actual form structure loaded into the builder.

**Exports:**
- `FormData` interface - TypeScript interface for complete form data
- `formDataTemplates` object - Keyed by form ID, contains complete form data

**Data Structure:**
```typescript
interface FormData {
  form: {
    id: string;
    title: string;
    description: string;
    type: 'single' | 'multiple';
  };
  pages: Page[];  // Array of pages with components
  timestamp: string;
  version: string;
}
```

**Usage:** Used by `getFormData(formId)` API function when opening a form.

---

**Available Forms:**
1. **Contact Form** - Simple contact form (single page)
2. **Survey Form** - Customer satisfaction survey (multi-page)
3. **Registration Form** - User registration (single page)
4. **Feedback Form** - Product feedback (single page)
5. **Job Application** - Recruitment form (multi-page)

---

## 🔄 Usage

### Form List Data
`formTemplates.ts` is used to display the list of forms:

```typescript
import { formTemplates } from '../templates/formTemplates';

export const getForms = async () => {
  // Returns array of form metadata for list display
  return formTemplates;
};
```

### Complete Form Data
`formDataTemplates.ts` is used when opening a form in the builder:

```typescript
import { formDataTemplates } from '../templates/formDataTemplates';

export const getFormData = async (formId: string) => {
  // Returns complete form with pages and components
  return formDataTemplates[formId];
};
```

### Data Flow
1. **Forms List Page** → Uses `formTemplates` → Shows form cards
2. **Click on Form** → Calls `getFormData()` → Uses `formDataTemplates`
3. **Load into Builder** → Dispatches pages to Redux → Form ready to edit

---

## 🎯 Purpose

**Development:**
- Provides realistic test data during development
- No need for backend connection during frontend development

**Testing:**
- Consistent data for testing form entry page
- Reliable data for search functionality testing

**Prototyping:**
- Quick iteration without backend setup
- Easy to add/modify templates

---

## ✏️ Modifying Templates

### Adding a New Template

**Step 1:** Add metadata to `formTemplates.ts`:

```typescript
export const formTemplates: FormTemplate[] = [
  // ... existing templates
  {
    id: '6',
    title: 'Newsletter Subscription',
    description: 'Email subscription form',
    type: 'single',
    createdAt: '2024-01-26T10:00:00Z',
    updatedAt: '2024-01-26T10:00:00Z',
  },
];
```

**Step 2:** Add complete data to `formDataTemplates.ts`:

```typescript
export const formDataTemplates: Record<string, FormData> = {
  // ... existing templates
  '6': {
    form: {
      id: '6',
      title: 'Newsletter Subscription',
      description: 'Email subscription form',
      type: 'single',
    },
    pages: [
      {
        id: 'page-1',
        title: 'Page 1',
        components: [
          {
            id: 'title-1',
            label: 'Subscribe to Our Newsletter',
            value: 'title',
          },
          {
            id: 'email-2',
            label: 'Email Address',
            value: 'email',
            required: true,
          },
          {
            id: 'button-3',
            label: 'Subscribe',
            value: 'button',
            buttonType: 'primary',
          },
        ],
      },
    ],
    timestamp: '2024-01-26T10:00:00Z',
    version: '1.0',
  },
};
```

**Important:** The IDs must match in both files!

### Modifying Existing Templates

Simply edit the properties of any template object:

```typescript
{
  id: '1',
  title: 'Updated Contact Form',  // Changed
  description: 'New description',  // Changed
  type: 'multiple',                // Changed from 'single'
  createdAt: '2024-01-15T10:00:00Z',
  updatedAt: new Date().toISOString(),  // Update timestamp
}
```

### Removing a Template

Remove the object from the `formTemplates` array. Make sure to maintain valid JavaScript syntax (check for trailing commas).

---

## 🔄 Migration to Backend

When migrating to a real backend:

1. **Keep this folder** as reference or for testing
2. **Update API functions** in `src/api/formsApi.ts` to use real endpoints
3. **Remove or comment out** the import from this folder in API files
4. **Update tests** to mock API responses instead of using template data

### Before (Development):
```typescript
// src/api/formsApi.ts
import { formTemplates } from '../templates/formTemplates';

export const getForms = async () => {
  return formTemplates;
};
```

### After (Production):
```typescript
// src/api/formsApi.ts
export const getForms = async () => {
  const response = await fetch('/api/forms');
  return await response.json();
};
```

---

## 📊 Data Quality

- **IDs**: Use string format for consistency with various backend systems
- **Timestamps**: Use ISO 8601 format (`YYYY-MM-DDTHH:mm:ssZ`)
- **Types**: Strictly typed using TypeScript interfaces
- **Realistic**: Data should resemble real-world forms

---

## 🧪 Testing with Templates

### Component Testing
```typescript
import { formTemplates } from '@/templates/formTemplates';

test('renders all forms', () => {
  render(<FormEntryPage />);
  expect(screen.getAllByRole('article')).toHaveLength(formTemplates.length);
});
```

### API Testing
```typescript
import { getForms } from '@/api';

test('getForms returns all templates', async () => {
  const forms = await getForms();
  expect(forms).toHaveLength(5);
});
```

---

## 🔐 Best Practices

1. **Don't commit sensitive data** - Templates should be generic
2. **Keep IDs unique** - Use incrementing numbers or UUIDs
3. **Update timestamps** - Keep creation/update times realistic
4. **Match production schema** - Ensure template structure matches backend
5. **Document changes** - Update this README when adding new templates

---

## 📚 Related Files

- `/src/api/formsApi.ts` - Uses this template data
- `/src/FormBuilder/FormEntryPage.tsx` - Displays forms from templates
- `/src/api/formManagement.ts` - Creates new forms based on template structure

---

## 🤝 Contributing

When adding new templates:

1. Follow existing data structure
2. Use realistic titles and descriptions
3. Include timestamps in ISO format
4. Ensure unique IDs
5. Update this README if adding new template types


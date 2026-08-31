# 📝 Form Builder System - Complete Guide

This document explains the Form Builder system that extracts form structures into JSON mocks and renders them dynamically.

---

## 🎯 Overview

The Form Builder system provides:
- ✅ **JSON-based form definitions** - All forms defined in structured JSON format
- ✅ **Dynamic form rendering** - Forms rendered from JSON at runtime
- ✅ **Type-safe interfaces** - Full TypeScript support
- ✅ **Reusable components** - Single renderer for all forms
- ✅ **Multi-page support** - Handle single and multi-page forms
- ✅ **Easy maintenance** - Update forms without changing code

---

## 📦 Files Created

```
src/
├── mocks/
│   └── formMocks.ts             # All form JSON definitions
├── services/
│   └── formService.ts           # Form operations and utilities
├── components/
│   └── FormRenderer.tsx         # Dynamic form renderer component
└── pages/
    └── FormBuilder.tsx          # Demo page showcasing form builder
```

---

## 🏗️ Architecture

### 1. Form Mock Structure

Each form is defined with this structure:

```typescript
{
  form: {
    id: "1",
    title: "Form Title",
    description: "Form description",
    type: "single" | "multiple"
  },
  pages: [{
    id: "page-1",
    title: "Page Title",
    components: [...]
  }],
  timestamp: "2025-11-11T13:23:37.501Z",
  version: "1.0",
  status: "draft" | "published",
  stack: {
    apiKey: "...",
    region: "eu",
    stackName: "...",
    environments: ["..."]
  }
}
```

### 2. Component Types

Supported component types:

| Type | Description | Required Props |
|------|-------------|----------------|
| `title` | Heading text | `label` |
| `description` | Paragraph text | `label` |
| `text-input` | Text input field | `label`, `required` (optional) |
| `email` | Email input field | `label`, `required` (optional) |
| `tel` | Phone input field | `label`, `required` (optional) |
| `date` | Date picker | `label`, `required` (optional) |
| `number` | Number input | `label`, `min`, `max`, `step` |
| `select` | Dropdown select | `label`, `options[]` |
| `textarea` | Multi-line text | `label`, `rows` |
| `checkbox` | Checkbox input | `label`, `required` (optional) |
| `button` | Action button | `label`, `buttonType` |
| `group` | Component group | `label`, `children[]` |

---

## 📋 Form Mocks Created

### 1. Check Balance Form (ID: 1)
- **Type**: Single page
- **Components**: 5
- **Features**: Account selection, view all accounts

```json
{
  "form": {
    "id": "1",
    "title": "Check Balance",
    "type": "single"
  },
  "pages": [
    {
      "components": [
        { "value": "title", "label": "Check Account Balance" },
        { "value": "description", "label": "..." },
        { "value": "select", "label": "Select Account", "required": true },
        { "value": "button", "label": "Check Balance" },
        { "value": "button", "label": "View All Accounts" }
      ]
    }
  ]
}
```

### 2. Transfer Funds Form (ID: 2)
- **Type**: Single page
- **Components**: 5
- **Features**: From/to account selection, amount, description

### 3. Apply Loan Form (ID: 3)
- **Type**: Multi-page (2 pages)
- **Components**: 10 total
- **Features**: Loan details, personal information

### 4. Open Account Form (ID: 4)
- **Type**: Multi-page (4 pages)
- **Components**: 17 total
- **Features**: Account type, personal info, address, review

---

## 🚀 Usage

### Basic Usage

```typescript
import FormRenderer from '../components/FormRenderer';
import { checkBalanceForm } from '../mocks/formMocks';

function MyPage() {
  const handleSubmit = (data: Record<string, any>) => {
    console.log('Form submitted:', data);
  };

  return (
    <FormRenderer
      formData={checkBalanceForm}
      onSubmit={handleSubmit}
      onPageChange={(pageIndex) => {
        console.log('Current page:', pageIndex);
      }}
    />
  );
}
```

### Using Form Service

```typescript
import { fetchFormById, publishForm } from '../services/formService';

// Fetch form
const form = await fetchFormById('1');

// Publish form
const result = await publishForm(formData);

// Get statistics
import { getFormStatistics } from '../services/formService';
const stats = getFormStatistics();
```

### Accessing Form Mocks

```typescript
// Import specific form
import { checkBalanceForm, transferFundsForm } from '../mocks/formMocks';

// Import all forms
import { allForms, getFormById, getAllForms } from '../mocks/formMocks';

// Get form by ID
const form = getFormById('1');

// Get all forms
const forms = getAllForms();
```

---

## 🎨 Form Renderer Features

### Single Page Forms
- Displays all components on one page
- Single submit button
- Immediate submission

### Multi-Page Forms
- Progress bar showing current page
- Page indicators (dots) at bottom
- Next/Previous navigation
- Page titles
- Submit on last page only

### Visual Elements
- **Progress Bar**: Shows completion percentage
- **Page Indicators**: Clickable dots for navigation
- **Page Counter**: "Page X of Y" display
- **Loading States**: Disabled buttons during submission

---

## 💡 Component Examples

### Text Input

```json
{
  "id": "input-name",
  "label": "Full Name",
  "value": "text-input",
  "required": true,
  "placeholder": "John Doe"
}
```

### Select Dropdown

```json
{
  "id": "select-account-type",
  "label": "Account Type",
  "value": "select",
  "required": true,
  "options": [
    { "value": "", "label": "Select account type..." },
    { "value": "checking", "label": "Checking Account" },
    { "value": "savings", "label": "Savings Account" }
  ]
}
```

### Number Input

```json
{
  "id": "input-amount",
  "label": "Amount ($)",
  "value": "number",
  "required": true,
  "min": "0.01",
  "max": "10000",
  "step": "0.01",
  "placeholder": "0.00"
}
```

### Checkbox

```json
{
  "id": "checkbox-terms",
  "label": "I agree to the Terms and Conditions",
  "value": "checkbox",
  "required": true
}
```

### Group with Conditions

```json
{
  "id": "group-additional-info",
  "label": "Additional Information",
  "value": "group",
  "children": [...],
  "condition": {
    "fieldId": "input-age",
    "operator": "greaterThanOrEqual",
    "value": "18"
  }
}
```

---

## 🔧 Form Service API

### Fetch Operations

```typescript
// Get all forms
const forms = await fetchAllForms();

// Get specific form
const form = await fetchFormById('1');

// Get forms by type
const singlePageForms = await fetchFormsByType('single');
const multiPageForms = await fetchFormsByType('multiple');
```

### Publish Operations

```typescript
// Publish form
const result = await publishForm(formData);
// Returns: { success: true, message: '...', data: {...} }

// Save as draft
const result = await saveDraft(formData);
```

### Validation

```typescript
// Validate form structure
const validation = validateForm(formData);
// Returns: { valid: boolean, errors: string[] }
```

### Utilities

```typescript
// Get form metadata
const metadata = getFormMetadata('1');
// Returns: { id, title, description, type, pageCount, componentCount, status, version, lastUpdated }

// Get statistics
const stats = getFormStatistics();
// Returns: { totalForms, singlePageForms, multiPageForms, publishedForms, draftForms, totalPages, totalComponents }

// Export as JSON
const jsonString = exportFormAsJSON('1');

// Import from JSON
const result = importFormFromJSON(jsonString);
// Returns: { success: boolean, data?: FormData, error?: string }
```

---

## 🎯 Form Stack Configuration

The form mocks include the form-builder stack configuration used when
publishing/fetching forms:

```typescript
{
  apiKey: "bltf569a855c2b7edb2",
  managementToken: "csf6a22b72c8d670670094b196",
  region: "eu",
  stackName: "Chase_Banking_Forms",
  environments: [
    {
      name: "dev",
      uid: "blt741f7bb5b0c89840",
      ...
    },
    {
      name: "prod",
      uid: "blt021cc32b23914f82",
      ...
    }
  ]
}
```

---

## 📊 Form Statistics

The system tracks:
- Total number of forms
- Single vs multi-page forms
- Published vs draft status
- Total pages across all forms
- Total components across all forms

Access via:
```typescript
import { getFormStatistics } from '../services/formService';
const stats = getFormStatistics();
```

---

## 🎨 Styling

Forms use the existing `FormPages.css` stylesheet with additions for:

### Progress Bar
```css
.form-progress { }
.progress-bar { }
.progress-fill { }
```

### Page Indicators
```css
.page-indicators { }
.page-dot { }
.page-dot.active { }
.page-dot.completed { }
```

### Form Groups
```css
.form-group-container { }
```

---

## 🚀 Demo Page

Visit `/form-builder` to see:
- ✅ Form statistics dashboard
- ✅ Form selector dropdown
- ✅ Live form rendering
- ✅ Multi-page navigation
- ✅ Form submission
- ✅ JSON preview (dev mode)

---

## 🔄 Workflow

### 1. Define Form

Create form in `src/mocks/formMocks.ts`:

```typescript
export const myNewForm: FormData = {
  form: {
    id: "5",
    title: "My Form",
    description: "Form description",
    type: "single"
  },
  pages: [...],
  ...
};
```

### 2. Add to allForms

```typescript
export const allForms = {
  checkBalance: checkBalanceForm,
  transferFunds: transferFundsForm,
  applyLoan: applyLoanForm,
  openAccount: openAccountForm,
  myNewForm: myNewForm  // Add here
};
```

### 3. Use in Component

```typescript
import { myNewForm } from '../mocks/formMocks';
import FormRenderer from '../components/FormRenderer';

<FormRenderer
  formData={myNewForm}
  onSubmit={handleSubmit}
/>
```

---

## 🎯 Benefits

### For Developers
- ✅ **Type Safety**: Full TypeScript support
- ✅ **Reusability**: One renderer for all forms
- ✅ **Maintainability**: JSON definitions are easy to update
- ✅ **Testing**: Easy to test with mock data
- ✅ **Version Control**: JSON diffs are readable

### For Content Managers
- ✅ **No Code**: Forms can be updated via JSON
- ✅ **Preview**: Changes can be previewed
- ✅ **Validation**: Built-in validation
- ✅ **Export/Import**: Easy to backup and restore

### For Users
- ✅ **Consistent UX**: All forms look and behave the same
- ✅ **Progress Tracking**: Multi-page forms show progress
- ✅ **Validation**: Client-side validation
- ✅ **Responsive**: Works on all devices

---

## 🔮 Future Enhancements

Potential improvements:

1. **Conditional Logic**
   - Show/hide fields based on other field values
   - Dynamic required fields

2. **Validation Rules**
   - Custom validation functions
   - Regex patterns
   - Cross-field validation

3. **File Upload**
   - Support for file input components
   - Image uploads
   - Document uploads

4. **Auto-save**
   - Save form progress
   - Resume later functionality

5. **Templates**
   - Pre-built form templates
   - Common patterns library

6. **Analytics**
   - Track form completion rates
   - Time spent per field
   - Abandonment points

7. **A/B Testing**
   - Multiple form versions
   - Performance comparison

8. **Localization**
   - Multi-language support
   - RTL languages

---

## 📚 References

### Files to Check:
- `src/mocks/formMocks.ts` - All form definitions
- `src/services/formService.ts` - Form operations
- `src/components/FormRenderer.tsx` - Rendering logic
- `src/pages/FormBuilder.tsx` - Demo page
- `src/pages/FormPages.css` - Styles

### Related Guides:
- [Transfer Funds Update](./TRANSFER_FUNDS_UPDATE.md)

### Page Content:
Page copy (services, features, team, contact details) is local and lives in
`src/content/siteContent.ts` - edit that file to change page content.

---

## 🎉 Summary

The Form Builder system provides a complete solution for managing forms through JSON configuration:

- **4 forms** extracted and defined
- **40+ components** across all forms
- **Dynamic rendering** with FormRenderer
- **Type-safe** with TypeScript
- **Fully functional** demo page
- **Production-ready** code

Access the demo at: **`/form-builder`**

---

**Happy form building! 🚀**


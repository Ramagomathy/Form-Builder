# Form to HTML Converter

This document describes the **Form to HTML Converter** utility that transforms JSON form definitions into HTML output.

## Overview

The Form to HTML Converter (`src/utils/formToHtmlConverter.ts`) provides utilities to convert form JSON data structures into various HTML formats. This is useful for:

- 📧 Email templates with form data
- 📄 PDF generation from forms
- 🌐 Static HTML export
- 📝 Documentation generation
- 💾 Archival of submitted data
- 🧪 Automated testing

## Features

✅ **Multiple Output Formats** - Full forms, static HTML, or submitted data displays
✅ **Customizable Styling** - Choose from default, modern, or minimal themes
✅ **Type Safety** - Full TypeScript support
✅ **All Field Types** - Supports text, email, select, textarea, checkbox, and more
✅ **Download Function** - Export forms as HTML files
✅ **Live Preview** - Interactive converter page at `/form-converter`

## Installation

The converter is already included in the project:

```typescript
import {
  formToHTML,
  formToStaticHTML,
  submittedDataToHTML,
  downloadFormAsHTML
} from './utils/formToHtmlConverter';
```

## API Reference

### formToHTML()

Convert form data to complete HTML with optional form tags and styles.

**Signature:**
```typescript
function formToHTML(
  formData: FormData,
  options?: ConversionOptions
): string
```

**Options:**
```typescript
interface ConversionOptions {
  includeStyles?: boolean;      // Include CSS styles (default: true)
  includeFormTag?: boolean;     // Wrap in <form> tag (default: true)
  includeSubmitButton?: boolean; // Add submit button (default: true)
  className?: string;           // Container class (default: 'form-container')
  theme?: 'default' | 'modern' | 'minimal'; // Visual theme (default: 'default')
}
```

**Example:**
```typescript
import { formToHTML } from './utils/formToHtmlConverter';
import { contactUsForm } from './mocks/formMocks';

// Basic usage
const html = formToHTML(contactUsForm);

// Custom options
const customHtml = formToHTML(contactUsForm, {
  includeStyles: true,
  includeFormTag: true,
  includeSubmitButton: true,
  theme: 'modern'
});

console.log(html);
```

**Output:**
```html
<style>
  .form-container { max-width: 600px; margin: 0 auto; ... }
  .form-title { font-size: 2rem; ... }
  ...
</style>

<div class="form-container">
  <h1 class="form-title">Contact Us</h1>
  <p class="form-description">Get in touch with our customer support team</p>
  <form id="form-5" method="POST">
    <div class="form-group">
      <label class="form-label" for="input-name">
        Full Name<span class="required">*</span>
      </label>
      <input
        type="text"
        id="input-name"
        name="input-name"
        class="form-input"
        placeholder="John Doe"
        required
      />
    </div>
    ...
    <button type="submit" class="form-button">Submit</button>
  </form>
</div>
```

### formToStaticHTML()

Convert form to static HTML without form tags (useful for documentation).

**Signature:**
```typescript
function formToStaticHTML(formData: FormData): string
```

**Example:**
```typescript
import { formToStaticHTML } from './utils/formToHtmlConverter';
import { checkBalanceForm } from './mocks/formMocks';

const staticHtml = formToStaticHTML(checkBalanceForm);
// Returns HTML with styles but no <form> tag or submit button
```

### submittedDataToHTML()

Convert submitted form data into a formatted HTML display.

**Signature:**
```typescript
function submittedDataToHTML(
  formData: FormData,
  submittedValues: Record<string, any>
): string
```

**Example:**
```typescript
import { submittedDataToHTML } from './utils/formToHtmlConverter';
import { contactUsForm } from './mocks/formMocks';

const submittedValues = {
  'input-name': 'John Doe',
  'input-email': 'john@example.com',
  'input-phone': '(555) 123-4567',
  'select-subject': 'account',
  'textarea-message': 'I have a question about my account.',
  'checkbox-newsletter': true
};

const html = submittedDataToHTML(contactUsForm, submittedValues);
```

**Output:**
```html
<style>
  .submission-container { max-width: 600px; ... }
  .submission-title { font-size: 1.5rem; color: #16a34a; ... }
  ...
</style>

<div class="submission-container">
  <h2 class="submission-title">✓ Form Submitted Successfully</h2>
  <p>Thank you for submitting the form. Here are your details:</p>
  
  <div class="submission-item">
    <div class="submission-label">Full Name</div>
    <div class="submission-value">John Doe</div>
  </div>
  
  <div class="submission-item">
    <div class="submission-label">Email Address</div>
    <div class="submission-value">john@example.com</div>
  </div>
  ...
  
  <p style="margin-top: 2rem; font-size: 0.875rem; color: #6b7280;">
    Submitted at: 11/12/2025, 10:30:00 AM
  </p>
</div>
```

### downloadFormAsHTML()

Download form as a complete HTML file.

**Signature:**
```typescript
function downloadFormAsHTML(
  formData: FormData,
  filename?: string
): void
```

**Example:**
```typescript
import { downloadFormAsHTML } from './utils/formToHtmlConverter';
import { transferFundsForm } from './mocks/formMocks';

// Download with auto-generated filename
downloadFormAsHTML(transferFundsForm);
// Downloads: "transfer-funds.html"

// Download with custom filename
downloadFormAsHTML(transferFundsForm, 'my-transfer-form.html');
// Downloads: "my-transfer-form.html"
```

**Generated File:**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Transfer Funds</title>
</head>
<body>
  [Full HTML from formToHTML()]
</body>
</html>
```

## Themes

The converter supports three built-in themes:

### Default Theme
Standard professional styling with blue accents.

```typescript
formToHTML(formData, { theme: 'default' });
```

### Modern Theme
Gradient background with purple/blue colors.

```typescript
formToHTML(formData, { theme: 'modern' });
```

### Minimal Theme
Clean, minimal design with bottom borders only.

```typescript
formToHTML(formData, { theme: 'minimal' });
```

## Supported Field Types

The converter supports all form field types:

| Field Type | HTML Element | Notes |
|------------|--------------|-------|
| title | `<h1>` | Form title |
| description | `<p>` | Form description |
| text-input | `<input type="text">` | Standard text input |
| email | `<input type="email">` | Email with validation |
| tel | `<input type="tel">` | Phone number |
| number | `<input type="number">` | Numeric input with min/max/step |
| date | `<input type="date">` | Date picker |
| select | `<select>` | Dropdown with options |
| textarea | `<textarea>` | Multi-line text |
| checkbox | `<input type="checkbox">` | Single checkbox |
| button | `<button>` | Submit or action button |
| group | `<div>` | Grouped fields |

## Use Cases

### 1. Email Confirmation Templates

```typescript
import { submittedDataToHTML } from './utils/formToHtmlConverter';

async function sendConfirmationEmail(formData, submittedValues, userEmail) {
  const html = submittedDataToHTML(formData, submittedValues);
  
  await emailService.send({
    to: userEmail,
    subject: `Confirmation: ${formData.form.title}`,
    html: html
  });
}
```

### 2. PDF Generation

```typescript
import { formToStaticHTML } from './utils/formToHtmlConverter';
import puppeteer from 'puppeteer';

async function generateFormPDF(formData) {
  const html = formToStaticHTML(formData);
  
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setContent(html);
  await page.pdf({ path: 'form.pdf', format: 'A4' });
  await browser.close();
}
```

### 3. Static Site Export

```typescript
import { downloadFormAsHTML } from './utils/formToHtmlConverter';
import { allForms } from './mocks/formMocks';

// Export all forms as HTML files
Object.values(allForms).forEach(form => {
  downloadFormAsHTML(form);
});
```

### 4. Documentation Generation

```typescript
import { formToStaticHTML } from './utils/formToHtmlConverter';
import fs from 'fs';

function generateFormDocs() {
  const forms = Object.values(allForms);
  let documentation = '<h1>Form Documentation</h1>';
  
  forms.forEach(form => {
    documentation += `<h2>${form.form.title}</h2>`;
    documentation += formToStaticHTML(form);
  });
  
  fs.writeFileSync('form-docs.html', documentation);
}
```

### 5. Archival of Submissions

```typescript
import { submittedDataToHTML } from './utils/formToHtmlConverter';

function archiveSubmission(formData, submissionData, submissionId) {
  const html = submittedDataToHTML(formData, submissionData);
  const filename = `submission-${submissionId}.html`;
  
  // Save to archive storage
  archiveStorage.save(filename, html);
}
```

## Interactive Converter Page

Access the visual converter at: `http://localhost:5173/form-converter`

**Features:**
- ✅ Select any form from dropdown
- ✅ Choose conversion type (full/static/submitted)
- ✅ Toggle CSS styles
- ✅ Select theme
- ✅ Live preview of HTML output
- ✅ Copy HTML to clipboard
- ✅ Download as HTML file
- ✅ Preview in new tab

## Advanced Customization

### Custom Styles

You can modify the converter to use custom CSS:

```typescript
// In formToHtmlConverter.ts
function getStyles(theme: string = 'default'): string {
  const baseStyles = `
    /* Your custom CSS here */
  `;
  
  return baseStyles;
}
```

### Custom Field Rendering

Extend the `componentToHTML` function to add custom field types:

```typescript
function componentToHTML(component: FormComponent, formId: string): string {
  switch (component.value) {
    case 'custom-field':
      return `
        <div class="custom-field">
          <!-- Your custom HTML -->
        </div>
      `;
    
    default:
      // Existing field types...
  }
}
```

## Integration with Other Services

### Email Service Integration

```typescript
import { submittedDataToHTML } from './utils/formToHtmlConverter';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransporter({
  // Email config
});

async function sendFormEmail(formData, submittedValues, recipient) {
  const html = submittedDataToHTML(formData, submittedValues);
  
  await transporter.sendMail({
    from: 'noreply@chasebank.com',
    to: recipient,
    subject: `Form Submission: ${formData.form.title}`,
    html: html
  });
}
```

### Database Storage

```typescript
import { submittedDataToHTML } from './utils/formToHtmlConverter';

async function saveSubmission(formData, submittedValues) {
  const html = submittedDataToHTML(formData, submittedValues);
  
  await database.submissions.create({
    formId: formData.form.id,
    formTitle: formData.form.title,
    data: submittedValues,
    htmlSnapshot: html,
    timestamp: new Date()
  });
}
```

## Performance Considerations

### Caching

For frequently converted forms, consider caching the HTML output:

```typescript
const htmlCache = new Map<string, string>();

function getCachedHTML(formId: string, formData: FormData): string {
  if (htmlCache.has(formId)) {
    return htmlCache.get(formId)!;
  }
  
  const html = formToHTML(formData);
  htmlCache.set(formId, html);
  return html;
}
```

### Large Forms

For forms with many fields, consider lazy loading or pagination:

```typescript
function formToHTMLWithPagination(formData: FormData, pageSize: number = 10) {
  // Split components into pages
  // Generate HTML for each page
  // Return paginated HTML
}
```

## Testing

### Unit Tests Example

```typescript
import { formToHTML, submittedDataToHTML } from './utils/formToHtmlConverter';
import { contactUsForm } from './mocks/formMocks';

describe('formToHtmlConverter', () => {
  it('should convert form to HTML', () => {
    const html = formToHTML(contactUsForm);
    expect(html).toContain('<form');
    expect(html).toContain('Contact Us');
  });
  
  it('should include styles when requested', () => {
    const html = formToHTML(contactUsForm, { includeStyles: true });
    expect(html).toContain('<style>');
  });
  
  it('should convert submitted data to HTML', () => {
    const data = { 'input-name': 'John Doe' };
    const html = submittedDataToHTML(contactUsForm, data);
    expect(html).toContain('John Doe');
    expect(html).toContain('✓ Form Submitted Successfully');
  });
});
```

## Browser Compatibility

The converter generates HTML that works in:

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ All modern mobile browsers

## Limitations

1. **JavaScript Functionality**: Generated HTML is static and doesn't include form validation or submission logic
2. **File Uploads**: File input fields are not supported
3. **Dynamic Fields**: Conditional fields are rendered but conditions aren't evaluated
4. **Styling**: Custom CSS from your app won't be included automatically

## Roadmap

**Potential Future Enhancements:**
- [ ] Add more themes
- [ ] Support for file upload fields
- [ ] Include form validation JavaScript
- [ ] Export to other formats (Markdown, JSON, XML)
- [ ] Template system for custom layouts
- [ ] Internationalization support
- [ ] Accessibility improvements
- [ ] Print-optimized styling

## Summary

The Form to HTML Converter provides a powerful way to:

✅ **Convert Forms** - Transform JSON to HTML
✅ **Multiple Formats** - Full forms, static HTML, or submission displays
✅ **Customizable** - Three themes + custom styling
✅ **Type Safe** - Full TypeScript support
✅ **Easy to Use** - Simple API with sensible defaults
✅ **Production Ready** - Tested and documented

Perfect for email templates, PDF generation, documentation, and archival! 🎨

---

**Related Documentation:**
- [Analytics SDK Integration](./ANALYTICS_SDK_INTEGRATION.md)
- [Form Submission Integration](./FORM_SUBMISSION_INTEGRATION.md)
- [SDK Integration Complete](./SDK_INTEGRATION_COMPLETE.md)


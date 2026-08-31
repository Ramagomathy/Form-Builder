# Button Redirect Guide

The Form Builder SDK now supports automatic redirection for button components using the `redirectUrl` property.

## Overview

When a button component has a `redirectUrl` property, clicking the button will automatically redirect the user to the specified URL. This is useful for:
- Redirecting to external pages after form submission
- Navigating to different sections of your application
- Opening external documentation or resources
- Creating navigation buttons within forms

## Component Structure

Add the `redirectUrl` property to any button component:

```json
{
  "id": "submit-button",
  "label": "Submit and Continue",
  "htmlElement": "button",
  "buttonType": "submit",
  "redirectUrl": "https://example.com/thank-you"
}
```

## Properties

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `id` | string | Yes | Unique identifier for the button |
| `label` | string | Yes | Text displayed on the button |
| `htmlElement` | string | Yes | Must be "button" |
| `buttonType` | string | No | Button type: "button", "submit", or "reset" |
| `redirectUrl` | string | No | URL to redirect to when clicked |

## Usage Examples

### Basic Redirect Button

```json
{
  "id": "next-page-btn",
  "label": "Go to Next Page",
  "htmlElement": "button",
  "buttonType": "button",
  "redirectUrl": "/next-page"
}
```

### Submit with Redirect

```json
{
  "id": "submit-btn",
  "label": "Submit Form",
  "htmlElement": "button",
  "buttonType": "submit",
  "redirectUrl": "https://example.com/success"
}
```

### External Link Button

```json
{
  "id": "help-btn",
  "label": "Get Help",
  "htmlElement": "button",
  "buttonType": "button",
  "redirectUrl": "https://support.example.com"
}
```

## Complete Form Example

```typescript
import { FormBuilderSDK, parseFormToHTML } from '@pandikumakennady/form-builder-sdk';

const formData = {
  form: {
    id: 'contact-form',
    title: 'Contact Us',
    description: 'Send us a message',
    type: 'single'
  },
  pages: [
    {
      id: 'page-1',
      title: 'Contact Information',
      components: [
        {
          id: 'name',
          label: 'Your Name',
          htmlElement: 'input',
          type: 'text',
          required: true,
          placeholder: 'Enter your name'
        },
        {
          id: 'email',
          label: 'Email Address',
          htmlElement: 'input',
          type: 'email',
          required: true,
          placeholder: 'your.email@example.com'
        },
        {
          id: 'message',
          label: 'Message',
          htmlElement: 'textarea',
          required: true,
          placeholder: 'Type your message here...',
          rows: 5
        },
        {
          id: 'submit-btn',
          label: 'Send Message',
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
    }
  ],
  timestamp: new Date().toISOString(),
  version: '1.0',
  status: 'published',
  advanceAnalytics: false,
  stack: {
    apiKey: 'your-api-key',
    region: 'us',
    stackName: 'your-stack',
    environments: ['production']
  }
};

// Generate HTML with redirect buttons
const htmlString = parseFormToHTML(formData);
console.log(htmlString);
```

## Generated HTML

When a button with `redirectUrl` is rendered, the SDK generates:

```html
<button 
  type="submit" 
  class="form-button" 
  onclick="window.location.href='https://example.com/thank-you'; return false;"
>
  Send Message
</button>
```

## Behavior

- **Click Handler**: The button includes an `onclick` handler that sets `window.location.href` to the specified URL
- **Return False**: The handler returns `false` to prevent default form submission behavior when needed
- **Navigation**: Users are immediately redirected to the URL when they click the button
- **Works with All Button Types**: Compatible with `button`, `submit`, and `reset` button types

## Important Notes

1. **URL Validation**: Ensure your `redirectUrl` is a valid URL. The SDK does not validate URLs.
2. **External URLs**: Use full URLs (including `https://`) for external links.
3. **Internal Routes**: Use relative paths (e.g., `/dashboard`) for internal navigation.
4. **Form Submission**: If using `buttonType: "submit"`, the redirect will occur immediately on click, potentially interrupting form submission.
5. **Security**: Be cautious with user-provided redirect URLs to prevent open redirect vulnerabilities.

## Best Practices

1. **Use with Non-Submit Buttons**: For best results, use `buttonType: "button"` with `redirectUrl` to avoid conflicts with form submission.
2. **Provide Clear Labels**: Make button labels descriptive of where they'll navigate to.
3. **Test Redirects**: Always test redirect URLs in development before deploying.
4. **Consider User Experience**: Avoid unexpected redirects that might confuse users.

## Combining with Other Features

### With Multi-Page Forms

```json
{
  "id": "exit-btn",
  "label": "Exit Form",
  "htmlElement": "button",
  "buttonType": "button",
  "redirectUrl": "/dashboard"
}
```

### With Conditional Rendering

```json
{
  "id": "admin-panel-btn",
  "label": "Go to Admin Panel",
  "htmlElement": "button",
  "buttonType": "button",
  "redirectUrl": "/admin",
  "condition": {
    "fieldId": "user-role",
    "operator": "equals",
    "value": "admin"
  }
}
```

## Troubleshooting

### Redirect Not Working

1. Check that `redirectUrl` is spelled correctly (case-sensitive)
2. Verify the URL is valid and accessible
3. Check browser console for JavaScript errors
4. Ensure the button is not disabled

### Redirect Happens Too Early

If using `buttonType: "submit"`, the redirect occurs immediately. Consider:
1. Using `buttonType: "button"` instead
2. Handling form submission separately before redirecting
3. Using JavaScript to submit the form before redirecting

## TypeScript Support

The `redirectUrl` property is fully typed in the `Component` interface:

```typescript
interface Component {
  id: string;
  label: string;
  htmlElement: string;
  buttonType?: string;
  redirectUrl?: string; // Optional URL for button redirects
  // ... other properties
}
```

## Summary

The `redirectUrl` feature provides a simple way to add navigation to your forms through button components. It's perfect for:
- Post-submission redirects
- Form navigation
- External link buttons
- Multi-step form flows

For more information, see the main [README.md](./README.md) and [FEATURES.md](./FEATURES.md).


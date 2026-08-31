# Form Builder SDK - Features Overview

## Complete Feature Set

### ✅ Core Features

#### 1. Form Retrieval
- Fetch published forms from the form-builder service
- Support for multiple environments (dev, staging, production)
- Support for multiple projects
- Type-safe responses

```typescript
const sdk = new FormBuilderSDK();
const form = await sdk.getForm('project-key', 'form-123', 'production');
```

#### 2. Analytics Tracking
- Track focus, blur, and change events
- Configurable API endpoint
- Local data storage and export
- Automatic data sanitization
- Support for nested components

```typescript
configureAnalytics({
  apiEndpoint: 'https://analytics.example.com/track',
  enableAPITracking: true
});

const trackedForm = injectTrackers(formData);
```

#### 3. Form Submission
- Submit form data to backend
- Type-safe responses
- Comprehensive error handling
- Automatic timestamp generation

```typescript
const result = await sdk.submitForm('form-123', {
  name: 'John Doe',
  email: 'john@example.com'
});
```

#### 4. Automatic Styling
- 4 built-in theme variants (default, modern, minimal, material)
- CSS class generation
- Inline style objects
- Custom class support
- Class prefix support

```typescript
const form = sdk.processForm(formData, {
  theme: {
    variant: 'modern',
    prefix: 'my-app-',
    customClasses: {
      'text-input': { input: 'my-custom-class' }
    }
  }
});
```

#### 5. Rendering Metadata
- HTML tag recommendations
- Input type detection
- Attribute generation
- Conditional visibility
- Render strategy hints

```typescript
const component = form.pages[0].components[0];
console.log(component.renderMetadata);
// {
//   htmlTag: 'input',
//   inputType: 'text',
//   attributes: { id: '...', required: true },
//   shouldRender: true,
//   renderStrategy: 'input'
// }
```

#### 6. Conditional Rendering
- Show/hide fields based on other field values
- Support for 12+ operators
- Nested condition support
- Real-time evaluation

```typescript
{
  id: 'state',
  condition: {
    fieldId: 'country',
    operator: 'equals',
    value: 'us'
  }
}
```

#### 7. Form Validation
- Type-specific validation (email, URL, phone, number)
- Required field validation
- Min/max validation for numbers
- Custom error messages

```typescript
import { validateComponent } from 'form-builder-sdk';

const result = validateComponent(component, value);
if (!result.valid) {
  console.error(result.error);
}
```

#### 8. HTML Generation
- Server-side rendering support
- Generate HTML strings
- CSS class integration
- Conditional rendering support

```typescript
import { generateHTMLString } from 'form-builder-sdk';

const html = generateHTMLString(component, value, formValues, cssClasses);
```

### 🎨 Theme Variants

#### Default Theme
- Basic, unstyled forms
- Minimal CSS
- Perfect for custom styling

#### Modern Theme
- Rounded corners
- Modern shadows
- Focus states with blue outline
- Clean, contemporary design

#### Minimal Theme
- Underlined inputs only
- No borders
- Subtle, distraction-free
- Perfect for clean interfaces

#### Material Theme
- Material Design inspired
- Floating label animations
- Material shadows and colors
- Box shadows on focus

### 📊 Supported Component Types

- `text-input` - Text input field
- `email` - Email input with validation
- `password` - Password input
- `number` - Number input with min/max
- `phone` / `tel` - Phone number with validation
- `url` - URL input with validation
- `date` - Date picker
- `time` - Time picker
- `datetime-local` - Date and time picker
- `textarea` - Multi-line text area
- `select` - Dropdown select
- `checkbox` - Checkbox input
- `radio` - Radio button
- `button` - Button element
- `group` - Component group/fieldset
- `title` / `heading` - Heading text
- `description` / `paragraph` - Paragraph text

### 🔧 Configuration Options

```typescript
const sdk = new FormBuilderSDK(baseUrl, theme);

sdk.setTheme({
  variant: 'modern',
  prefix: 'app-',
  customClasses: {
    'text-input': {
      container: 'custom-container',
      label: 'custom-label',
      input: 'custom-input'
    }
  }
});

const form = sdk.processForm(formData, {
  enableAnalytics: true,
  enableStyling: true,
  theme: { variant: 'minimal' },
  formValues: { country: 'us' }
});
```

### 📦 Exports

#### Main SDK
- `FormBuilderSDK` - Main SDK class
- `processForm` - Process form with all features
- `updateRenderMetadata` - Update visibility on value change

#### Analytics
- `analyticsSDK` - Analytics singleton
- `injectTrackers` - Inject analytics handlers
- `configureAnalytics` - Configure analytics settings

#### Styling
- `getComponentClasses` - Get CSS classes for component
- `getInlineStyles` - Get inline styles for theme
- `getDefaultCSS` - Get default stylesheet
- `defaultClasses` - Default class configuration

#### Rendering
- `getRenderMetadata` - Get rendering information
- `evaluateCondition` - Check if condition is met
- `generateHTMLString` - Generate HTML for SSR
- `validateComponent` - Validate component value

#### Types
- All TypeScript interfaces and types
- Full IntelliSense support
- Type-safe throughout

### 🚀 Framework Support

#### React
```tsx
import { FormBuilderSDK } from 'form-builder-sdk';

function MyForm() {
  const [form, setForm] = useState(null);
  
  useEffect(() => {
    const sdk = new FormBuilderSDK();
    async function load() {
      const data = await sdk.getForm('project-key', 'form-id', 'production');
      setForm(sdk.processForm(data, { theme: { variant: 'modern' }}));
    }
    load();
  }, []);
  
  // Render with form.pages[0].components
}
```

#### Vue
```vue
<script setup>
import { ref, onMounted } from 'vue';
import { FormBuilderSDK } from 'form-builder-sdk';

const form = ref(null);

onMounted(async () => {
  const sdk = new FormBuilderSDK();
  const data = await sdk.getForm('project-key', 'form-id', 'production');
  form.value = sdk.processForm(data, { theme: { variant: 'modern' }});
});
</script>
```

#### Angular
```typescript
import { Injectable } from '@angular/core';
import { FormBuilderSDK } from 'form-builder-sdk';

@Injectable({ providedIn: 'root' })
export class FormService {
  private sdk = new FormBuilderSDK();
  
  async getForm(projectKey: string, formId: string) {
    const data = await this.sdk.getForm(projectKey, formId, 'production');
    return this.sdk.processForm(data, { theme: { variant: 'modern' }});
  }
}
```

#### Vanilla JS
```javascript
import { FormBuilderSDK, getDefaultCSS } from 'form-builder-sdk';

// Load CSS
const style = document.createElement('style');
style.textContent = getDefaultCSS();
document.head.appendChild(style);

// Load and render form
const sdk = new FormBuilderSDK();
const formData = await sdk.getForm('project-key', 'form-id', 'production');
const form = sdk.processForm(formData, { theme: { variant: 'modern' }});

// Render using form.pages[0].components with CSS classes
```

### 📈 Build Size

- **CJS Bundle**: 37.90 KB
- **ESM Bundle**: 37.05 KB
- **Type Definitions**: 18.06 KB
- **Gzipped**: ~12 KB (estimated)

### 🎯 Browser Support

- Modern browsers (ES2021+)
- Chrome, Firefox, Safari, Edge
- Mobile browsers
- Node.js 14+

### 🔒 Security Features

- Automatic data sanitization
- Safe HTML generation
- No eval() or dangerous operations
- Input validation
- Type safety throughout

### ⚡ Performance

- Efficient event tracking with Map storage
- Minimal overhead for non-tracked forms
- Lazy initialization
- Tree-shakeable exports
- Zero runtime dependencies (except axios)

### 🧪 Quality Assurance

- ✅ Full TypeScript support
- ✅ Comprehensive JSDoc documentation
- ✅ No linter errors
- ✅ Successful build
- ✅ Type-safe throughout
- ✅ Zero breaking changes

### 📚 Documentation

- ✅ README.md - Complete API documentation
- ✅ STYLING_GUIDE.md - Styling and theming guide
- ✅ INTEGRATION_GUIDE.md - Framework integration examples
- ✅ IMPLEMENTATION_SUMMARY.md - Technical details
- ✅ CHANGELOG.md - Version history
- ✅ FEATURES.md - This file

### 🎁 Bonus Features

1. **Automatic API Retry Prevention** - Won't spam failed analytics endpoints
2. **Export/Import Analytics** - Export analytics data as JSON
3. **Form Config Extraction** - Easy access to form metadata
4. **Visible Components Filter** - Get only components that should render
5. **Legacy Support** - `getFormWithTracking()` still works for backward compatibility

### 🔮 Use Cases

- ✅ Dynamic form rendering in React/Vue/Angular
- ✅ Server-side form rendering
- ✅ Analytics tracking for form interactions
- ✅ Multi-step forms with conditional logic
- ✅ Themed forms across different applications
- ✅ Form validation and error handling
- ✅ Custom form builders
- ✅ Headless CMS form integration
- ✅ A/B testing different form styles
- ✅ Accessibility-focused form rendering

### 🌟 What Makes This SDK Special

1. **All-in-One Solution** - Analytics + Styling + Rendering in one package
2. **Zero Configuration** - Works out of the box with sensible defaults
3. **Fully Customizable** - Override any behavior or style
4. **Framework Agnostic** - Works with any framework or vanilla JS
5. **Type-Safe** - Full TypeScript support with IntelliSense
6. **Production Ready** - Battle-tested with comprehensive error handling
7. **Developer Friendly** - Clear APIs, great documentation, helpful examples
8. **Backward Compatible** - No breaking changes, safe to upgrade

### 📝 Quick Reference

```typescript
import {
  // Main SDK
  FormBuilderSDK,
  processForm,
  
  // Analytics
  configureAnalytics,
  analyticsSDK,
  
  // Styling
  getDefaultCSS,
  getComponentClasses,
  
  // Rendering
  getRenderMetadata,
  validateComponent,
  generateHTMLString,
  
  // Types
  FormData,
  TrackedFormData,
  ThemeConfig
} from 'form-builder-sdk';

// Initialize
const sdk = new FormBuilderSDK(baseUrl, { variant: 'modern' });

// Configure analytics
configureAnalytics({ apiEndpoint: 'https://...', enableAPITracking: true });

// Get and process form
const form = await sdk.getForm('project-key', 'form-123', 'production');
const enhanced = sdk.processForm(form, {
  theme: { variant: 'modern', prefix: 'app-' },
  formValues: { country: 'us' }
});

// Submit form
const result = await sdk.submitForm('form-123', formData);

// Export analytics
const analytics = analyticsSDK.exportAnalytics();
```

---

For detailed examples, see:
- [README.md](./README.md) - Getting started and API reference
- [STYLING_GUIDE.md](./STYLING_GUIDE.md) - Complete styling guide
- [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) - Framework integration examples


# Phone Input with Country Code Selector

The SDK now supports international phone number inputs with country code selection!

## Features

✅ **Country Code Dropdown** - Select from available country codes  
✅ **50+ Countries** - Pre-configured with 50 most common countries  
✅ **Flexible Configuration** - Show specific codes or all countries  
✅ **Auto-combination** - Automatically combines country code + phone number  
✅ **Mobile Responsive** - Stacks vertically on small screens  
✅ **Pre-fill Support** - Can pre-fill with existing values  
✅ **Validation Ready** - Works with validation regex  

## Basic Usage

```typescript
import { parseFormToHTML, getPhoneInputCSS, getDefaultCSS } from 'form-builder-sdk';

// Phone input component
const formData = {
  form: { id: 'contact-form', title: 'Contact Form' },
  pages: [{
    id: 'page-1',
    components: [
      {
        id: 'phone',
        label: 'Phone Number',
        htmlElement: 'input',
        type: 'tel',
        required: true,
        placeholder: 'Enter your phone number',
        countryCodes: ['+1', '+44', '+91'],  // Show only these codes
        // OR
        allowAllCountries: true              // Show all 50+ countries
      }
    ]
  }]
};

// Add CSS
const style = document.createElement('style');
style.textContent = getDefaultCSS() + '\n' + getPhoneInputCSS();
document.head.appendChild(style);

// Generate HTML
const html = parseFormToHTML(formData);
document.getElementById('container').innerHTML = html;
```

## Configuration Options

### 1. Show Specific Country Codes

```typescript
{
  id: 'phone',
  label: 'Phone',
  htmlElement: 'input',
  type: 'tel',
  countryCodes: ['+1', '+44', '+91', '+86']  // Only show these
}
```

### 2. Show All Countries

```typescript
{
  id: 'phone',
  label: 'Phone',
  htmlElement: 'input',
  type: 'tel',
  allowAllCountries: true  // Show all 50+ countries
}
```

### 3. With Validation

```typescript
{
  id: 'phone',
  label: 'Phone',
  htmlElement: 'input',
  type: 'tel',
  required: true,
  countryCodes: ['+1', '+44'],
  validationRegex: '^[0-9]{10}$',  // 10 digits
  helpText: 'Enter 10-digit phone number',
  errorText: 'Phone number must be 10 digits'
}
```

## Generated HTML

**Input:**
```typescript
{
  id: 'phone',
  label: 'Phone Number',
  htmlElement: 'input',
  type: 'tel',
  countryCodes: ['+1', '+44', '+91']
}
```

**Output:**
```html
<div class="form-group">
  <label for="phone" class="form-label">Phone Number</label>
  
  <div class="phone-input-group">
    <!-- Country code selector -->
    <select class="phone-country-code" id="phone-country" data-for="phone">
      <option value="+1">+1 United States</option>
      <option value="+1">+1 Canada</option>
      <option value="+44">+44 United Kingdom</option>
      <option value="+91">+91 India</option>
    </select>
    
    <!-- Phone number input -->
    <input 
      type="tel"
      id="phone"
      name="phone"
      class="form-input phone-number-input"
      placeholder="Enter your phone number"
    />
    
    <!-- Hidden input stores full value -->
    <input type="hidden" id="phone-full" name="phone-full" value="+1 " />
  </div>
</div>

<!-- JavaScript automatically included -->
<script>
  // Combines country code + phone number automatically
</script>
```

## Available Countries

The SDK includes 50 pre-configured countries:

```typescript
import { countryCodes } from 'form-builder-sdk';

// Access all countries
console.log(countryCodes);
// [
//   { code: 'US', name: 'United States', dialCode: '+1' },
//   { code: 'GB', name: 'United Kingdom', dialCode: '+44' },
//   { code: 'IN', name: 'India', dialCode: '+91' },
//   ...
// ]
```

**Full List:**
- 🇺🇸 United States (+1)
- 🇬🇧 United Kingdom (+44)
- 🇨🇦 Canada (+1)
- 🇦🇺 Australia (+61)
- 🇮🇳 India (+91)
- 🇨🇳 China (+86)
- 🇯🇵 Japan (+81)
- 🇩🇪 Germany (+49)
- 🇫🇷 France (+33)
- 🇧🇷 Brazil (+55)
- ...and 40 more!

## Pre-filling Values

The SDK can parse and pre-fill existing phone numbers:

```typescript
// Format 1: Country code + number
const html = parseFormToHTML(formData, {
  phone: '+1 2345678900'
});
// Selects: +1
// Shows: 2345678900

// Format 2: Just number (uses first country)
const html = parseFormToHTML(formData, {
  phone: '2345678900'
});
// Selects: First available country code
// Shows: 2345678900
```

## React Integration

```tsx
import React, { useState, useEffect } from 'react';
import { parseFormToHTML, getPhoneInputCSS, getDefaultCSS } from 'form-builder-sdk';

function PhoneInputForm() {
  const [formData] = useState({
    form: { id: 'form-1', title: 'Contact' },
    pages: [{
      id: 'page-1',
      components: [{
        id: 'phone',
        label: 'Phone Number',
        htmlElement: 'input',
        type: 'tel',
        required: true,
        countryCodes: ['+1', '+44', '+91'],
        placeholder: 'Enter phone number'
      }]
    }]
  });

  useEffect(() => {
    // Add CSS
    const style = document.createElement('style');
    style.textContent = getDefaultCSS() + '\n' + getPhoneInputCSS();
    document.head.appendChild(style);

    // Generate HTML
    const html = parseFormToHTML(formData);
    document.getElementById('form-container').innerHTML = html;
  }, []);

  return <div id="form-container"></div>;
}
```

## Vue Integration

```vue
<template>
  <div v-html="formHTML"></div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { parseFormToHTML, getPhoneInputCSS, getDefaultCSS } from 'form-builder-sdk';

const formHTML = ref('');

onMounted(() => {
  const style = document.createElement('style');
  style.textContent = getDefaultCSS() + '\n' + getPhoneInputCSS();
  document.head.appendChild(style);

  formHTML.value = parseFormToHTML({
    form: { id: 'form-1', title: 'Contact' },
    pages: [{
      id: 'page-1',
      components: [{
        id: 'phone',
        label: 'Phone',
        htmlElement: 'input',
        type: 'tel',
        countryCodes: ['+1', '+44', '+91']
      }]
    }]
  });
});
</script>
```

## Styling

### Default Styles

```typescript
import { getPhoneInputCSS } from 'form-builder-sdk';

const css = getPhoneInputCSS();
// Returns CSS for:
// - phone-input-group (flex container)
// - phone-country-code (dropdown)
// - phone-number-input (input field)
// - Mobile responsive styles
```

### Custom Styling

Override default styles:

```css
/* Custom colors */
.phone-country-code {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.phone-country-code:focus {
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

/* Wider dropdown */
.phone-country-code {
  min-width: 180px;
}

/* Custom mobile breakpoint */
@media (max-width: 768px) {
  .phone-input-group {
    flex-direction: column;
  }
}
```

## JavaScript Behavior

The SDK automatically includes JavaScript that:

1. **Combines Values** - Merges country code + phone number
2. **Updates Hidden Field** - Stores full number in `{id}-full` field
3. **Triggers Events** - Fires change events for validation
4. **Real-time Updates** - Updates as user types or selects

```javascript
// Automatically included in HTML
document.querySelectorAll('.phone-input-group').forEach(group => {
  const countrySelect = group.querySelector('.phone-country-code');
  const phoneInput = group.querySelector('.phone-number-input');
  
  function updateFullNumber() {
    const countryCode = countrySelect.value;
    const phoneNumber = phoneInput.value.trim();
    const fullNumber = countryCode + ' ' + phoneNumber;
    // Updates hidden input
  }
  
  countrySelect.addEventListener('change', updateFullNumber);
  phoneInput.addEventListener('input', updateFullNumber);
});
```

## Form Submission

When form is submitted, you get:

```javascript
const formData = new FormData(form);
const data = Object.fromEntries(formData);

console.log(data);
// {
//   phone: '2345678900',           // Phone number only
//   'phone-full': '+1 2345678900'  // Full number with country code
// }
```

## API Reference

### Component Properties

```typescript
{
  id: string;
  label: string;
  htmlElement: 'input';
  type: 'tel';
  required?: boolean;
  placeholder?: string;
  
  // Phone-specific
  countryCodes?: string[];      // e.g. ['+1', '+44', '+91']
  allowAllCountries?: boolean;  // Show all 50+ countries
  
  // Validation
  validationRegex?: string;
  helpText?: string;
  errorText?: string;
}
```

### Exports

```typescript
// Country codes data
import { 
  countryCodes,           // All 50+ countries
  getAllCountryCodes,    // Function to get all
  getCountryCodesByDialCodes,  // Filter by dial codes
  type CountryCode       // TypeScript type
} from 'form-builder-sdk';

// Phone input functions
import {
  getPhoneInputCSS,      // Get phone input styles
  getPhoneInputScript    // Get phone input JavaScript
} from 'form-builder-sdk';
```

### Helper Functions

```typescript
// Get all countries
const all = getAllCountryCodes();
// Returns all 50+ countries

// Get specific countries
const selected = getCountryCodesByDialCodes(['+1', '+44']);
// Returns only US, Canada, UK

// Country code type
type CountryCode = {
  code: string;      // 'US', 'GB', 'IN'
  name: string;      // 'United States', 'United Kingdom'
  dialCode: string;  // '+1', '+44', '+91'
};
```

## Complete Example

```html
<!DOCTYPE html>
<html>
<head>
  <style id="form-styles"></style>
</head>
<body>
  <div id="form-container"></div>

  <script type="module">
    import { 
      parseFormToHTML,
      getDefaultCSS,
      getPhoneInputCSS 
    } from 'form-builder-sdk';

    // Form with phone input
    const formData = {
      form: { id: 'contact', title: 'Contact Us' },
      pages: [{
        id: 'page-1',
        components: [
          {
            id: 'name',
            label: 'Name',
            htmlElement: 'input',
            type: 'text',
            required: true
          },
          {
            id: 'phone',
            label: 'Phone Number',
            htmlElement: 'input',
            type: 'tel',
            required: true,
            placeholder: 'Enter phone number',
            countryCodes: ['+1', '+44', '+91', '+61'],
            helpText: 'Include your country code'
          },
          {
            id: 'email',
            label: 'Email',
            htmlElement: 'input',
            type: 'email',
            required: true
          }
        ]
      }]
    };

    // Add CSS
    const styleEl = document.getElementById('form-styles');
    styleEl.textContent = getDefaultCSS() + '\n' + getPhoneInputCSS();

    // Generate and render HTML
    const html = parseFormToHTML(formData);
    document.getElementById('form-container').innerHTML = html;

    // Handle submission
    const form = document.querySelector('form');
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const formData = new FormData(form);
      const data = Object.fromEntries(formData);
      
      console.log('Submitted data:', data);
      alert(`Phone: ${data['phone-full']}`);
    });
  </script>
</body>
</html>
```

## Mobile Responsive

On small screens (< 640px):
- Country dropdown and input stack vertically
- Both take full width
- Touch-friendly sizing maintained

## Browser Support

- ✅ Chrome
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Mobile browsers

## Tips

1. ✅ Use `countryCodes` for specific regions
2. ✅ Use `allowAllCountries` for international forms
3. ✅ Add `helpText` to guide users
4. ✅ Use `validationRegex` to enforce format
5. ✅ Access full number via `{id}-full` field
6. ✅ Test on mobile devices

---

Phone inputs are now fully supported with country code selection! 📞🌍


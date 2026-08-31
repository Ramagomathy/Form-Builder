# Contentstack Integration Guide

This guide will help you set up and use Contentstack CMS in your Chase Banking Application.

## 🚀 Quick Start

### 1. Set Up Environment Variables

Create a `.env` file in the root of your project with the following variables:

```env
# Contentstack Configuration
VITE_CONTENTSTACK_API_KEY=your_api_key_here
VITE_CONTENTSTACK_DELIVERY_TOKEN=your_delivery_token_here
VITE_CONTENTSTACK_ENVIRONMENT=development
VITE_CONTENTSTACK_REGION=us
```

**How to get these values:**
1. Log into your Contentstack account
2. Go to **Settings** → **Stack** → **API Key**
3. Go to **Settings** → **Tokens** → **Delivery Token**
4. Copy the values and paste them into your `.env` file

### 2. Populate Contentstack with Data

Run the setup script to create content types and populate initial data:

```bash
node src/scripts/populateContent.js
```

This script will:
- ✅ Create all content types (Service, Feature, Team Member, etc.)
- ✅ Populate sample entries
- ✅ Publish all entries to your environment

### 3. Start the Development Server

```bash
npm run dev
```

Your app should now fetch content from Contentstack! 🎉

---

## 📦 Integration Architecture

### Files Created

```
src/
├── lib/
│   └── contentstack.ts          # Contentstack SDK initialization
├── services/
│   └── contentstackService.ts   # API service layer
├── hooks/
│   └── useContentstack.ts       # Custom React hooks
└── components/
    ├── LoadingSpinner.tsx       # Loading state component
    ├── LoadingSpinner.css
    ├── ErrorMessage.tsx         # Error state component
    └── ErrorMessage.css
```

### Components Updated

- ✅ `src/pages/Home.tsx` - Now uses `useServices()` and `useFeatures()`
- ✅ `src/pages/Services.tsx` - Now uses `useServices()`

---

## 🎯 How to Use

### Fetching Services

```tsx
import { useServices } from '../hooks/useContentstack';

function MyComponent() {
  const { data: services, loading, error, refetch } = useServices();

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage onRetry={refetch} />;

  return (
    <div>
      {services?.map(service => (
        <div key={service.uid}>{service.title}</div>
      ))}
    </div>
  );
}
```

### Available Hooks

```tsx
// Fetch all services
const { data, loading, error, refetch } = useServices();

// Fetch single service by ID
const { data, loading, error } = useService('check-balance');

// Fetch all features
const { data, loading, error } = useFeatures();

// Fetch team members
const { data, loading, error } = useTeamMembers();

// Fetch company info (singleton)
const { data, loading, error } = useCompanyInfo();

// Fetch contact info (singleton)
const { data, loading, error } = useContactInfo();

// Fetch page content by ID
const { data, loading, error } = usePageContent('home');

// Fetch multiple content types at once
const { services, features, companyInfo, contactInfo, isLoading, hasError } = useMultipleContent();
```

### Direct API Calls (Without Hooks)

```tsx
import { fetchServices, fetchFeatures } from '../services/contentstackService';

// Fetch data directly
const services = await fetchServices();
const features = await fetchFeatures();
```

---

## 📊 Content Types Structure

### Service
```typescript
{
  uid: string;
  title: string;
  description: string;
  service_id: string;
  icon_type: 'balance' | 'loan' | 'transfer' | 'card' | 'settings';
  color: string;
  link: string;
  features: string[];
  order: number;
  is_active: boolean;
}
```

### Feature
```typescript
{
  uid: string;
  title: string;
  description: string;
  feature_id: string;
  icon: string;
  order: number;
  is_active: boolean;
}
```

### Team Member
```typescript
{
  uid: string;
  name: string;
  position: string;
  bio: string;
  photo?: { url: string; title: string };
  order: number;
  is_active: boolean;
}
```

### Company Info (Singleton)
```typescript
{
  uid: string;
  company_name: string;
  tagline: string;
  description: string;
  founded: string;
  headquarters: string;
  employees: string;
  customers: string;
  logo?: { url: string; title: string };
}
```

### Contact Info (Singleton)
```typescript
{
  uid: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  emergency_phone?: string;
  map_embed?: string;
}
```

---

## 🔧 Customization

### Adding a New Content Type

1. **Update `populateContent.js`** - Add content type definition
2. **Update `contentstackService.ts`** - Add fetch methods
3. **Update `useContentstack.ts`** - Add custom hook
4. **Use in components** - Import and use the hook

### Modifying Existing Content

1. Log into Contentstack dashboard
2. Navigate to **Entries** → Select content type
3. Edit the entry
4. Save and **Publish**
5. Changes will be reflected in your app immediately

---

## 🐛 Troubleshooting

### Error: "Failed to load content"

**Check:**
1. ✅ `.env` file exists with correct credentials
2. ✅ Environment variables start with `VITE_`
3. ✅ Content is published in Contentstack
4. ✅ Delivery token has read permissions
5. ✅ Environment name matches (development, production, etc.)

### Content Not Updating

**Solutions:**
1. Clear browser cache
2. Check if content is published in Contentstack
3. Verify environment in `.env` matches Contentstack
4. Click "Retry" button in error message
5. Restart dev server (`npm run dev`)

### Script Fails to Create Content

**Check:**
1. ✅ Use **Management Token** (not Delivery Token) in `.env` for scripts
2. ✅ Token has write permissions
3. ✅ API key is correct
4. ✅ Region is correct (us, eu, etc.)

---

## 🎨 UI Components

### Loading State
```tsx
<LoadingSpinner size="large" message="Loading content..." />
```

**Props:**
- `size`: 'small' | 'medium' | 'large' (default: 'medium')
- `message`: Optional loading message

### Error State
```tsx
<ErrorMessage
  message="Custom error message"
  onRetry={() => refetch()}
/>
```

**Props:**
- `message`: Error message to display (optional)
- `onRetry`: Callback function when retry button is clicked (optional)

---

## 🚢 Production Deployment

### 1. Update Environment Variables

Set production environment variables on your hosting platform:

```env
VITE_CONTENTSTACK_API_KEY=prod_api_key
VITE_CONTENTSTACK_DELIVERY_TOKEN=prod_delivery_token
VITE_CONTENTSTACK_ENVIRONMENT=production
VITE_CONTENTSTACK_REGION=us
```

### 2. Build

```bash
npm run build
```

### 3. Deploy

Deploy the `dist` folder to your hosting platform.

---

## 📝 Best Practices

1. **Use Environments**: Separate development, staging, and production
2. **Enable Workflows**: Draft → Review → Publish
3. **Add Tags**: Organize content with tags
4. **Use Validation**: Add validation rules to fields
5. **Cache Data**: Implement caching for better performance
6. **Error Boundaries**: Wrap components in error boundaries
7. **Loading States**: Always show loading indicators
8. **Retry Logic**: Provide retry options on errors

---

## 🔗 Resources

- [Contentstack Documentation](https://www.contentstack.com/docs)
- [Contentstack JavaScript SDK](https://www.contentstack.com/docs/developers/javascript-browser-sdk)
- [React Hooks Documentation](https://react.dev/reference/react)

---

## 💡 Tips

- Use `useMultipleContent()` when fetching multiple content types on the same page
- Implement caching with React Query or SWR for better performance
- Use Contentstack's live preview feature during development
- Set up webhooks to clear cache when content changes
- Use TypeScript interfaces for type safety

---

## 📞 Support

If you encounter issues:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review Contentstack dashboard for content status
3. Check browser console for detailed error messages
4. Verify all environment variables are set correctly

---

Happy coding! 🎉


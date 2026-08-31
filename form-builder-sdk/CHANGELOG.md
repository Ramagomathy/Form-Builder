# Changelog

All notable changes to this project will be documented in this file.

## [2.0.0] - 2024-11-12

### 🎉 Major Features Added

#### Analytics Tracking System
- **New Module**: `src/sdk/analytics.ts`
- Track user interactions with form fields (focus, blur, change events)
- Configurable API endpoint for sending analytics data
- Local data storage with export capabilities
- Automatic sanitization of sensitive data
- Support for nested components and conditional fields

**Key Features:**
- `configureAnalytics()` - Configure analytics endpoint and settings
- `injectTrackers()` - Inject tracking handlers into form components
- `analyticsSDK.getAnalyticsData()` - Retrieve collected analytics
- `analyticsSDK.exportAnalytics()` - Export analytics as JSON
- `analyticsSDK.clearAnalyticsData()` - Clear collected data

#### Form Submission
- **New Method**: `FormBuilderSDK.submitForm()`
- Submit form data to backend API
- Comprehensive error handling
- Type-safe submission responses
- Automatic timestamp generation

#### Enhanced Type System
- **New Types Added**:
  - `FormData` - Complete form structure with analytics support
  - `TrackedFormData` - Form with analytics handlers attached
  - `Component` - Individual form component definition
  - `TrackedComponent` - Component with tracking handlers
  - `Page` - Form page structure
  - `FieldValue` - Union type for field values
  - `AnalyticsConfig` - Analytics configuration options
  - `AnalyticsEvent` - Analytics event structure
  - `FormSubmissionData` - Form submission payload
  - `FormSubmissionResponse` - Form submission result
  - `Condition` - Conditional field logic

### 📝 API Changes

#### New Public Methods

**FormBuilderSDK class:**
```typescript
submitForm(formId: string, submissionData: Record<string, any>): Promise<FormSubmissionResponse>
getFormWithTracking(formData: FormData): TrackedFormData
```

**Analytics functions:**
```typescript
configureAnalytics(options: AnalyticsConfig): void
injectTrackers(formData: FormData): TrackedFormData
analyticsSDK.getAnalyticsData(): Map<string, Record<string, string | FieldValue>>
analyticsSDK.exportAnalytics(): string
analyticsSDK.clearAnalyticsData(): void
```

### 🔧 Technical Improvements

- Full TypeScript support for all new features
- Comprehensive JSDoc documentation
- Zero breaking changes to existing API
- Backward compatible with v1.x
- Enhanced error handling for form submissions
- Automatic API availability detection for analytics

### 📚 Documentation

- Updated README.md with comprehensive examples
- Added detailed analytics tracking guide
- Added form submission documentation
- Added TypeScript usage examples
- Added complete workflow example
- Updated example.ts with all new features

### 🎯 Usage Example

```typescript
import { 
  FormBuilderSDK,
  configureAnalytics,
  injectTrackers,
  analyticsSDK
} from 'form-builder-sdk';

// Configure analytics
configureAnalytics({
  apiEndpoint: 'https://analytics.example.com/track',
  enableAPITracking: true
});

// Initialize SDK
const sdk = new FormBuilderSDK();

// Get form with tracking
const form = await sdk.getForm('stack-key', 'form-123', 'production');
const trackedForm = sdk.getFormWithTracking(form);

// Submit form
const result = await sdk.submitForm('form-123', {
  name: 'John Doe',
  email: 'john@example.com'
});

// Export analytics
const analytics = analyticsSDK.exportAnalytics();
```

### 📦 Package Updates

- New dependency: `axios` (already present, now used for analytics)
- Build size: ~16KB (minified)
- TypeScript definitions: ~11KB

### 🔒 Security

- Automatic sanitization of long string values (>100 chars)
- Safe handling of sensitive form data
- No data persistence without explicit configuration
- API tracking can be disabled via configuration

### ⚠️ Breaking Changes

None. This release is fully backward compatible with v1.x.

### 🐛 Bug Fixes

None. This is a feature release.

### 🚀 Performance

- Efficient event tracking with Map-based storage
- Minimal overhead for non-tracked forms
- Lazy initialization of analytics trackers
- Automatic API retry prevention on failure

---

## [1.0.1] - 2024-11-10

### Initial Release

- Form retrieval via embed endpoint
- Environment-based form access
- Comprehensive error handling
- TypeScript support
- Full test coverage


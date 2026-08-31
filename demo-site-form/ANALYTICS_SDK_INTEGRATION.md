# Form Builder SDK Analytics Integration

This document describes the integration of the **form-builder-sdk** analytics functionality into the Chase Bank demo application.

## Overview

The analytics SDK has been successfully integrated to track user interactions with banking forms, including focus, blur, and change events on form fields. This provides valuable insights into user behavior and form engagement.

## What Was Implemented

### 1. SDK Setup

- **Package Reference**: Added `form-builder-sdk` from sibling directory (`../form-builder-sdk`)
- **Initialization**: Analytics SDK is initialized on app startup in `src/main.tsx`
- **Configuration**: Analytics endpoint configured to `http://localhost:4000/api/analytics/track`

### 2. Form Mocks Enhancement

Updated all form mocks in `src/mocks/formMocks.ts` to include the `advanceAnalytics: true` flag:

- ✅ `checkBalanceForm`
- ✅ `transferFundsForm`
- ✅ `applyLoanForm`
- ✅ `openAccountForm`

### 3. Analytics Service

Created `src/services/analyticsService.ts` with the following capabilities:

**Key Functions:**
- `initializeAnalytics()` - Configure SDK on app start
- `getTrackedForm(formData)` - Inject analytics trackers into form data
- `getAnalyticsData()` - Retrieve collected analytics
- `getAnalyticsSummary()` - Get statistics summary
- `exportAnalyticsJSON()` - Export data as JSON string
- `downloadAnalytics(filename)` - Download analytics as file
- `clearAnalytics()` - Clear all collected data

### 4. Form Renderer Updates

Updated `src/components/FormRenderer.tsx` to use tracked components:

**Changes:**
- Import `TrackedComponent` and `TrackedFormData` types from SDK
- Accept both tracked and untracked form data
- Add `onFocus`, `onBlur`, and `onChange` handlers to all input elements:
  - text-input
  - email
  - tel
  - date
  - number
  - textarea
  - checkbox

**Example:**
```tsx
<input
  type="text"
  id={component.id}
  value={value}
  onFocus={trackedComp.onFocus}
  onBlur={trackedComp.onBlur}
  onChange={(e) => {
    handleChange(component.id, e.target.value);
    trackedComp.onChange?.(e.target.value);
  }}
  placeholder={component.placeholder}
  required={component.required}
/>
```

### 5. Form Pages Integration

Updated all banking form pages to use tracked forms:

- ✅ `src/pages/CheckBalance.tsx`
- ✅ `src/pages/TransferFunds.tsx`
- ✅ `src/pages/ApplyLoan.tsx`
- ✅ `src/pages/OpenAccount.tsx`

**Pattern Used:**
```tsx
import { useMemo } from 'react';
import { getTrackedForm } from '../services/analyticsService';
import { checkBalanceForm } from '../mocks/formMocks';

const CheckBalance = () => {
  // Get tracked form with analytics
  const trackedForm = useMemo(() => getTrackedForm(checkBalanceForm), []);
  
  return (
    <FormRenderer
      formData={trackedForm}
      onSubmit={handleFormSubmit}
    />
  );
};
```

### 6. Analytics Dashboard

Created `src/pages/Analytics.tsx` - A comprehensive dashboard to:

**Features:**
- Display analytics summary (total events, focus/blur/change counts, unique forms/fields)
- Show real-time analytics data
- Export analytics as JSON file
- Clear analytics data
- View recent analytics events in formatted JSON

**Navigation:**
- Added `/analytics` route to `src/App.tsx`
- Added "Analytics" link to navigation header

## How It Works

### Analytics Flow

1. **User Interaction** → Form field receives focus/blur/change event
2. **Event Tracking** → SDK captures event details (field ID, label, value, timestamp)
3. **Local Storage** → Event stored in SDK's in-memory Map
4. **API Transmission** → Event sent to analytics API endpoint (if available)
5. **Dashboard Display** → User can view aggregated analytics on `/analytics` page

### Event Types

**Focus Event:**
```json
{
  "event": "field_focus",
  "fieldId": "input-amount",
  "fieldLabel": "Transfer Amount ($)",
  "formId": "2",
  "timestamp": "2025-11-12T10:30:00.000Z"
}
```

**Blur Event:**
```json
{
  "event": "field_blur",
  "fieldId": "input-amount",
  "fieldLabel": "Transfer Amount ($)",
  "formId": "2",
  "timestamp": "2025-11-12T10:30:15.000Z"
}
```

**Change Event:**
```json
{
  "event": "field_change",
  "fieldId": "input-amount",
  "fieldLabel": "Transfer Amount ($)",
  "value": "1000.00",
  "formId": "2",
  "timestamp": "2025-11-12T10:30:12.000Z"
}
```

## Testing the Integration

### Step 1: Start the Application

```bash
cd /Users/venkadesh.sreekumar/Documents/GitHub/New\ Clone/demo-app
npm run dev
```

### Step 2: Interact with Forms

1. Navigate to any banking form:
   - Check Balance (`/check-balance`)
   - Transfer Funds (`/transfer`)
   - Apply for Loan (`/apply-loan`)
   - Open Account (`/open-account`)

2. Click into form fields and enter data
3. Check the browser console for analytics logs:
   - `[Analytics Service] ✅ Tracking injected for form: ...`
   - `[Analytics] Focus: ...`
   - `[Analytics] Blur: ...`
   - `[Analytics] Change: ...`

### Step 3: View Analytics

1. Navigate to `/analytics`
2. See the summary statistics
3. View recent events in JSON format
4. Download analytics data
5. Clear data to start fresh

## Console Output Examples

When analytics is working correctly, you'll see:

```console
[Analytics Service] ✅ Analytics SDK initialized
[Analytics Service] ✅ Tracking injected for form: Transfer Funds
[Analytics] Focus: {event: "field_focus", fieldId: "input-amount", ...}
[Analytics] Change: {event: "field_change", fieldId: "input-amount", value: "500", ...}
[Analytics] Blur: {event: "field_blur", fieldId: "input-amount", ...}
```

## API Integration

The SDK is configured to send events to:
```
http://localhost:4000/api/analytics/track
```

If the API is not available:
- Events are still tracked locally
- Console will show: `⚠️  API server not available - Analytics will continue logging locally`
- All analytics features continue to work (view, export, clear)

## Files Modified

### Created Files:
- `src/services/analyticsService.ts` - Analytics service wrapper
- `src/pages/Analytics.tsx` - Analytics dashboard component
- `ANALYTICS_SDK_INTEGRATION.md` - This documentation

### Modified Files:
- `src/main.tsx` - Initialize analytics on app start
- `src/App.tsx` - Add analytics route
- `src/components/Header.tsx` - Add analytics link
- `src/components/FormRenderer.tsx` - Add tracker handlers to inputs
- `src/mocks/formMocks.ts` - Add `advanceAnalytics: true` to all forms
- `src/pages/CheckBalance.tsx` - Use tracked form
- `src/pages/TransferFunds.tsx` - Use tracked form
- `src/pages/ApplyLoan.tsx` - Use tracked form
- `src/pages/OpenAccount.tsx` - Use tracked form

## Configuration Options

You can customize analytics behavior in `src/services/analyticsService.ts`:

```typescript
export const initializeAnalytics = () => {
  configureAnalytics({
    apiEndpoint: 'http://localhost:4000/api/analytics/track',  // Your API endpoint
    enableAPITracking: true  // Set to false to disable API calls
  });
};
```

## Best Practices

1. **Performance**: Forms use `useMemo` to prevent re-creating tracked forms on every render
2. **Privacy**: No sensitive data is logged (passwords, SSN, etc. are sanitized)
3. **Graceful Degradation**: If API is unavailable, analytics still work locally
4. **Type Safety**: Full TypeScript support throughout
5. **Debugging**: Console logs help trace analytics flow

## Troubleshooting

### Analytics Not Tracking

**Check:**
1. Is `advanceAnalytics: true` in the form mock?
2. Is the form using `getTrackedForm()`?
3. Is `FormRenderer` receiving the tracked form?
4. Are console logs showing tracking events?

### API Errors

**If you see API errors in console:**
- This is expected if the analytics API server isn't running
- Analytics will still work locally
- Data can be exported for offline analysis

### No Data in Dashboard

**Possible causes:**
1. Haven't interacted with any forms yet
2. Analytics was recently cleared
3. Browser console might have errors

**Solution:** Interact with a form, then refresh the analytics page

## SDK Reference

For detailed SDK documentation, see:
- `../form-builder-sdk/README.md` - Complete SDK documentation
- `../form-builder-sdk/src/sdk/analytics.ts` - Analytics SDK source
- `../form-builder-sdk/example.ts` - Usage examples

## Support

For issues or questions:
- SDK Author: Pandi Kumar
- SDK Repository: https://github.com/PandikumarKennady/form-builder-sdk

## Summary

✅ **Complete Integration** - All banking forms now track user interactions
✅ **Dashboard** - View, export, and manage analytics data
✅ **Type-Safe** - Full TypeScript support
✅ **Production-Ready** - Graceful error handling and fallbacks
✅ **Privacy-Focused** - No sensitive data logged


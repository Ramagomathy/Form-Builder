import { 
  FormBuilderSDK,
  configureAnalytics,
  injectTrackers,
  analyticsSDK,
  FormData,
} from './src/index';

// Example usage of the Form Builder SDK

async function main() {
  console.log('=== Form Builder SDK Examples ===\n');
  
  // Create a new instance of the SDK
  const sdk = new FormBuilderSDK();
  
  // ======================================================
  // Example 1: Get Published Form
  // ======================================================
  console.log('1. Getting Published Form...');
  const form = await sdk.getForm(
    'your-project-key',
    'form-uid-123',
    'production'
  );
  
  if (form) {
    console.log('✓ Form Title:', form.form.title);
    console.log('✓ Form UID:', form.form.uid);
    console.log('✓ Project Name:', form.project.project_name);
    console.log('✓ Pages:', form.pages);
  } else {
    console.log('Form not found');
  }
  
  console.log('\n');
  
  // ======================================================
  // Example 2: Configure Analytics
  // ======================================================
  console.log('2. Configuring Analytics...');
  configureAnalytics({
    apiEndpoint: 'https://analytics.example.com/track',
    enableAPITracking: true,
  });
  console.log('✓ Analytics configured\n');
  
  // ======================================================
  // Example 3: Inject Analytics Trackers
  // ======================================================
  console.log('3. Injecting Analytics Trackers...');
  
  // Sample form data (would typically come from getForm)
  const sampleFormData: FormData = {
    form: {
      id: 'form-123',
      title: 'Contact Form',
      description: 'Please fill out this form',
      type: 'single',
    },
    pages: [
      {
        id: 'page-1',
        title: 'Contact Information',
        components: [
          {
            id: 'name-field',
            label: 'Full Name',
            value: 'text-input',
            required: true,
          },
          {
            id: 'email-field',
            label: 'Email Address',
            value: 'email',
            required: true,
          },
        ],
      },
    ],
    timestamp: new Date().toISOString(),
    version: '1.0',
    status: 'published',
    advanceAnalytics: true,
    project: {
      projectKey: 'your-project-key',
      region: 'us',
      projectName: 'your-project',
      environments: ['production'],
    },
  };
  
  // Inject trackers into the form
  const trackedForm = injectTrackers(sampleFormData);
  console.log('✓ Trackers injected into form');
  console.log('✓ Form now has onFocus, onBlur, and onChange handlers\n');
  
  // Simulate tracking events
  console.log('4. Simulating Analytics Events...');
  const nameComponent = trackedForm.pages[0].components[0];
  if (nameComponent.onFocus) {
    console.log('→ Triggering focus event on name field');
    nameComponent.onFocus({} as any);
  }
  if (nameComponent.onChange) {
    console.log('→ Triggering change event on name field');
    nameComponent.onChange('John Doe');
  }
  if (nameComponent.onBlur) {
    console.log('→ Triggering blur event on name field');
    nameComponent.onBlur({} as any);
  }
  
  // Get analytics data
  console.log('\n5. Getting Analytics Data...');
  const analyticsData = analyticsSDK.getAnalyticsData();
  console.log('✓ Analytics data collected:', analyticsData.size, 'events');
  
  // Export analytics
  const exportedAnalytics = analyticsSDK.exportAnalytics();
  console.log('✓ Exported analytics (sample):');
  console.log(exportedAnalytics.substring(0, 200) + '...\n');
  
  // ======================================================
  // Example 4: Submit Form Data
  // ======================================================
  console.log('6. Submitting Form Data...');
  try {
    const submissionResult = await sdk.submitForm('form-123', {
      formTitle: 'Contact Form',
      name: 'John Doe',
      email: 'john.doe@example.com',
      message: 'This is a test submission',
    });
    
    if (submissionResult.success) {
      console.log('✓ Form submitted successfully');
      console.log('✓ Submission ID:', submissionResult.submissionId);
      console.log('✓ Message:', submissionResult.message);
    } else {
      console.log('✗ Form submission failed:', submissionResult.message);
    }
  } catch (error) {
    console.log('✗ Form submission error:', error);
  }
  
  console.log('\n');
  
  // ======================================================
  // Example 5: Get Form with Tracking (convenience method)
  // ======================================================
  console.log('7. Using SDK Convenience Method...');
  const trackedFormViaSDK = sdk.getFormWithTracking(sampleFormData);
  console.log('✓ Form retrieved with tracking enabled');
  console.log('✓ Ready to use in your application\n');
  
  // ======================================================
  // Example 6: Get Form from Different Environment
  // ======================================================
  console.log('8. Getting Form from Different Environment...');
  const devForm = await sdk.getForm(
    'your-project-key',
    'form-uid-123',
    'development'
  );
  
  if (devForm) {
    console.log('✓ Dev Form:', devForm.form.title);
  } else {
    console.log('✗ Dev form not found');
  }
  
  console.log('\n=== Examples Complete ===');
}

// ======================================================
// Example with Button Redirect URL
// ======================================================
function buttonRedirectExample() {
  console.log('\n=== Button Redirect Example ===\n');
  
  const formWithRedirectButton: FormData = {
    form: {
      id: 'survey-form',
      title: 'Customer Survey',
      description: 'Help us improve our services',
      type: 'single',
    },
    pages: [
      {
        id: 'page-1',
        title: 'Survey Questions',
        components: [
          {
            id: 'satisfaction',
            label: 'How satisfied are you with our service?',
            htmlElement: 'select',
            required: true,
            options: [
              { value: 'very-satisfied', label: 'Very Satisfied' },
              { value: 'satisfied', label: 'Satisfied' },
              { value: 'neutral', label: 'Neutral' },
              { value: 'dissatisfied', label: 'Dissatisfied' },
            ],
          },
          {
            id: 'comments',
            label: 'Additional Comments',
            htmlElement: 'textarea',
            placeholder: 'Share your thoughts...',
            rows: 4,
          },
          {
            id: 'submit-btn',
            label: 'Submit Survey',
            htmlElement: 'button',
            buttonType: 'submit',
            redirectUrl: 'https://example.com/thank-you',
          },
          {
            id: 'cancel-btn',
            label: 'Cancel',
            htmlElement: 'button',
            buttonType: 'button',
            redirectUrl: 'https://example.com/home',
          },
        ],
      },
    ],
    timestamp: new Date().toISOString(),
    version: '1.0',
    status: 'published',
    advanceAnalytics: false,
    project: {
      projectKey: 'your-project-key',
      region: 'us',
      projectName: 'your-project',
      environments: ['production'],
    },
  };
  
  console.log('✓ Form with redirect buttons created');
  console.log('✓ Submit button redirects to: https://example.com/thank-you');
  console.log('✓ Cancel button redirects to: https://example.com/home');
  console.log('\nForm structure:', JSON.stringify(formWithRedirectButton, null, 2));
}

// ======================================================
// Example with Analytics Submission Button
// ======================================================
function analyticsSubmissionExample() {
  console.log('\n=== Analytics Submission Example ===\n');
  
  const formWithAnalyticsButton: FormData = {
    form: {
      id: 'lead-capture-form',
      title: 'Lead Capture Form',
      description: 'Capture lead information for analytics',
      type: 'single',
    },
    pages: [
      {
        id: 'page-1',
        title: 'Contact Information',
        components: [
          {
            id: 'full-name',
            label: 'Full Name',
            htmlElement: 'input',
            type: 'text',
            required: true,
            placeholder: 'John Doe',
          },
          {
            id: 'email',
            label: 'Email Address',
            htmlElement: 'input',
            type: 'email',
            required: true,
            placeholder: 'john@example.com',
          },
          {
            id: 'phone',
            label: 'Phone Number',
            htmlElement: 'input',
            type: 'tel',
            placeholder: '555-123-4567',
            countryCodes: ['+1', '+44', '+91'],
          },
          {
            id: 'newsletter',
            label: 'Subscribe to newsletter',
            htmlElement: 'input',
            type: 'checkbox',
          },
          {
            id: 'track-interest-btn',
            label: 'Track My Interest',
            htmlElement: 'button',
            buttonType: 'button',
            submitToAnalytics: true, // This will submit form data to analytics
          },
          {
            id: 'submit-and-redirect-btn',
            label: 'Submit & Continue',
            htmlElement: 'button',
            buttonType: 'button',
            submitToAnalytics: true, // Submit to analytics
            redirectUrl: 'https://example.com/thank-you', // And redirect
          },
        ],
      },
    ],
    timestamp: new Date().toISOString(),
    version: '1.0',
    status: 'published',
    advanceAnalytics: true,
    project: {
      projectKey: 'your-project-key',
      region: 'us',
      projectName: 'your-project',
      environments: ['production'],
    },
  };
  
  console.log('✓ Form with analytics submission buttons created');
  console.log('✓ "Track My Interest" button will submit data to analytics');
  console.log('✓ "Submit & Continue" button will submit to analytics AND redirect');
  console.log('\nSubmission Endpoint:');
  console.log('  URL: http://localhost:4000/api/submissions/submit');
  console.log('  Method: POST');
  console.log('\nExpected Payload:');
  console.log(JSON.stringify({
    formId: 'lead-capture-form',
    formTitle: 'Lead Capture Form',
    submittedData: {
      'full-name': 'John Doe',
      'email': 'john@example.com',
      'phone': '+1 5551234567',
      'newsletter': true,
    },
    timestamp: '2025-11-12T10:30:45.123Z',
    userId: '203.0.113.45', // Automatically detected IP address
    completionTime: 127, // Time taken to complete form in seconds
  }, null, 2));
  console.log('\nAdditional Features:');
  console.log('  ✅ Automatic IP address detection (userId)');
  console.log('  ✅ Automatic completion time tracking (in seconds)');
  console.log('  ✅ Handles all form field types (text, email, phone, checkbox, etc.)');
  console.log('\nForm structure:', JSON.stringify(formWithAnalyticsButton, null, 2));
}

// Run the example
// Uncomment the line below to run the examples
// main().catch(console.error);

// Uncomment to see button redirect example
// buttonRedirectExample();

// Uncomment to see analytics submission example
// analyticsSubmissionExample();


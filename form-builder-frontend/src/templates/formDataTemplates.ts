/**
 * Form Data Templates
 * 
 * This file contains complete form data including pages and components.
 * This data is loaded when a user opens a form.
 */

import type { Page } from '../store/pagesSlice';

export interface FormData {
  form: {
    uid: string;
    title: string;
    description: string;
    type: 'single' | 'multiple';
    page_count?: number;
    analytics?: boolean;
    advanced_analytics?: boolean;
    connectivity_options?: {
      project_key?: string;
      access_token?: string;
      region?: string;
      project_name?: string;
      environments?: string[];
    };
  };
  pages?: Page[];
  timestamp?: string;
  version?: string;
}

export const formDataTemplates: Record<string, FormData> = {
  '1': {
    form: {
      uid: '1',
      title: 'Contact Form',
      description: 'Simple contact form with name, email, and message fields',
      type: 'single',
    },
    pages: [
      {
        id: 'page-1',
        title: 'Page 1',
        components: [
          {
            id: 'title-1762810408570',
            label: 'Contact Us',
            value: 'title',
          },
          {
            id: 'description-1762810408571',
            label: 'Fill out this form to get in touch with us. We will respond within 24 hours.',
            value: 'description',
          },
          {
            id: 'text-input-1762810408573',
            label: 'Full Name',
            value: 'text-input',
            required: true,
          },
          {
            id: 'email-1762810408574',
            label: 'Email Address',
            value: 'email',
            required: true,
          },
          {
            id: 'textarea-1762810408575',
            label: 'Message',
            value: 'textarea',
            required: true,
          },
          {
            id: 'button-1762810408572',
            label: 'Submit',
            value: 'button',
            buttonType: 'primary',
          },
        ],
      },
    ],
    timestamp: '2024-01-15T10:00:00Z',
    version: '1.0',
  },

  '2': {
    form: {
      uid: '2',
      title: 'Survey Form',
      description: 'Customer satisfaction survey with rating scales',
      type: 'multiple',
    },
    pages: [
      {
        id: 'page-1',
        title: 'Page 1',
        components: [
          {
            id: 'title-1762810408570',
            label: 'Customer Satisfaction Survey',
            value: 'title',
          },
          {
            id: 'button-1762810408572',
            label: 'Next',
            value: 'button',
            buttonType: 'primary',
          },
          {
            id: 'email-1762810408574',
            label: 'Email',
            value: 'email',
            required: true,
          },
          {
            id: 'number-1762814811406',
            label: 'Age',
            value: 'number',
            required: true,
          },
          {
            id: 'group-1762814766994',
            label: 'Group',
            value: 'group',
            children: [
              {
                id: 'description-1762810408571',
                label: 'Help us improve our services by completing this short survey.',
                value: 'description',
              },
              {
                id: 'text-input-1762810408573',
                label: 'Your Name',
                value: 'text-input',
                required: true,
              },
            ],
            condition: {
              fieldId: 'number-1762814811406',
              operator: 'greaterThanOrEqual',
              value: '18',
            },
          },
        ],
      },
      {
        id: 'page-1762811434634',
        title: 'Page 2',
        components: [
          {
            id: 'title-1762811445456',
            label: 'Product Experience',
            value: 'title',
          },
          {
            id: 'text-input-1762811446894',
            label: 'Which product did you purchase?',
            value: 'text-input',
            required: true,
          },
          {
            id: 'textarea-1762811446895',
            label: 'How would you rate your experience? (1-10)',
            value: 'textarea',
            required: true,
          },
          {
            id: 'button-1762811435952',
            label: 'Next',
            value: 'button',
            buttonType: 'primary',
          },
        ],
      },
      {
        id: 'page-1762811448399',
        title: 'Page 3',
        components: [
          {
            id: 'title-1762811449350',
            label: 'Additional Feedback',
            value: 'title',
          },
          {
            id: 'textarea-1762811449352',
            label: 'Any additional comments or suggestions?',
            value: 'textarea',
          },
          {
            id: 'checkbox-1762811450061',
            label: 'I would recommend this to others',
            value: 'checkbox',
          },
          {
            id: 'button-1762811451039',
            label: 'Submit Survey',
            value: 'button',
            buttonType: 'primary',
          },
        ],
      },
    ],
    timestamp: '2025-11-10T22:49:49.276Z',
    version: '1.0',
  },

  '3': {
    form: {
      uid: '3',
      title: 'Registration Form',
      description: 'User registration with personal details',
      type: 'single',
    },
    pages: [
      {
        id: 'page-1',
        title: 'Page 1',
        components: [
          {
            id: 'title-1762810408570',
            label: 'Create Your Account',
            value: 'title',
          },
          {
            id: 'description-1762810408571',
            label: 'Register to access exclusive features and personalized content.',
            value: 'description',
          },
          {
            id: 'text-input-1762810408573',
            label: 'Full Name',
            value: 'text-input',
            required: true,
          },
          {
            id: 'email-1762810408574',
            label: 'Email Address',
            value: 'email',
            required: true,
          },
          {
            id: 'password-1762810408575',
            label: 'Password',
            value: 'password',
            required: true,
          },
          {
            id: 'phone-1762810408576',
            label: 'Phone Number',
            value: 'phone',
            countryCodes: ['US', 'CA', 'GB', 'AU'],
          },
          {
            id: 'checkbox-1762810408577',
            label: 'I agree to the Terms and Conditions',
            value: 'checkbox',
            required: true,
          },
          {
            id: 'button-1762810408572',
            label: 'Register',
            value: 'button',
            buttonType: 'primary',
          },
        ],
      },
    ],
    timestamp: '2024-01-18T11:20:00Z',
    version: '1.0',
  },

  '4': {
    form: {
      uid: '4',
      title: 'Feedback Form',
      description: 'Product feedback collection form',
      type: 'single',
    },
    pages: [
      {
        id: 'page-1',
        title: 'Page 1',
        components: [
          {
            id: 'title-1762810408570',
            label: 'We Value Your Feedback',
            value: 'title',
          },
          {
            id: 'description-1762810408571',
            label: 'Your feedback helps us improve our products and services.',
            value: 'description',
          },
          {
            id: 'text-input-1762810408573',
            label: 'Name',
            value: 'text-input',
          },
          {
            id: 'email-1762810408574',
            label: 'Email',
            value: 'email',
            required: true,
          },
          {
            id: 'text-input-1762810408575',
            label: 'Product/Service Name',
            value: 'text-input',
            required: true,
          },
          {
            id: 'textarea-1762810408576',
            label: 'Your Feedback',
            value: 'textarea',
            required: true,
          },
          {
            id: 'number-1762810408577',
            label: 'Rating (1-5)',
            value: 'number',
          },
          {
            id: 'button-1762810408572',
            label: 'Submit Feedback',
            value: 'button',
            buttonType: 'primary',
          },
        ],
      },
    ],
    timestamp: '2024-01-20T16:45:00Z',
    version: '1.0',
  },

  '5': {
    form: {
      uid: '5',
      title: 'Job Application',
      description: 'Employee recruitment application',
      type: 'multiple',
    },
    pages: [
      {
        id: 'page-1',
        title: 'Page 1',
        components: [
          {
            id: 'title-1762810408570',
            label: 'Job Application Form',
            value: 'title',
          },
          {
            id: 'description-1762810408571',
            label: 'Complete this application to apply for open positions at our company.',
            value: 'description',
          },
          {
            id: 'text-input-1762810408573',
            label: 'Full Name',
            value: 'text-input',
            required: true,
          },
          {
            id: 'email-1762810408574',
            label: 'Email Address',
            value: 'email',
            required: true,
          },
          {
            id: 'phone-1762810408575',
            label: 'Phone Number',
            value: 'phone',
            countryCodes: ['AU', 'IN', 'CA', 'US', 'GB'],
            required: true,
          },
          {
            id: 'button-1762810408572',
            label: 'Next',
            value: 'button',
            buttonType: 'primary',
          },
        ],
      },
      {
        id: 'page-1762811434634',
        title: 'Page 2',
        components: [
          {
            id: 'title-1762811445456',
            label: 'Education & Experience',
            value: 'title',
          },
          {
            id: 'text-input-1762811446894',
            label: 'Highest Education Level',
            value: 'text-input',
            required: true,
          },
          {
            id: 'text-input-1762811446895',
            label: 'Years of Experience',
            value: 'text-input',
            required: true,
          },
          {
            id: 'textarea-1762811446896',
            label: 'Previous Job Title',
            value: 'textarea',
          },
          {
            id: 'url-1762811446897',
            label: 'LinkedIn Profile',
            value: 'url',
          },
          {
            id: 'button-1762811435952',
            label: 'Next',
            value: 'button',
            buttonType: 'primary',
          },
        ],
      },
      {
        id: 'page-1762811448399',
        title: 'Page 3',
        components: [
          {
            id: 'title-1762811449350',
            label: 'Additional Information',
            value: 'title',
          },
          {
            id: 'textarea-1762811449352',
            label: 'Why do you want to work with us?',
            value: 'textarea',
            required: true,
          },
          {
            id: 'textarea-1762811450061',
            label: 'What are your salary expectations?',
            value: 'textarea',
          },
          {
            id: 'text-input-1762811451039',
            label: 'Available Start Date',
            value: 'text-input',
          },
          {
            id: 'checkbox-1762811451040',
            label: 'I certify that all information provided is accurate',
            value: 'checkbox',
            required: true,
          },
          {
            id: 'button-1762811451041',
            label: 'Submit Application',
            value: 'button',
            buttonType: 'primary',
          },
        ],
      },
    ],
    timestamp: '2024-01-22T13:10:00Z',
    version: '1.0',
  },
};


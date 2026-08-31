/**
 * Form Templates Data
 * 
 * This file contains all available form templates.
 * In production, this data would come from a backend API.
 */

export interface FormTemplate {
  uid: string;
  title: string;
  description: string;
  type: 'single' | 'multiple';
  page_count?: number;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
  updated_by?: string;
  status?: 'draft' | 'published' | 'archived';
}

export const formTemplates: FormTemplate[] = [
  {
    uid: '1',
    title: 'Contact Form',
    description: 'Simple contact form with name, email, and message fields',
    type: 'single',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    status: 'draft',
  },
  {
    uid: '2',
    title: 'Survey Form',
    description: 'Customer satisfaction survey with rating scales',
    type: 'multiple',
    createdAt: '2024-01-16T14:30:00Z',
    updatedAt: '2024-01-20T09:15:00Z',
    status: 'published',
  },
  {
    uid: '3',
    title: 'Registration Form',
    description: 'User registration with personal details',
    type: 'single',
    createdAt: '2024-01-18T11:20:00Z',
    updatedAt: '2024-01-18T11:20:00Z',
    status: 'draft',
  },
  {
    uid: '4',
    title: 'Feedback Form',
    description: 'Product feedback collection form',
    type: 'single',
    createdAt: '2024-01-20T16:45:00Z',
    updatedAt: '2024-01-22T08:30:00Z',
    status: 'draft',
  },
  {
    uid: '5',
    title: 'Job Application',
    description: 'Employee recruitment application',
    type: 'multiple',
    createdAt: '2024-01-22T13:10:00Z',
    updatedAt: '2024-01-25T10:00:00Z',
    status: 'published',
  },
];


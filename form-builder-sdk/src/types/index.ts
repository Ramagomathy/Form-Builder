/**
 * Form metadata structure
 */
export interface FormMetadata {
  uid: string;
  title: string;
  description?: string;
  type: string;
}

/**
 * Project connection options
 */
export interface ProjectInfo {
  project_name: string;
  project_key: string;
  access_token: string;
  region: string;
}

/**
 * Condition structure for conditional fields
 */
export interface Condition {
  fieldId: string;
  operator: string;
  value: string;
  children?: Component[];
}

/**
 * Component styles
 */
export interface ComponentStyles {
  container?: string;
  label?: string;
  input?: string;
  error?: string;
  helper?: string;
  wrapper?: string;
}

/**
 * Render metadata
 */
export interface RenderMetadata {
  htmlTag: string;
  inputType?: string;
  attributes: Record<string, any>;
  shouldRender: boolean;
  renderStrategy: 'input' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'button' | 'group' | 'text';
}

/**
 * Component structure
 */
export interface Component {
  id: string;
  label: string;
  htmlElement: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  validationRegex?: string;
  helpText?: string;
  errorText?: string;
  buttonType?: string;
  redirectUrl?: string; // NEW: URL to redirect to when button is clicked
  submitToAnalytics?: boolean; // NEW: Submit form data to analytics on button click
  countryCodes?: string[];
  allowAllCountries?: boolean;
  children?: Component[];
  condition?: Condition;
  options?: Array<{ value: string; label: string }>;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  rows?: number;
  // Legacy support
  value?: string;
  // Styling metadata (injected by SDK)
  cssClasses?: ComponentStyles;
  inlineStyles?: Record<string, Record<string, string | number>>;
  renderMetadata?: RenderMetadata;
}

/**
 * Page structure
 */
export interface Page {
  id: string;
  title: string;
  components: Component[];
}

/**
 * Form data structure
 */
export interface FormData {
  form: {
    uid: string;
    title: string;
    description: string;
    type: 'single' | 'multiple';
    analytics: boolean;
    advanced_analytics: boolean;
  };
  pages: any[];
  timestamp: string;
  version: string;
  status: 'draft' | 'published';
  project: {
    projectKey: string;
    region: string;
    projectName: string;
    environments: string[];
  };
}

/**
 * Field value types
 */
export type FieldValue = string | boolean | { countryCode?: string; number: string };

/**
 * Tracked component with analytics handlers and styling
 */
export interface TrackedComponent extends Component {
  onFocus?: (e: any) => void;
  onBlur?: (e: any) => void;
  onChange?: (value: FieldValue) => void;
  // Enhanced with styling and rendering info
  cssClasses?: ComponentStyles;
  inlineStyles?: Record<string, Record<string, string | number>>;
  renderMetadata?: RenderMetadata;
}

/**
 * Theme configuration
 */
export interface ThemeConfig {
  prefix?: string;
  variant?: 'default' | 'modern' | 'minimal' | 'material';
  customClasses?: Partial<Record<string, ComponentStyles>>;
}

/**
 * Tracked form data with analytics
 */
export interface TrackedFormData extends Omit<FormData, 'pages'> {
  pages: {
    components: TrackedComponent[];
  }[];
}

/**
 * Analytics configuration options
 */
export interface AnalyticsConfig {
  apiEndpoint?: string;
  enableAPITracking?: boolean;
}

/**
 * Analytics event structure
 */
export interface AnalyticsEvent {
  eventType: 'focus' | 'blur' | 'change';
  fieldId: string;
  fieldLabel: string;
  value: FieldValue | null;
  formId: string;
  timestamp: string;
}

/**
 * Published form response structure
 */
export interface PublishedFormResponse {
  uid: string;
  form: FormMetadata;
  project: ProjectInfo;
  pages: any;
  environment_uid: string;
  created_at: string;
}

/**
 * Form operation response
 */
export interface FormOperationResponse {
  success: boolean;
  message?: string;
}

/**
 * Form submission data
 */
export interface FormSubmissionData {
  formId: string;
  formTitle: string;
  submittedData: Record<string, any>;
  timestamp: string;
  userId?: string; // User's IP address
  completionTime?: number; // Time taken to complete form (in seconds)
}

/**
 * Form submission response
 */
export interface FormSubmissionResponse {
  success: boolean;
  message: string;
  submissionId?: string;
  data?: FormSubmissionData;
}

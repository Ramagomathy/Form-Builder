// Form Builder Mock Data
// This file contains mock data for all form structures in the banking app

export interface FormComponent {
  id: string;
  label: string;
  value: string;
  required?: boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  rows?: number;
  buttonType?: 'primary' | 'secondary';
  children?: FormComponent[];
  condition?: {
    fieldId: string;
    operator: string;
    value: string;
  };
}

export interface FormPage {
  id: string;
  title: string;
  components: FormComponent[];
}
export interface FormData {
  form: {
    id: string;
    title: string;
    description: string;
    type: 'single' | 'multiple';
  };
  pages: any[];
  timestamp: string;
  version: string;
  status: 'draft' | 'published';
  advanceAnalytics: boolean;
  stack?: {
    apiKey: string;
    region: string;
    stackName: string;
    environments: string[];
  };

}

export interface StackConfig {
  apiKey: string;
  managementToken: string;
  region: string;
  stackName: string;
  environments: Array<{
    urls: Array<{
      url: string;
      locale: string;
    }>;
    name: string;
    uid: string;
    created_by: string;
    updated_by: string;
    created_at: string;
    updated_at: string;
    ACL: any[];
    _version: number;
  }>;
  timestamp: string;
}

// Stack Configuration
export const stackConfig: StackConfig = {
  apiKey: "bltf569a855c2b7edb2",
  managementToken: "csf6a22b72c8d670670094b196",
  region: "eu",
  stackName: "Chase_Banking_Forms",
  environments: [
    {
      urls: [
        {
          url: "",
          locale: "en-us"
        }
      ],
      name: "dev",
      uid: "blt741f7bb5b0c89840",
      created_by: "csb8088805218a81a4",
      updated_by: "csb8088805218a81a4",
      created_at: "2025-11-10T21:06:46.293Z",
      updated_at: "2025-11-10T21:06:46.293Z",
      ACL: [],
      _version: 1
    },
    {
      urls: [
        {
          url: "",
          locale: "en-us"
        }
      ],
      name: "prod",
      uid: "blt021cc32b23914f82",
      created_by: "csb8088805218a81a4",
      updated_by: "csb8088805218a81a4",
      created_at: "2025-11-10T20:58:07.917Z",
      updated_at: "2025-11-10T20:58:07.917Z",
      ACL: [],
      _version: 1
    }
  ],
  timestamp: new Date().toISOString()
};

// ==================== CHECK BALANCE FORM ====================
export const checkBalanceForm: FormData = {
  form: {
    id: "1",
    title: "Check Balance",
    description: "View your account balances and transaction history",
    type: "single"
  },
  pages: [
    {
      id: "page-1",
      title: "Account Selection",
      components: [
        {
          id: "title-check-balance",
          label: "Check Account Balance",
          value: "title"
        },
        {
          id: "description-check-balance",
          label: "Select an account to view your current balance and available funds",
          value: "description"
        },
        {
          id: "select-account",
          label: "Select Account",
          value: "select",
          required: true,
          placeholder: "Choose an account...",
          options: [
            { value: "", label: "Choose an account..." },
            { value: "****1234", label: "Checking Account (****1234)" },
            { value: "****5678", label: "Savings Account (****5678)" },
            { value: "****9012", label: "Credit Card (****9012)" }
          ]
        },
        {
          id: "button-check-balance",
          label: "Check Balance",
          value: "button",
          buttonType: "primary"
        },
        {
          id: "button-view-all",
          label: "View All Accounts",
          value: "button",
          buttonType: "secondary"
        }
      ]
    }
  ],
  timestamp: new Date().toISOString(),
  version: "1.0",
  status: "published",
  advanceAnalytics: true,
  stack: {
    apiKey: stackConfig.apiKey,
    region: stackConfig.region,
    stackName: stackConfig.stackName,
    environments: [stackConfig.environments[0].uid]
  }
};

// ==================== TRANSFER FUNDS FORM ====================
export const transferFundsForm: FormData = {
  form: {
    id: "2",
    title: "Transfer Funds",
    description: "Transfer money between accounts instantly",
    type: "single"
  },
  pages: [
    {
      id: "page-1",
      title: "Transfer Details",
      components: [
        {
          id: "title-transfer",
          label: "Transfer Funds",
          value: "title"
        },
        {
          id: "select-from-account",
          label: "From Account",
          value: "select",
          required: true,
          placeholder: "Select account...",
          options: [
            { value: "", label: "Select account..." },
            { value: "****1234", label: "Checking Account (****1234) - $15,248.67" },
            { value: "****5678", label: "Savings Account (****5678) - $45,789.32" }
          ]
        },
        {
          id: "select-to-account",
          label: "To Account",
          value: "select",
          required: true,
          placeholder: "Select account...",
          options: [
            { value: "", label: "Select account..." },
            { value: "****1234", label: "Checking Account (****1234)" },
            { value: "****5678", label: "Savings Account (****5678)" },
            { value: "****9012", label: "Credit Card (****9012)" },
            { value: "external", label: "External Account" }
          ]
        },
        {
          id: "input-amount",
          label: "Transfer Amount ($)",
          value: "number",
          required: true,
          min: "0.01",
          step: "0.01",
          placeholder: "0.00"
        },
        {
          id: "textarea-description",
          label: "Description (Optional)",
          value: "textarea",
          rows: 3,
          placeholder: "Add a note for this transfer..."
        },
        {
          id: "button-transfer",
          label: "Transfer Now",
          value: "button",
          buttonType: "primary"
        }
      ]
    }
  ],
  timestamp: new Date().toISOString(),
  version: "1.0",
  status: "published",
  advanceAnalytics: true,
  stack: {
    apiKey: stackConfig.apiKey,
    region: stackConfig.region,
    stackName: stackConfig.stackName,
    environments: [stackConfig.environments[0].uid]
  }
};

// ==================== APPLY LOAN FORM ====================
export const applyLoanForm: FormData = {
  form: {
    id: "3",
    title: "Apply for Loan",
    description: "Quick and easy loan application process",
    type: "multiple"
  },
  pages: [
    {
      id: "page-1",
      title: "Loan Information",
      components: [
        {
          id: "title-loan",
          label: "Apply for Loan",
          value: "title"
        },
        {
          id: "select-loan-type",
          label: "Loan Type",
          value: "select",
          required: true,
          options: [
            { value: "Personal", label: "Personal Loan" },
            { value: "Home", label: "Home Loan" },
            { value: "Auto", label: "Auto Loan" },
            { value: "Business", label: "Business Loan" }
          ]
        },
        {
          id: "input-loan-amount",
          label: "Loan Amount ($)",
          value: "number",
          required: true,
          min: "1000",
          placeholder: "Enter amount"
        },
        {
          id: "textarea-purpose",
          label: "Loan Purpose",
          value: "textarea",
          required: true,
          rows: 3,
          placeholder: "Please describe the purpose of the loan..."
        },
        {
          id: "select-term",
          label: "Loan Term (months)",
          value: "select",
          required: true,
          options: [
            { value: "12", label: "12 months" },
            { value: "24", label: "24 months" },
            { value: "36", label: "36 months" },
            { value: "48", label: "48 months" },
            { value: "60", label: "60 months" }
          ]
        },
        {
          id: "button-next-1",
          label: "Next",
          value: "button",
          buttonType: "primary"
        }
      ]
    },
    {
      id: "page-2",
      title: "Personal Information",
      components: [
        {
          id: "title-personal",
          label: "Personal Information",
          value: "title"
        },
        {
          id: "select-employment",
          label: "Employment Status",
          value: "select",
          required: true,
          placeholder: "Select...",
          options: [
            { value: "", label: "Select..." },
            { value: "Employed", label: "Employed" },
            { value: "Self-Employed", label: "Self-Employed" },
            { value: "Unemployed", label: "Unemployed" },
            { value: "Retired", label: "Retired" }
          ]
        },
        {
          id: "input-annual-income",
          label: "Annual Income ($)",
          value: "number",
          required: true,
          min: "0",
          placeholder: "Enter annual income"
        },
        {
          id: "input-credit-score",
          label: "Credit Score (Optional)",
          value: "number",
          min: "300",
          max: "850",
          placeholder: "300-850"
        },
        {
          id: "button-submit-loan",
          label: "Submit Application",
          value: "button",
          buttonType: "primary"
        }
      ]
    }
  ],
  timestamp: new Date().toISOString(),
  version: "1.0",
  status: "published",
  stack: {
    apiKey: stackConfig.apiKey,
    region: stackConfig.region,
    stackName: stackConfig.stackName,
    environments: [stackConfig.environments[0].uid]
  }
};

// ==================== OPEN ACCOUNT FORM ====================
export const openAccountForm: FormData = {
  form: {
    id: "4",
    title: "Open Account",
    description: "Open a new account in minutes",
    type: "multiple"
  },
  pages: [
    {
      id: "page-1",
      title: "Account Type",
      components: [
        {
          id: "title-open-account",
          label: "Open New Account",
          value: "title"
        },
        {
          id: "description-open-account",
          label: "Choose the type of account you want to open",
          value: "description"
        },
        {
          id: "select-account-type",
          label: "Account Type",
          value: "select",
          required: true,
          placeholder: "Select account type...",
          options: [
            { value: "", label: "Select account type..." },
            { value: "checking", label: "Checking Account" },
            { value: "savings", label: "Savings Account" },
            { value: "business", label: "Business Account" },
            { value: "student", label: "Student Account" }
          ]
        },
        {
          id: "input-initial-deposit",
          label: "Initial Deposit ($)",
          value: "number",
          required: true,
          min: "0",
          step: "0.01",
          placeholder: "0.00"
        },
        {
          id: "button-next-account-1",
          label: "Next",
          value: "button",
          buttonType: "primary"
        }
      ]
    },
    {
      id: "page-2",
      title: "Personal Information",
      components: [
        {
          id: "title-personal-info",
          label: "Personal Information",
          value: "title"
        },
        {
          id: "input-full-name",
          label: "Full Name",
          value: "text-input",
          required: true,
          placeholder: "John Doe"
        },
        {
          id: "input-email",
          label: "Email Address",
          value: "email",
          required: true,
          placeholder: "john@example.com"
        },
        {
          id: "input-phone",
          label: "Phone Number",
          value: "tel",
          required: true,
          placeholder: "(555) 123-4567"
        },
        {
          id: "input-date-birth",
          label: "Date of Birth",
          value: "date",
          required: true
        },
        {
          id: "button-next-account-2",
          label: "Next",
          value: "button",
          buttonType: "primary"
        }
      ]
    },
    {
      id: "page-3",
      title: "Address Information",
      components: [
        {
          id: "title-address",
          label: "Address Information",
          value: "title"
        },
        {
          id: "input-street",
          label: "Street Address",
          value: "text-input",
          required: true,
          placeholder: "123 Main St"
        },
        {
          id: "input-city",
          label: "City",
          value: "text-input",
          required: true,
          placeholder: "New York"
        },
        {
          id: "select-state",
          label: "State",
          value: "select",
          required: true,
          placeholder: "Select state...",
          options: [
            { value: "", label: "Select state..." },
            { value: "NY", label: "New York" },
            { value: "CA", label: "California" },
            { value: "TX", label: "Texas" },
            { value: "FL", label: "Florida" }
          ]
        },
        {
          id: "input-zip",
          label: "ZIP Code",
          value: "text-input",
          required: true,
          placeholder: "10001"
        },
        {
          id: "button-next-account-3",
          label: "Next",
          value: "button",
          buttonType: "primary"
        }
      ]
    },
    {
      id: "page-4",
      title: "Review & Submit",
      components: [
        {
          id: "title-review",
          label: "Review & Submit",
          value: "title"
        },
        {
          id: "description-review",
          label: "Please review your information before submitting",
          value: "description"
        },
        {
          id: "input-ssn",
          label: "Social Security Number",
          value: "text-input",
          required: true,
          placeholder: "XXX-XX-XXXX"
        },
        {
          id: "checkbox-terms",
          label: "I agree to the Terms and Conditions",
          value: "checkbox",
          required: true
        },
        {
          id: "checkbox-privacy",
          label: "I have read and agree to the Privacy Policy",
          value: "checkbox",
          required: true
        },
        {
          id: "button-submit-account",
          label: "Submit Application",
          value: "button",
          buttonType: "primary"
        }
      ]
    }
  ],
  timestamp: new Date().toISOString(),
  version: "1.0",
  status: "published",
  advanceAnalytics: true,
  stack: {
    apiKey: stackConfig.apiKey,
    region: stackConfig.region,
    stackName: stackConfig.stackName,
    environments: [stackConfig.environments[0].uid]
  }
};

// Website Survey Form
export const websiteSurveyForm: FormData = {
  form: {
    id: "6",
    title: "Website Feedback Survey",
    description: "Help us improve your experience by answering a few questions about our website",
    type: "single",
    successMessage: "Thank you for your valuable feedback!"
  },
  pages: [
    {
      id: "page-1",
      title: "Your Experience",
      components: [
        // Personal Information
        { 
          id: "input-name", 
          label: "Your Name", 
          value: "text-input", 
          required: true, 
          placeholder: "John Doe" 
        },
        { 
          id: "input-email", 
          label: "Email Address", 
          value: "email", 
          required: true, 
          placeholder: "john@example.com" 
        },
        { 
          id: "input-phone", 
          label: "Phone Number", 
          value: "tel", 
          placeholder: "(555) 123-4567" 
        },
        
        // Radio Button - Overall Rating
        {
          id: "radio-overall-rating",
          label: "How would you rate your overall experience with our website?",
          value: "text-input",
          type: "radio",
          htmlElement: "input",
          required: true,
          options: [
            { value: "excellent", label: "Excellent" },
            { value: "good", label: "Good" },
            { value: "average", label: "Average" },
            { value: "poor", label: "Poor" },
            { value: "very-poor", label: "Very Poor" }
          ]
        },
        
        // Dropdown - How did you hear about us
        {
          id: "select-referral",
          label: "How did you hear about us?",
          value: "select",
          required: true,
          placeholder: "Select an option...",
          options: [
            { value: "", label: "Select an option..." },
            { value: "search-engine", label: "Search Engine (Google, Bing, etc.)" },
            { value: "social-media", label: "Social Media" },
            { value: "friend-referral", label: "Friend or Family Referral" },
            { value: "advertisement", label: "Online Advertisement" },
            { value: "news-article", label: "News Article or Blog" },
            { value: "other", label: "Other" }
          ]
        },
        
        // Dropdown - Primary reason for visit
        {
          id: "select-visit-reason",
          label: "What was the primary reason for your visit today?",
          value: "select",
          required: true,
          placeholder: "Select a reason...",
          options: [
            { value: "", label: "Select a reason..." },
            { value: "check-balance", label: "Check Account Balance" },
            { value: "transfer-money", label: "Transfer Money" },
            { value: "apply-loan", label: "Apply for a Loan" },
            { value: "open-account", label: "Open New Account" },
            { value: "browse-services", label: "Browse Services" },
            { value: "contact-support", label: "Contact Support" },
            { value: "other", label: "Other" }
          ]
        },
        
        // Checkboxes - Features Used
        {
          id: "checkbox-feature-check-balance",
          label: "I used the Check Balance feature",
          value: "checkbox"
        },
        {
          id: "checkbox-feature-transfer",
          label: "I used the Transfer Funds feature",
          value: "checkbox"
        },
        {
          id: "checkbox-feature-loan",
          label: "I used the Apply for Loan feature",
          value: "checkbox"
        },
        {
          id: "checkbox-feature-account",
          label: "I used the Open Account feature",
          value: "checkbox"
        },
        {
          id: "checkbox-feature-contact",
          label: "I used the Contact Us form",
          value: "checkbox"
        },
        
        // Radio Button - Ease of Use
        {
          id: "radio-ease-of-use",
          label: "How easy was it to find what you were looking for?",
          value: "text-input",
          type: "radio",
          htmlElement: "input",
          required: true,
          options: [
            { value: "very-easy", label: "Very Easy" },
            { value: "easy", label: "Easy" },
            { value: "neutral", label: "Neutral" },
            { value: "difficult", label: "Difficult" },
            { value: "very-difficult", label: "Very Difficult" }
          ]
        },
        
        // Radio Button - Design Rating
        {
          id: "radio-design",
          label: "How would you rate the website design?",
          value: "text-input",
          type: "radio",
          htmlElement: "input",
          required: true,
          options: [
            { value: "5", label: "Excellent (5/5)" },
            { value: "4", label: "Good (4/5)" },
            { value: "3", label: "Average (3/5)" },
            { value: "2", label: "Below Average (2/5)" },
            { value: "1", label: "Poor (1/5)" }
          ]
        },
        
        // Dropdown - Recommendation Likelihood
        {
          id: "select-recommendation",
          label: "How likely are you to recommend our services to others?",
          value: "select",
          required: true,
          placeholder: "Select likelihood...",
          options: [
            { value: "", label: "Select likelihood..." },
            { value: "10", label: "10 - Extremely Likely" },
            { value: "9", label: "9 - Very Likely" },
            { value: "8", label: "8 - Likely" },
            { value: "7", label: "7 - Somewhat Likely" },
            { value: "6", label: "6 - Neutral" },
            { value: "5", label: "5 - Somewhat Unlikely" },
            { value: "4", label: "4 - Unlikely" },
            { value: "3", label: "3 - Very Unlikely" },
            { value: "2", label: "2 - Extremely Unlikely" },
            { value: "1", label: "1 - Would Not Recommend" }
          ]
        },
        
        // Checkboxes - Improvement Areas
        {
          id: "checkbox-improve-speed",
          label: "Website loading speed needs improvement",
          value: "checkbox"
        },
        {
          id: "checkbox-improve-navigation",
          label: "Navigation could be easier",
          value: "checkbox"
        },
        {
          id: "checkbox-improve-design",
          label: "Design needs improvement",
          value: "checkbox"
        },
        {
          id: "checkbox-improve-mobile",
          label: "Mobile experience needs work",
          value: "checkbox"
        },
        {
          id: "checkbox-improve-content",
          label: "Need more helpful content",
          value: "checkbox"
        },
        
        // Text Area - Additional Comments
        {
          id: "textarea-comments",
          label: "Additional Comments or Suggestions",
          value: "textarea",
          rows: 6,
          placeholder: "Tell us more about your experience or share any suggestions..."
        },
        
        // Checkbox - Follow Up
        {
          id: "checkbox-follow-up",
          label: "I would like to be contacted about my feedback",
          value: "checkbox",
          htmlElement: 'input',
          type: 'checkbox'
        },
        
        // Submit Button
        { 
          id: "button-submit", 
          label: "Submit Survey", 
          value: "button", 
          buttonType: "primary" 
        }
      ]
    }
  ],
  timestamp: new Date().toISOString(),
  version: "1.0",
  status: "published",
  advanceAnalytics: true,
  stack: {
    apiKey: stackConfig.apiKey,
    region: stackConfig.region,
    stackName: stackConfig.stackName,
    environments: [stackConfig.environments[0].uid]
  }
};

// Export all forms
export const allForms = {
  checkBalance: checkBalanceForm,
  transferFunds: transferFundsForm,
  applyLoan: applyLoanForm,
  openAccount: openAccountForm,
  websiteSurvey: websiteSurveyForm
};

// Helper function to get form by ID
export const getFormById = (formId: string): FormData | undefined => {
  return Object.values(allForms).find(form => form.form.id === formId);
};

// Helper function to get all forms
export const getAllForms = (): FormData[] => {
  return Object.values(allForms);
};

// Helper function to get form by type
export const getFormsByType = (type: 'single' | 'multiple'): FormData[] => {
  return Object.values(allForms).filter(form => form.form.type === type);
};


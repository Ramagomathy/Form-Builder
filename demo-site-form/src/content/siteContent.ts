/**
 * Site Content
 *
 * All page copy for the demo banking site lives here as plain TypeScript.
 * There is no CMS behind this file - edit the objects below to change what
 * the pages render. Field names match exactly what the pages consume.
 */

// ==================== SHARED SHAPES ====================

export interface ServiceContent {
  uid: string;
  service_id: string;
  title: string;
  description: string;
  icon_type: string;
  color: string;
  link: string;
  features: string[];
}

export interface FeatureContent {
  uid: string;
  feature_id: string;
  title: string;
  description: string;
  icon: string;
}

export interface TeamMemberContent {
  uid: string;
  name: string;
  position: string;
  bio: string;
  photo?: {
    url: string;
    title: string;
  };
}

export interface CompanyInfoContent {
  company_name: string;
  tagline: string;
  description: string;
  founded: string;
  headquarters: string;
  employees: string;
  customers: string;
}

export interface ContactInfoContent {
  phone: string;
  email: string;
  address: string;
  hours: string;
  emergency_phone?: string;
}

// ==================== PER-PAGE SHAPES ====================

export interface HomeContent {
  services: ServiceContent[];
  features: FeatureContent[];
}

export interface AboutContent {
  companyInfo: CompanyInfoContent;
  teamMembers: TeamMemberContent[];
}

export interface ServicesContent {
  services: ServiceContent[];
}

export interface ContactContent {
  contactInfo: ContactInfoContent;
}

/** The four service pages each render a single service entry. */
export type ServicePageContent = ServiceContent;

// ==================== SERVICES ====================

export const checkBalanceContent: ServicePageContent = {
  uid: 'service-check-balance',
  service_id: 'check-balance',
  title: 'Check Balance',
  description: 'View your account balances and transaction history',
  icon_type: 'balance',
  color: '#10b981',
  link: '/check-balance',
  features: [
    'View individual account balance',
    'Check all accounts at once',
    'Real-time balance updates',
    'Transaction history',
    'Export account statements'
  ]
};

export const applyLoanContent: ServicePageContent = {
  uid: 'service-apply-loan',
  service_id: 'apply-loan',
  title: 'Apply for Loan',
  description: 'Get instant loan approval with competitive rates',
  icon_type: 'loan',
  color: '#3b82f6',
  link: '/apply-loan',
  features: [
    'Personal loans up to $50,000',
    'Home loans with low rates',
    'Auto financing options',
    'Business loans available',
    'Quick approval process'
  ]
};

export const transferFundsContent: ServicePageContent = {
  uid: 'service-transfer-funds',
  service_id: 'transfer-funds',
  title: 'Transfer Funds',
  description: 'Quick and secure money transfers between accounts',
  icon_type: 'transfer',
  color: '#8b5cf6',
  link: '/transfer',
  features: [
    'Instant internal transfers',
    'External bank transfers',
    'Scheduled transfers',
    'Recurring payments',
    'Transaction confirmations'
  ]
};

export const openAccountContent: ServicePageContent = {
  uid: 'service-open-account',
  service_id: 'open-account',
  title: 'Open Account',
  description: 'Start your banking journey with us today',
  icon_type: 'account',
  color: '#f59e0b',
  link: '/open-account',
  features: [
    'No minimum balance',
    'Free checking accounts',
    'High-yield savings',
    'Online account opening',
    'Instant account number'
  ]
};

/** Ordered list of services, used by the Home and Services pages. */
export const allServices: ServiceContent[] = [
  checkBalanceContent,
  applyLoanContent,
  transferFundsContent,
  openAccountContent
];

// ==================== FEATURES ====================

export const allFeatures: FeatureContent[] = [
  {
    uid: 'feature-online-banking',
    feature_id: 'online-banking',
    title: '24/7 Online Banking',
    description: 'Access your accounts anytime, anywhere',
    icon: '✓'
  },
  {
    uid: 'feature-secure',
    feature_id: 'secure',
    title: 'Secure Transactions',
    description: 'Bank-level encryption for all transactions',
    icon: '✓'
  },
  {
    uid: 'feature-instant',
    feature_id: 'instant',
    title: 'Instant Approvals',
    description: 'Get quick decisions on loans and accounts',
    icon: '✓'
  },
  {
    uid: 'feature-low-fees',
    feature_id: 'low-fees',
    title: 'Low Fees',
    description: 'Competitive rates and minimal charges',
    icon: '✓'
  },
  {
    uid: 'feature-mobile',
    feature_id: 'mobile',
    title: 'Mobile App',
    description: 'Bank on the go with our award-winning app',
    icon: '✓'
  },
  {
    uid: 'feature-support',
    feature_id: 'support',
    title: 'Customer Support',
    description: '24/7 customer service and live chat',
    icon: '✓'
  }
];

// ==================== PAGE CONTENT ====================

export const homeContent: HomeContent = {
  services: allServices,
  features: allFeatures
};

export const servicesContent: ServicesContent = {
  services: allServices
};

export const aboutContent: AboutContent = {
  companyInfo: {
    company_name: 'Chase Bank',
    tagline: 'Your trusted financial partner',
    description:
      'Chase Bank has been serving customers for over 100 years, providing comprehensive banking solutions for individuals and businesses. We are committed to helping you achieve your financial goals with innovative products, competitive rates, and exceptional customer service.',
    founded: '1924',
    headquarters: 'New York, NY',
    employees: '250,000+',
    customers: '60 million+'
  },
  teamMembers: [
    {
      uid: 'team-john-smith',
      name: 'John Smith',
      position: 'Chief Executive Officer',
      bio: 'Leading Chase Bank with over 25 years of banking experience',
      photo: {
        url: 'https://i.pravatar.cc/150?img=12',
        title: 'John Smith'
      }
    },
    {
      uid: 'team-sarah-johnson',
      name: 'Sarah Johnson',
      position: 'Chief Financial Officer',
      bio: 'Managing financial operations and strategic planning',
      photo: {
        url: 'https://i.pravatar.cc/150?img=5',
        title: 'Sarah Johnson'
      }
    },
    {
      uid: 'team-michael-chen',
      name: 'Michael Chen',
      position: 'Chief Technology Officer',
      bio: 'Driving digital innovation and technology solutions',
      photo: {
        url: 'https://i.pravatar.cc/150?img=33',
        title: 'Michael Chen'
      }
    },
    {
      uid: 'team-emily-rodriguez',
      name: 'Emily Rodriguez',
      position: 'Head of Customer Service',
      bio: 'Ensuring exceptional customer experience and satisfaction',
      photo: {
        url: 'https://i.pravatar.cc/150?img=9',
        title: 'Emily Rodriguez'
      }
    }
  ]
};

export const contactContent: ContactContent = {
  contactInfo: {
    phone: '1-800-CHASE-00 (1-800-242-7300)',
    email: 'support@chase.com',
    address: '270 Park Avenue, New York, NY 10017',
    hours:
      'Monday - Friday: 8:00 AM - 8:00 PM EST\nSaturday - Sunday: 9:00 AM - 5:00 PM EST',
    emergency_phone: '1-800-555-0199'
  }
};

// ==================== REGISTRY ====================

/** Every page key the site can ask for, mapped to its content shape. */
export interface SiteContent {
  home: HomeContent;
  about: AboutContent;
  services: ServicesContent;
  contact: ContactContent;
  checkBalance: ServicePageContent;
  applyLoan: ServicePageContent;
  transferFunds: ServicePageContent;
  openAccount: ServicePageContent;
}

export const siteContent: SiteContent = {
  home: homeContent,
  about: aboutContent,
  services: servicesContent,
  contact: contactContent,
  checkBalance: checkBalanceContent,
  applyLoan: applyLoanContent,
  transferFunds: transferFundsContent,
  openAccount: openAccountContent
};

export type SiteContentKey = keyof SiteContent;

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  link: string;
  color: string;
  features: string[];
}

export const services: Service[] = [
  {
    id: 'check-balance',
    title: 'Check Balance',
    description: 'View your account balances and transaction history',
    icon: 'balance',
    link: '/check-balance',
    color: '#10b981',
    features: [
      'View individual account balance',
      'Check all accounts at once',
      'Real-time balance updates',
      'Transaction history',
      'Export account statements'
    ]
  },
  {
    id: 'apply-loan',
    title: 'Apply for Loan',
    description: 'Get instant loan approval with competitive rates',
    icon: 'loan',
    link: '/apply-loan',
    color: '#3b82f6',
    features: [
      'Personal loans up to $50,000',
      'Home loans with low rates',
      'Auto financing options',
      'Business loans available',
      'Quick approval process'
    ]
  },
  {
    id: 'transfer',
    title: 'Transfer Funds',
    description: 'Quick and secure money transfers between accounts',
    icon: 'transfer',
    link: '/transfer',
    color: '#8b5cf6',
    features: [
      'Instant internal transfers',
      'External bank transfers',
      'Scheduled transfers',
      'Recurring payments',
      'Transaction confirmations'
    ]
  },
  {
    id: 'open-account',
    title: 'Open Account',
    description: 'Start your banking journey with us today',
    icon: 'account',
    link: '/open-account',
    color: '#f59e0b',
    features: [
      'No minimum balance',
      'Free checking accounts',
      'High-yield savings',
      'Online account opening',
      'Instant account number'
    ]
  }
];


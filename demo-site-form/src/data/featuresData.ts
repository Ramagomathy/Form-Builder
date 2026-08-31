export interface Feature {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const features: Feature[] = [
  {
    id: 'online-banking',
    title: '24/7 Online Banking',
    description: 'Access your accounts anytime, anywhere',
    icon: '✓'
  },
  {
    id: 'secure',
    title: 'Secure Transactions',
    description: 'Bank-level encryption for all transactions',
    icon: '✓'
  },
  {
    id: 'instant',
    title: 'Instant Approvals',
    description: 'Get quick decisions on loans and accounts',
    icon: '✓'
  },
  {
    id: 'low-fees',
    title: 'Low Fees',
    description: 'Competitive rates and minimal charges',
    icon: '✓'
  },
  {
    id: 'mobile',
    title: 'Mobile App',
    description: 'Bank on the go with our award-winning app',
    icon: '✓'
  },
  {
    id: 'support',
    title: 'Customer Support',
    description: '24/7 customer service and live chat',
    icon: '✓'
  }
];


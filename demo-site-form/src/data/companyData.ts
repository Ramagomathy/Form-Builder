export interface CompanyInfo {
  name: string;
  tagline: string;
  description: string;
  founded: string;
  headquarters: string;
  employees: string;
  customers: string;
}

export interface TeamMember {
  id: string;
  name: string;
  position: string;
  bio: string;
  image: string;
}

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
  hours: string;
}

export const companyInfo: CompanyInfo = {
  name: 'Chase Bank',
  tagline: 'Your trusted financial partner',
  description: 'Chase Bank has been serving customers for over 100 years, providing comprehensive banking solutions for individuals and businesses. We are committed to helping you achieve your financial goals with innovative products, competitive rates, and exceptional customer service.',
  founded: '1924',
  headquarters: 'New York, NY',
  employees: '250,000+',
  customers: '60 million+'
};

export const teamMembers: TeamMember[] = [
  {
    id: '1',
    name: 'John Smith',
    position: 'Chief Executive Officer',
    bio: 'Leading Chase Bank with over 25 years of banking experience',
    image: 'https://i.pravatar.cc/150?img=12'
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    position: 'Chief Financial Officer',
    bio: 'Managing financial operations and strategic planning',
    image: 'https://i.pravatar.cc/150?img=5'
  },
  {
    id: '3',
    name: 'Michael Chen',
    position: 'Chief Technology Officer',
    bio: 'Driving digital innovation and technology solutions',
    image: 'https://i.pravatar.cc/150?img=33'
  },
  {
    id: '4',
    name: 'Emily Rodriguez',
    position: 'Head of Customer Service',
    bio: 'Ensuring exceptional customer experience and satisfaction',
    image: 'https://i.pravatar.cc/150?img=9'
  }
];

export const contactInfo: ContactInfo = {
  phone: '1-800-CHASE-00 (1-800-242-7300)',
  email: 'support@chase.com',
  address: '270 Park Avenue, New York, NY 10017',
  hours: 'Monday - Friday: 8:00 AM - 8:00 PM EST\nSaturday - Sunday: 9:00 AM - 5:00 PM EST'
};


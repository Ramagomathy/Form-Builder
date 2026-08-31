import type { Account } from '../types';

export const mockAccounts: Account[] = [
  {
    accountNumber: '****1234',
    accountType: 'Checking',
    balance: 15248.67,
    availableBalance: 15248.67,
    accountHolder: 'John Doe'
  },
  {
    accountNumber: '****5678',
    accountType: 'Savings',
    balance: 45789.32,
    availableBalance: 45789.32,
    accountHolder: 'John Doe'
  },
  {
    accountNumber: '****9012',
    accountType: 'Credit Card',
    balance: -2341.50,
    availableBalance: 7658.50,
    accountHolder: 'John Doe'
  }
];


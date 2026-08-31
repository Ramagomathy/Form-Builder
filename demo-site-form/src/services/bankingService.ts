import type { 
  Account, 
  LoanApplication, 
  LoanResponse, 
  TransferRequest, 
  TransferResponse,
  AccountApplication,
  AccountResponse 
} from '../types';
import { mockAccounts } from '../mocks/accountData';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const checkBalance = async (accountNumber: string): Promise<Account | null> => {
  await delay(800);
  
  const account = mockAccounts.find(acc => acc.accountNumber === accountNumber);
  return account || null;
};

export const getAllAccounts = async (): Promise<Account[]> => {
  await delay(600);
  return mockAccounts;
};

export const applyForLoan = async (application: LoanApplication): Promise<LoanResponse> => {
  await delay(1500);
  
  // Mock loan approval logic
  const creditScore = application.creditScore || Math.floor(Math.random() * 300) + 500;
  const isApproved = creditScore >= 650 && application.annualIncome >= application.amount / 3;
  
  if (isApproved) {
    const interestRate = creditScore >= 750 ? 4.5 : creditScore >= 700 ? 5.5 : 6.5;
    const monthlyPayment = (application.amount * (interestRate / 100 / 12)) / 
                           (1 - Math.pow(1 + (interestRate / 100 / 12), -application.term));
    
    return {
      applicationId: `LOAN-${Date.now()}`,
      status: 'Approved',
      approvedAmount: application.amount,
      interestRate: interestRate,
      monthlyPayment: Math.round(monthlyPayment * 100) / 100,
      message: `Congratulations! Your ${application.loanType} loan has been approved.`
    };
  } else {
    return {
      applicationId: `LOAN-${Date.now()}`,
      status: 'Pending',
      message: 'Your loan application is under review. We will contact you within 2-3 business days.'
    };
  }
};

export const transferFunds = async (transfer: TransferRequest): Promise<TransferResponse> => {
  await delay(1000);
  
  // Mock validation
  const fromAccount = mockAccounts.find(acc => acc.accountNumber === transfer.fromAccount);
  
  if (!fromAccount || fromAccount.availableBalance < transfer.amount) {
    return {
      transactionId: `TXN-${Date.now()}`,
      status: 'Failed',
      timestamp: new Date().toISOString(),
      message: 'Insufficient funds or invalid account.'
    };
  }
  
  return {
    transactionId: `TXN-${Date.now()}`,
    status: 'Success',
    timestamp: new Date().toISOString(),
    message: `Successfully transferred $${transfer.amount.toFixed(2)}`
  };
};

export const openNewAccount = async (application: AccountApplication): Promise<AccountResponse> => {
  await delay(1200);
  
  // Mock account creation
  const accountNumber = `****${Math.floor(Math.random() * 9000) + 1000}`;
  
  return {
    accountNumber,
    status: 'Approved',
    message: `Your ${application.accountType} account has been created successfully!`
  };
};


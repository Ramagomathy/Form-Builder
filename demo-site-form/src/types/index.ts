export interface Account {
  accountNumber: string;
  accountType: 'Checking' | 'Savings' | 'Credit Card';
  balance: number;
  availableBalance: number;
  accountHolder: string;
}

export interface LoanApplication {
  loanType: 'Personal' | 'Home' | 'Auto' | 'Business';
  amount: number;
  purpose: string;
  term: number;
  employmentStatus: string;
  annualIncome: number;
  creditScore?: number;
}

export interface LoanResponse {
  applicationId: string;
  status: 'Approved' | 'Pending' | 'Denied';
  approvedAmount?: number;
  interestRate?: number;
  monthlyPayment?: number;
  message: string;
}

export interface TransferRequest {
  fromAccount: string;
  toAccount: string;
  amount: number;
  description?: string;
}

export interface TransferResponse {
  transactionId: string;
  status: 'Success' | 'Failed';
  timestamp: string;
  message: string;
}

export interface AccountApplication {
  accountType: 'Checking' | 'Savings';
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  ssn: string;
  initialDeposit: number;
}

export interface AccountResponse {
  accountNumber: string;
  status: 'Approved' | 'Pending';
  message: string;
}


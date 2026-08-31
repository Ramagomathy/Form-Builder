import { useState, useMemo } from 'react';
import Card from '../components/Card';
import FormRenderer from '../components/FormRenderer';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import type { Account } from '../types';
import { checkBalance, getAllAccounts } from '../services/bankingService';
import { useSiteContent } from '../hooks/useSiteContent';
import { checkBalanceForm } from '../mocks/formMocks';
import { getTrackedForm } from '../services/analyticsService';
import './FormPages.css';
import SubmissionConfirmation from '../components/SubmissionConfirmation';

const CheckBalance = () => {
  const { data: serviceInfo, loading: serviceLoading, error: serviceError, refetch } = useSiteContent('checkBalance');
  const [account, setAccount] = useState<Account | null>(null);
  const [allAccounts, setAllAccounts] = useState<Account[]>([]);
  const [viewAll, setViewAll] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Get tracked form with analytics
  const trackedForm = useMemo(() => getTrackedForm(checkBalanceForm), []);

  const handleFormSubmit = async (formData: Record<string, any>) => {
    console.log("handleFormSubmit");
    setIsSubmitted(true);
    const accountNumber = formData['select-account'];
    
    if (accountNumber) {
      const result = await checkBalance(accountNumber);
      setAccount(result);
      setViewAll(false);
    }
  };

  const handleViewAll = async () => {
    const accounts = await getAllAccounts();
    setAllAccounts(accounts);
    setViewAll(true);
    setAccount(null);
  };

  if (serviceLoading) {
    return (
      <div className="page-container">
        <LoadingSpinner size="large" message="Loading service..." />
      </div>
    );
  }

  const showError = serviceError && !serviceInfo;

  return (
    <div className="page-container">
      {showError && (
        <ErrorMessage
          message="Failed to load service information."
          onRetry={refetch}
        />
      )}

      {serviceInfo && (
        <>
          <div className="page-hero" style={{ backgroundColor: serviceInfo.color + '15' }}>
            <div className="hero-icon" style={{ backgroundColor: serviceInfo.color }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="5" width="18" height="14" rx="2" stroke="white" strokeWidth="2"/>
                <path d="M3 10H21" stroke="white" strokeWidth="2"/>
                <circle cx="7" cy="14" r="1" fill="white"/>
              </svg>
            </div>
            <h1>{serviceInfo.title}</h1>
            <p>{serviceInfo.description}</p>
          </div>

          {serviceInfo.features && serviceInfo.features.length > 0 && (
            <Card className="features-card">
              <h2>Service Features</h2>
              <div className="features-checklist">
                <ul>
                  {serviceInfo.features.map((feature, index) => (
                    <li key={index}>
                      <span className="check-icon">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          )}
        </>
      )}

      {isSubmitted ? <SubmissionConfirmation
        title="Check Balance Submitted Successfully!"
        message="Your check balance has been submitted successfully."
        submittedData={[]}
        onReset={() => setIsSubmitted(false)}
        resetButtonText="Submit Another Check Balance"
        icon="✓"
      /> : <FormRenderer
        formData={trackedForm}
        onSubmit={handleFormSubmit}
      />
      }
      <Card>
        <div className="form-actions">
          <button type="button" onClick={handleViewAll} className="btn btn-secondary">
            View All Accounts
          </button>
        </div>

        {account && !viewAll && (
          <div className="result-card success">
            <h3>Account Details</h3>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Account Number:</span>
                <span className="info-value">{account.accountNumber}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Account Type:</span>
                <span className="info-value">{account.accountType}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Account Holder:</span>
                <span className="info-value">{account.accountHolder}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Current Balance:</span>
                <span className="info-value balance">${account.balance.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Available Balance:</span>
                <span className="info-value balance">${account.availableBalance.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
              </div>
            </div>
          </div>
        )}

        {viewAll && allAccounts.length > 0 && (
          <div className="result-card success">
            <h3>All Accounts</h3>
            <div className="accounts-list">
              {allAccounts.map((acc, index) => (
                <div key={index} className="account-item">
                  <div className="account-header">
                    <h4>{acc.accountType}</h4>
                    <span className="account-number">{acc.accountNumber}</span>
                  </div>
                  <div className="account-balance">
                    <div>
                      <span className="balance-label">Current Balance:</span>
                      <span className="balance-amount">${acc.balance.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                    </div>
                    <div>
                      <span className="balance-label">Available:</span>
                      <span className="balance-amount">${acc.availableBalance.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default CheckBalance;


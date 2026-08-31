import { useState, useMemo } from 'react';
import Card from '../components/Card';
import FormRenderer from '../components/FormRenderer';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SubmissionConfirmation from '../components/SubmissionConfirmation';
import type { AccountApplication, AccountResponse } from '../types';
import { openNewAccount } from '../services/bankingService';
import { useSiteContent } from '../hooks/useSiteContent';
import { openAccountForm } from '../mocks/formMocks';
import { getTrackedForm } from '../services/analyticsService';
import './FormPages.css';

const OpenAccount = () => {
  const { data: serviceInfo, loading: serviceLoading, error: serviceError, refetch } = useSiteContent('openAccount');
  const [response, setResponse] = useState<AccountResponse | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Get tracked form with analytics
  const trackedForm = useMemo(() => getTrackedForm(openAccountForm), []);

  const handleFormSubmit = async (formData: Record<string, any>) => {
    // Extract full name and split it
    const fullName = formData['input-full-name'] || '';
    const nameParts = fullName.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const accountApplication: AccountApplication = {
      accountType: formData['select-account-type'] || 'Checking',
      firstName: firstName,
      lastName: lastName,
      email: formData['input-email'] || '',
      phone: formData['input-phone'] || '',
      ssn: formData['input-ssn'] || '',
      initialDeposit: Number(formData['input-initial-deposit']) || 0
    };
    
    const result = await openNewAccount(accountApplication);
    setResponse(result);
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setResponse(null);
    setIsSubmitted(false);
  };

  if (serviceLoading) {
    return (
      <div className="page-container">
        <LoadingSpinner size="large" message="Loading service..." />
      </div>
    );
  }

  const showError = serviceError && !serviceInfo;

  // Show confirmation page after successful submission
  if (isSubmitted && response) {
    const submittedData = [
      { label: 'Application ID', value: response.applicationId },
      { label: 'Status', value: <span className={`status-${response.status.toLowerCase()}`}>{response.status}</span> },
    ];

    if (response.accountNumber) {
      submittedData.push(
        { label: 'Account Number', value: response.accountNumber },
        { label: 'Account Type', value: response.accountType || '' }
      );
    }

    const additionalContent = serviceInfo && (
      <Card className="info-card">
        <h3>🎉 Welcome to Our Banking Family!</h3>
        <ul className="tips-list">
          <li>Your account will be active within 1 business day</li>
          <li>Check your email for account setup instructions</li>
          <li>Your debit card will arrive within 7-10 business days</li>
          <li>Set up online banking to manage your account 24/7</li>
          <li>Contact us anytime if you need assistance</li>
        </ul>
      </Card>
    );

    return (
      <SubmissionConfirmation
        title={response.status === 'Approved' ? 'Account Opened Successfully! 🎊' : 'Application Submitted!'}
        message={response.message}
        submittedData={submittedData}
        onReset={handleReset}
        resetButtonText="Open Another Account"
        additionalContent={additionalContent}
        icon={response.status === 'Approved' ? '✓' : '📋'}
      />
    );
  }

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
                <path d="M12 5V19M5 12H19" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2"/>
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

      <FormRenderer
        formData={trackedForm}
        onSubmit={handleFormSubmit}
      />

      {serviceInfo && (
        <Card className="info-card">
          <h3>💡 Account Opening Tips</h3>
          <ul className="tips-list">
            <li>Have your Social Security Number ready</li>
            <li>Make sure your contact information is accurate</li>
            <li>Review all terms and conditions carefully</li>
            <li>Your account will be active within 1 business day</li>
            <li>You'll receive your debit card within 7-10 business days</li>
          </ul>
        </Card>
      )}
    </div>
  );
};

export default OpenAccount;

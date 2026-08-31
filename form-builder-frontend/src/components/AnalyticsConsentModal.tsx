import { useEffect } from "react";
import "./AnalyticsConsentModal.css";

interface AnalyticsConsentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConsent: () => void;
  type?: 'basic' | 'advanced' | 'disable-basic' | 'disable-advanced';
}

const AnalyticsConsentModal = ({ isOpen, onClose, onConsent, type = 'basic' }: AnalyticsConsentModalProps) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isAdvanced = type === 'advanced';
  const isDisableBasic = type === 'disable-basic';
  const isDisableAdvanced = type === 'disable-advanced';
  const isDisable = isDisableBasic || isDisableAdvanced;

  return (
    <div className="custom-modal-overlay" onClick={onClose}>
      <div className={`custom-modal ${(isAdvanced || isDisableAdvanced) ? 'warning' : ''} ${isDisable ? 'disable' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="custom-modal-header">
          <h2 className="custom-modal-title">
            {isDisableBasic && 'Disable Analytics?'}
            {isDisableAdvanced && 'Disable Advanced Analytics?'}
            {!isDisable && (isAdvanced ? 'Enable Advanced Analytics?' : 'Enable Analytics?')}
          </h2>
          <button className="custom-modal-close" onClick={onClose} aria-label="Close modal">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="custom-modal-body">
          <div className="analytics-consent-content">
            {isDisableBasic ? (
              <>
                <svg 
                  className="analytics-consent-icon disable" 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  strokeWidth={1.5} 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" 
                  />
                </svg>
                <p className="analytics-consent-message">
                  Disabling analytics will stop collecting form data. This includes:
                </p>
                <ul className="analytics-consent-list">
                  <li>No more form submission tracking</li>
                  <li>Loss of completion rate insights</li>
                  <li>No error and validation statistics</li>
                  <li>Performance metrics will not be recorded</li>
                </ul>
                <p className="analytics-consent-note warning">
                  ⚠️ Existing analytics data will be preserved but no new data will be collected. This action will also disable Advanced Analytics if enabled.
                </p>
              </>
            ) : isDisableAdvanced ? (
              <>
                <svg 
                  className="analytics-consent-icon disable warning" 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  strokeWidth={1.5} 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" 
                  />
                </svg>
                <p className="analytics-consent-message">
                  Disabling advanced analytics will stop tracking detailed user behavior. This includes:
                </p>
                <ul className="analytics-consent-list">
                  <li>No more individual user session tracking</li>
                  <li>No detailed browsing pattern analysis</li>
                  <li>Time tracking on fields will be disabled</li>
                  <li>Device and location tracking will stop</li>
                  <li>Drop-off analysis will not be available</li>
                </ul>
                <p className="analytics-consent-note">
                  Basic analytics will continue to collect general form submission data. Existing advanced analytics data will be preserved.
                </p>
              </>
            ) : isAdvanced ? (
              <>
                <svg 
                  className="analytics-consent-icon warning" 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  strokeWidth={1.5} 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" 
                  />
                </svg>
                <div className="analytics-warning-badge">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                  <span>User Tracking Warning</span>
                </div>
                <p className="analytics-consent-message">
                  Advanced analytics will track detailed user behavior and interactions. This includes:
                </p>
                <ul className="analytics-consent-list">
                  <li>Individual user sessions and identifiers</li>
                  <li>Detailed browsing patterns and click tracking</li>
                  <li>Time spent on each field and page</li>
                  <li>Device, browser, and location information</li>
                  <li>Drop-off points and abandonment data</li>
                </ul>
                <p className="analytics-consent-note warning">
                  ⚠️ This level of tracking may require user consent and privacy disclosures depending on your jurisdiction (GDPR, CCPA, etc.).
                </p>
              </>
            ) : (
              <>
                <svg 
                  className="analytics-consent-icon" 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  strokeWidth={1.5} 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" 
                  />
                </svg>
                <p className="analytics-consent-message">
                  Enabling analytics will store form data in our database. This includes:
                </p>
                <ul className="analytics-consent-list">
                  <li>Form submission counts</li>
                  <li>Basic completion rates</li>
                  <li>Error and validation statistics</li>
                  <li>General performance metrics</li>
                </ul>
                <p className="analytics-consent-note">
                  This data will be used to provide insights about your form's performance and help improve user experience.
                </p>
              </>
            )}
          </div>
        </div>

        <div className="custom-modal-footer">
          <button className="custom-modal-button secondary" onClick={onClose}>
            Cancel
          </button>
          <button 
            className={`custom-modal-button ${(isAdvanced || isDisable) ? 'warning' : 'primary'}`} 
            onClick={onConsent}
          >
            {isDisable ? 'Yes, Disable' : `I Understand ${isAdvanced ? '& Consent' : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsConsentModal;

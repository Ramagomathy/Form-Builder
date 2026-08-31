import { ReactNode } from 'react';
import Card from './Card';
import './SubmissionConfirmation.css';

interface SubmissionConfirmationProps {
  title: string;
  message: string;
  submittedData?: Array<{
    label: string;
    value: string | number | ReactNode;
    isLongText?: boolean;
  }>;
  onReset?: () => void;
  resetButtonText?: string;
  additionalContent?: ReactNode;
  icon?: string;
}

const SubmissionConfirmation = ({
  title,
  message,
  submittedData,
  onReset,
  resetButtonText = 'Submit Another Response',
  additionalContent,
  icon = '✓'
}: SubmissionConfirmationProps) => {
  return (
    <div className="page-container">
      <Card>
        <div className="submission-confirmation">
          <div className="confirmation-header">
            <div className="confirmation-icon">{icon}</div>
            <h2 className="confirmation-title">{title}</h2>
            <p className="confirmation-message">{message}</p>
          </div>

          {submittedData && submittedData.length > 0 && (
            <div className="submitted-data-section">
              <h3 className="submitted-data-title">Submission Details</h3>
              
              {/* Regular fields in grid */}
              <div className="info-grid">
                {submittedData
                  .filter(field => !field.isLongText)
                  .map((field, index) => (
                    <div key={index} className="info-item">
                      <span className="info-label">{field.label}:</span>
                      <span className="info-value">{field.value}</span>
                    </div>
                  ))}
              </div>
              
              {/* Long text fields in full width */}
              {submittedData
                .filter(field => field.isLongText)
                .map((field, index) => (
                  <div key={index} className="info-item-full">
                    <strong className="info-label-full">{field.label}:</strong>
                    <div className="info-value-full">
                      {field.value}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {onReset && (
            <button onClick={onReset} className="btn btn-primary confirmation-button">
              {resetButtonText}
            </button>
          )}
        </div>
      </Card>

      {additionalContent && (
        <div className="confirmation-additional-content">
          {additionalContent}
        </div>
      )}
    </div>
  );
};

export default SubmissionConfirmation;


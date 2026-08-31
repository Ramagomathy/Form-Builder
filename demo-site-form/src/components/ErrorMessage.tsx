import './ErrorMessage.css';

interface ErrorMessageProps {
  message?: string;
  onRetry?: () => void;
}

const ErrorMessage = ({ 
  message = 'Failed to load content. Please try again later.', 
  onRetry 
}: ErrorMessageProps) => {
  return (
    <div className="error-container">
      <div className="error-icon">⚠️</div>
      <h3>Oops! Something went wrong</h3>
      <p className="error-message">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-primary retry-btn">
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;


import { useState, useEffect } from 'react';
import { useAppSelector } from '../store/hooks';
import './PublishModal.css';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (selectedEnvironments: string[]) => void;
  isPublishing?: boolean;
}

const PublishModal = ({ isOpen, onClose, onPublish, isPublishing = false }: PublishModalProps) => {
  const { isConnected, environments, projectName } = useAppSelector(
    (state) => state.project
  );

  const [selectedEnvironments, setSelectedEnvironments] = useState<string[]>([]);

  const handleEnvironmentToggle = (envUid: string) => {
    if (isPublishing) return; // Prevent changes while publishing
    
    setSelectedEnvironments((prev) => {
      if (prev.includes(envUid)) {
        return prev.filter((uid) => uid !== envUid);
      }
      return [...prev, envUid];
    });
  };

  const handleSelectAll = () => {
    if (isPublishing) return; // Prevent changes while publishing
    
    if (selectedEnvironments.length === environments.length) {
      setSelectedEnvironments([]);
    } else {
      setSelectedEnvironments(environments.map((env) => env.uid));
    }
  };

  const handlePublish = () => {
    if (isPublishing) return; // Prevent multiple submissions
    
    onPublish(selectedEnvironments);
    setSelectedEnvironments([]);
  };

  const handleClose = () => {
    setSelectedEnvironments([]);
    onClose();
  };

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setSelectedEnvironments([]);
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="publish-modal-overlay" onClick={handleClose}>
      <div className="publish-modal" onClick={(e) => e.stopPropagation()}>
        <div className="publish-modal-header-bar">
          <h2 className="publish-modal-header-title">Publish Form</h2>
          <button className="publish-modal-close" onClick={handleClose}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="publish-modal-content">
        {!isConnected ? (
          <div className="publish-modal-not-connected">
            <svg
              className="publish-modal-icon"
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
            <h3 className="publish-modal-title">No Project Connected</h3>
            <p className="publish-modal-description">
              You haven't connected a project yet. The form will be published
              without environment selection.
            </p>
            <div className="publish-modal-info">
              <svg
                className="publish-modal-info-icon"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                />
              </svg>
              <span>
                Go to Settings to connect a project and declare the
                environments you want to publish to.
              </span>
            </div>
          </div>
        ) : environments.length === 0 ? (
          <div className="publish-modal-no-environments">
            <svg
              className="publish-modal-icon"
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
            <h3 className="publish-modal-title">No Environments Found</h3>
            <p className="publish-modal-description">
              No environments are declared for the project "{projectName}". The
              form will be published without environment selection.
            </p>
          </div>
        ) : (
          <div className="publish-modal-environments">
            <div className="publish-modal-header">
              <h3 className="publish-modal-subtitle">Select Environments</h3>
              <p className="publish-modal-description">
                Choose the environments where you want to publish this form.
              </p>
            </div>

            <div className="publish-modal-select-all">
              <label className="publish-environment-checkbox-label">
                <input
                  type="checkbox"
                  className="publish-environment-checkbox"
                  checked={selectedEnvironments.length === environments.length}
                  onChange={handleSelectAll}
                />
                <span className="publish-environment-name">Select All</span>
                <span className="publish-environment-count">
                  ({environments.length} environments)
                </span>
              </label>
            </div>

            <div className="publish-modal-divider" />

            <div className="publish-modal-environment-list">
              {environments.map((env) => (
                <label
                  key={env.uid}
                  className="publish-environment-item"
                >
                  <input
                    type="checkbox"
                    className="publish-environment-checkbox"
                    checked={selectedEnvironments.includes(env.uid)}
                    onChange={() => handleEnvironmentToggle(env.uid)}
                  />
                  <div className="publish-environment-details">
                    <span className="publish-environment-name">{env.name}</span>
                    <span className="publish-environment-uid">{env.uid}</span>
                  </div>
                </label>
              ))}
            </div>

            {selectedEnvironments.length > 0 && (
              <div className="publish-modal-selected-count">
                <svg
                  className="publish-modal-selected-icon"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>
                  {selectedEnvironments.length} environment
                  {selectedEnvironments.length !== 1 ? 's' : ''} selected
                </span>
              </div>
            )}
          </div>
        )}

          <div className="publish-modal-actions">
            <button
              className="publish-modal-button publish-modal-button-secondary"
              onClick={handleClose}
              disabled={isPublishing}
            >
              Cancel
            </button>
            <button
              className="publish-modal-button publish-modal-button-primary"
              onClick={handlePublish}
              disabled={isPublishing || (isConnected && environments.length > 0 && selectedEnvironments.length === 0)}
            >
              {isPublishing ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublishModal;


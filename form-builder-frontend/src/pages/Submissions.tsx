import { useState, useEffect, useCallback } from "react";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { enableAnalytics, disableAnalytics, enableAdvancedAnalytics, disableAdvancedAnalytics } from "../store/analyticsSlice";
import { getFormData } from "../api";
import axios from "axios";
import "./Submissions.css";

// API base URL
const API_BASE_URL = `${import.meta.env.VITE_ANALYTICS_URL}/api`;

// API response interface
interface APISubmission {
  _id: string;
  formId: string;
  userId: string;
  submittedData: Record<string, unknown>;
  metadata?: {
    completionTime?: number;
    userAgent?: string;
    ipAddress?: string;
  };
  timestamp: string;
}

// UI submission data structure
interface SubmissionData {
  id: string;
  formId: string;
  userId: string;
  submittedAt: string;
  status: "completed" | "partial" | "error";
  data: Record<string, unknown>;
  metadata?: {
    completionTime?: number;
  };
}

// Form stats interface
interface FormStats {
  totalSubmissions: number;
  averageCompletionTime: number;
}

const Submissions = () => {
  const dispatch = useAppDispatch();
  const showAnalytics = useAppSelector(
    (state) => state.analytics.showAnalytics
  );
  const currentForm = useAppSelector((state) => state.form.currentForm);
  
  const [submissions, setSubmissions] = useState<SubmissionData[]>([]);
  const [stats, setStats] = useState<FormStats | null>(null);
  const [selectedSubmission, setSelectedSubmission] =
    useState<SubmissionData | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [submissionToDelete, setSubmissionToDelete] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sync analytics state from API on mount (for page refresh)
  useEffect(() => {
    const syncAnalyticsState = async () => {
      if (currentForm.uid) {
        try {
          const formData = await getFormData(currentForm.uid);
          if (formData && formData.form) {
            // Sync analytics state
            if (formData.form.analytics !== undefined) {
              if (formData.form.analytics) {
                dispatch(enableAnalytics());
              } else {
                dispatch(disableAnalytics());
              }
            }
            
            // Sync advanced analytics state
            if (formData.form.advanced_analytics !== undefined) {
              if (formData.form.advanced_analytics) {
                dispatch(enableAdvancedAnalytics());
              } else {
                dispatch(disableAdvancedAnalytics());
              }
            }
          }
        } catch (error) {
          console.error('Failed to sync analytics state:', error);
        }
      }
    };

    syncAnalyticsState();
  }, [currentForm.uid, dispatch]);

  // Determine submission status based on data completeness
  const determineStatus = useCallback((
    data: Record<string, unknown>
  ): "completed" | "partial" | "error" => {
    const values = Object.values(data);
    
    // Check for error patterns (empty values, invalid emails, etc.)
    const hasErrors = values.some(
      (val) =>
        val === null ||
        val === undefined ||
        (typeof val === "string" && val.includes("invalid"))
    );
    
    if (hasErrors) return "error";
    
    // Check if all fields have values
    const hasAllValues = values.every(
      (val) => val !== "" && val !== null && val !== undefined
    );
    
    return hasAllValues ? "completed" : "partial";
  }, []);

  // Fetch submissions from API
  const fetchSubmissions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log("CHECKER", currentForm.uid);
      const response = await axios.get(
        `${API_BASE_URL}/submissions/form/${currentForm.uid}`
      );

      console.log("output", response);
      
      if (response.data.success) {
        // Map API response to UI format
        const mappedSubmissions: SubmissionData[] = response.data.data.map(
          (apiSub: APISubmission) => ({
            id: apiSub._id,
            formId: apiSub.formId,
            userId: apiSub.userId,
            submittedAt: apiSub.timestamp,
            status: determineStatus(apiSub.submittedData),
            data: apiSub.submittedData,
            metadata: apiSub.metadata,
          })
        );
        setSubmissions(mappedSubmissions);
      }
    } catch (err) {
      console.error("Error fetching submissions:", err);
      setError("Failed to load submissions. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [currentForm.uid, determineStatus]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/submissions/form/${currentForm.uid}/stats`
      );
      
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  }, [currentForm.uid]);

  useEffect(() => {
    if (showAnalytics && currentForm.uid) {
      fetchSubmissions();
      fetchStats();
    }
  }, [showAnalytics, currentForm.uid, fetchSubmissions, fetchStats]);

  const handleView = (submission: SubmissionData) => {
    setSelectedSubmission(submission);
    setShowViewModal(true);
  };

  const handleDeleteClick = (submissionId: string) => {
    setSubmissionToDelete(submissionId);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (submissionToDelete) {
      // Remove from local state (API doesn't have delete endpoint)
      setSubmissions(submissions.filter((sub) => sub.id !== submissionToDelete));
      setShowDeleteModal(false);
      setSubmissionToDelete(null);
      
      // Also close view modal if it's open and showing the deleted submission
      if (selectedSubmission?.id === submissionToDelete) {
        setShowViewModal(false);
        setSelectedSubmission(null);
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setSubmissionToDelete(null);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      completed: { label: "Completed", class: "success" },
      partial: { label: "Partial", class: "warning" },
      error: { label: "Error", class: "error" },
    };
    const config =
      statusConfig[status as keyof typeof statusConfig] ||
      statusConfig.completed;
    return (
      <span className={`submission-status-badge ${config.class}`}>
        {config.label}
      </span>
    );
  };

  if (!showAnalytics) {
    return (
      <div className="page-container">
        <div className="page-content">
          <div className="submissions-disabled">
            <svg
              className="submissions-disabled-icon"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
              />
            </svg>
            <h2 className="submissions-disabled-title">Analytics Required</h2>
            <p className="submissions-disabled-text">
              Enable analytics in Settings to view form submissions and track
              user data.
            </p>
            <button
              className="submissions-disabled-button"
              onClick={() => (window.location.href = "/settings")}
            >
              Go to Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="page-container">
        <div className="page-content">
          <div className="submissions-loading">
            <div className="submissions-spinner"></div>
            <p>Loading submissions...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="page-container">
        <div className="page-content">
          <div className="submissions-error">
            <svg 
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
            <h2>{error}</h2>
            <button 
              className="submissions-disabled-button"
              onClick={fetchSubmissions}
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container-submissions">
      <div className="page-container">
        <div className="page-content">
          <div className="submissions-header">
            <div>
              <h1 className="submissions-title">Form Submissions</h1>
              <p className="submissions-subtitle">
                View and manage all form submissions for {currentForm.title}
              </p>
            </div>
            <div className="submissions-stats">
              <div className="submission-stat">
                <span className="submission-stat-value">
                  {stats?.totalSubmissions || submissions.length}
                </span>
                <span className="submission-stat-label">Total</span>
              </div>
              <div className="submission-stat">
                <span className="submission-stat-value">
                  {submissions.filter((s) => s.status === "completed").length}
                </span>
                <span className="submission-stat-label">Completed</span>
              </div>
              {stats?.averageCompletionTime && (
                <div className="submission-stat">
                  <span className="submission-stat-value">
                    {stats.averageCompletionTime.toFixed(1)}s
                  </span>
                  <span className="submission-stat-label">Avg. Time</span>
                </div>
              )}
            </div>
          </div>

          <div className="submissions-table-container">
            <table className="submissions-table">
              <thead>
                <tr>
                  <th>Submission ID</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Fields Completed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {submissions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="submissions-empty">
                      <div className="submissions-empty-content">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                          />
                        </svg>
                        <p>No submissions yet</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  submissions.map((submission) => (
                    <tr key={submission.id}>
                      <td>
                        <span className="submission-id">{submission.id}</span>
                      </td>
                      <td>{formatDate(submission.submittedAt)}</td>
                      <td>{getStatusBadge(submission.status)}</td>
                      <td>
                        <span className="submission-fields">
                          {Object.keys(submission.data).length} fields
                        </span>
                      </td>
                      <td>
                        <div className="submission-actions">
                          <button
                            className="submission-action-btn view"
                            onClick={() => handleView(submission)}
                            title="View details"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            View
                          </button>
                          <button
                            className="submission-action-btn delete"
                            onClick={() => handleDeleteClick(submission.id)}
                            title="Delete submission"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                              />
                            </svg>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* View Submission Modal */}
        {showViewModal && selectedSubmission && (
          <div
            className="submission-modal-overlay"
            onClick={() => setShowViewModal(false)}
          >
            <div
              className="submission-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="submission-modal-header">
                <div>
                  <h2 className="submission-modal-title">Submission Details</h2>
                  <p className="submission-modal-subtitle">
                    {selectedSubmission.id}
                  </p>
                </div>
                <button
                  className="submission-modal-close"
                  onClick={() => setShowViewModal(false)}
                  aria-label="Close modal"
                >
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

              <div className="submission-modal-body">
                <div className="submission-detail-section">
                  <h3 className="submission-detail-title">
                    Submission Information
                  </h3>
                  <div className="submission-detail-grid">
                    <div className="submission-detail-item">
                      <span className="submission-detail-label">
                        Submission ID
                      </span>
                      <span className="submission-detail-value">
                        {selectedSubmission.id}
                      </span>
                    </div>
                     <div className="submission-detail-item">
                       <span className="submission-detail-label">Form ID</span>
                       <span className="submission-detail-value">
                         {selectedSubmission.formId}
                       </span>
                     </div>
                     <div className="submission-detail-item">
                       <span className="submission-detail-label">User ID</span>
                       <span className="submission-detail-value">
                         {selectedSubmission.userId}
                       </span>
                     </div>
                     <div className="submission-detail-item">
                       <span className="submission-detail-label">
                         Submitted At
                       </span>
                       <span className="submission-detail-value">
                         {formatDate(selectedSubmission.submittedAt)}
                       </span>
                     </div>
                     <div className="submission-detail-item">
                       <span className="submission-detail-label">Status</span>
                       {getStatusBadge(selectedSubmission.status)}
                     </div>
                     {selectedSubmission.metadata?.completionTime && (
                       <div className="submission-detail-item">
                         <span className="submission-detail-label">
                           Completion Time
                         </span>
                         <span className="submission-detail-value">
                           {selectedSubmission.metadata.completionTime.toFixed(1)}s
                         </span>
                       </div>
                     )}
                   </div>
                 </div>

                <div className="submission-detail-section">
                  <h3 className="submission-detail-title">Form Data</h3>
                  <div className="submission-data-list">
                    {Object.entries(selectedSubmission?.data || {}).map(
                      ([key, value]) => (
                        <div key={key} className="submission-data-item">
                          <span className="submission-data-key">{key}</span>
                          <span className="submission-data-value">
                            {String(value)}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>

              <div className="submission-modal-footer">
                <button
                  className="submission-modal-button secondary"
                  onClick={() => setShowViewModal(false)}
                >
                  Close
                </button>
                <button
                  className="submission-modal-button danger"
                  onClick={() => handleDeleteClick(selectedSubmission.id)}
                >
                  Delete Submission
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="submission-modal-overlay" onClick={cancelDelete}>
            <div 
              className="submission-delete-modal" 
              onClick={(e) => e.stopPropagation()}
            >
              <div className="submission-delete-modal-content">
                <div className="submission-delete-icon">
                  <svg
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
                </div>
                <h3 className="submission-delete-title">Delete Submission</h3>
                <p className="submission-delete-text">
                  Are you sure you want to delete this submission? This action cannot be undone and all data will be permanently removed.
                </p>
                <div className="submission-delete-actions">
                  <button
                    className="submission-delete-button cancel"
                    onClick={cancelDelete}
                  >
                    Cancel
                  </button>
                  <button
                    className="submission-delete-button confirm"
                    onClick={confirmDelete}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                      />
                    </svg>
                    Delete Submission
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Submissions;

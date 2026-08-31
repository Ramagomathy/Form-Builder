import { useState, useEffect, useCallback, useRef } from "react";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { enableAnalytics, disableAnalytics, enableAdvancedAnalytics, disableAdvancedAnalytics } from "../store/analyticsSlice";
import { getFormData } from "../api";
import axios from "axios";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import "./Analytics.css";
import "./Page.css";

// API base URL
const API_BASE_URL = `${import.meta.env.VITE_ANALYTICS_URL}/api`;

// API response interfaces
interface SubmissionAnalytics {
  formId: string;
  overview: {
    totalSubmissions: number;
    uniqueUsers: number;
    firstSubmission: string;
    lastSubmission: string;
  };
  completionTime: {
    average: number;
    minimum: number;
    maximum: number;
    unit: string;
  };
  submissionsByDate: Record<string, number>;
  fieldAnalytics: Record<
    string,
    {
      totalResponses: number;
      emptyResponses: number;
      completionRate: number;
      uniqueValues: number;
      topValues: Array<{ value: string; count: number; percentage: number }>;
    }
  >;
  recentSubmissions: Array<{
    id: string;
    userId: string;
    timestamp: string;
    completionTime: number;
  }>;
}

// Advanced Analytics Interfaces
interface UserEvent {
  eventType: string;
  fieldId: string;
  fieldLabel: string;
  value: string | null;
  timestamp: string;
}

interface UserAnalytics {
  userId: string;
  totalEvents: number;
  firstEvent: string;
  lastEvent: string;
  sessionDuration: number;
  eventsByType: Record<string, number>;
  fieldInteractions: Record<
    string,
    {
      fieldLabel: string;
      count: number;
    }
  >;
  events: UserEvent[];
}

interface AdvancedAnalyticsData {
  formId: string;
  totalUsers: number;
  totalEvents: number;
  lastUpdated: string;
  users: UserAnalytics[];
}

interface AdvancedAnalyticsSummary {
  formId: string;
  summary: {
    totalUsers: number;
    activeUsers: number;
    totalEvents: number;
    averageEventsPerUser: number;
    averageSessionDuration: number;
    lastUpdated: string;
  };
  eventTypeDistribution: Record<string, number>;
  topUsers: Array<{
    userId: string;
    totalEvents: number;
    lastActive: string;
  }>;
}

const Analytics = () => {
  const dispatch = useAppDispatch();
  const showAnalytics = useAppSelector(
    (state) => state.analytics.showAnalytics
  );
  const advancedAnalytics = useAppSelector(
    (state) => state.analytics.advancedAnalytics
  );
  const currentForm = useAppSelector((state) => state.form.currentForm);

  const [submissionData, setSubmissionData] =
    useState<SubmissionAnalytics | null>(null);
  const [advancedData, setAdvancedData] =
    useState<AdvancedAnalyticsData | null>(null);
  const [advancedSummary, setAdvancedSummary] =
    useState<AdvancedAnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [viewMode, setViewMode] = useState<"basic" | "advanced">("basic");
  const containerRef = useRef<HTMLDivElement>(null);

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

  // Scroll to top when view mode changes
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [viewMode]);

  // Fetch basic analytics (submissions only)
  const fetchBasicAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.get(
        `${API_BASE_URL}/analytics/submissions/${currentForm.uid}`
      );

      if (response.data.success) {
        setSubmissionData(response.data.data);
      }
    } catch (err) {
      console.error("Error fetching basic analytics:", err);
      setError("Failed to load analytics data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [currentForm.uid]);

  // Fetch advanced analytics (submissions + events + user-level data)
  const fetchAdvancedAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch all data in parallel
      const [submissionsRes, advancedDataRes, advancedSummaryRes] =
        await Promise.all([
          axios.get<{ success: boolean; data: SubmissionAnalytics }>(
            `${API_BASE_URL}/analytics/submissions/${currentForm.uid}`
          ),
          axios.get<{ success: boolean; data: AdvancedAnalyticsData }>(
            `${API_BASE_URL}/advancedAnalytics/${currentForm.uid}`
          ),
          axios.get<{ success: boolean; data: AdvancedAnalyticsSummary }>(
            `${API_BASE_URL}/advancedAnalytics/${currentForm.uid}/summary`
          ),
        ]);

      if (
        submissionsRes.data.success &&
        advancedDataRes.data.success &&
        advancedSummaryRes.data.success
      ) {
        setSubmissionData(submissionsRes.data.data);
        setAdvancedData(advancedDataRes.data.data);
        setAdvancedSummary(advancedSummaryRes.data.data);
      }
    } catch (err) {
      console.error("Error fetching advanced analytics:", err);
      setError("Failed to load analytics data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [currentForm.uid]);

  useEffect(() => {
    if (showAnalytics && currentForm.uid) {
      if (advancedAnalytics) {
        fetchAdvancedAnalytics();
      } else {
        fetchBasicAnalytics();
      }
    }
  }, [
    showAnalytics,
    advancedAnalytics,
    currentForm.uid,
    fetchBasicAnalytics,
    fetchAdvancedAnalytics,
  ]);

  // Format date helper
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  // Format time helper
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  // Format duration helper
  const formatDuration = (seconds: number = 0) => {
    if (!seconds || seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  // Helper to get field event distribution from advanced data
  const getFieldEventDistribution = useCallback(() => {
    if (!advancedData?.users) return {};

    interface FieldEventData {
      fieldLabel: string;
      focus: number;
      blur: number;
      change: number;
      submit: number;
      total: number;
      [key: string]: string | number;
    }

    const fieldEvents: Record<string, FieldEventData> = {};

    advancedData.users.forEach((user) => {
      user.events.forEach((event) => {
        if (!fieldEvents[event.fieldId]) {
          fieldEvents[event.fieldId] = {
            fieldLabel: event.fieldLabel,
            focus: 0,
            blur: 0,
            change: 0,
            submit: 0,
            total: 0,
          };
        }

        const eventType = event.eventType.toLowerCase();
        const currentValue = fieldEvents[event.fieldId][eventType];
        fieldEvents[event.fieldId][eventType] =
          ((typeof currentValue === "number" ? currentValue : 0) || 0) + 1;
        fieldEvents[event.fieldId].total += 1;
      });
    });

    return fieldEvents;
  }, [advancedData]);

  // Helper to get selected user data
  const getSelectedUserData = useCallback(() => {
    if (!selectedUserId || !advancedData?.users) return null;
    return advancedData.users.find((user) => user.userId === selectedUserId);
  }, [selectedUserId, advancedData]);

  // Helper to get selected field data
  const getSelectedFieldData = useCallback(() => {
    if (!selectedFieldId) return null;
    const fieldDist = getFieldEventDistribution();
    return fieldDist[selectedFieldId];
  }, [selectedFieldId, getFieldEventDistribution]);

  // Analytics not enabled
  if (!showAnalytics) {
    return (
      <div className="page-container">
        <div className="page-content">
          <div className="analytics-disabled">
            <svg
              className="analytics-disabled-icon"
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
            <h2 className="analytics-disabled-title">Analytics Required</h2>
            <p className="analytics-disabled-text">
              Enable analytics in Settings to view form performance metrics and
              insights.
            </p>
            <button
              className="analytics-disabled-button"
              onClick={() => (window.location.href = "/settings")}
            >
              Go to Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="page-container">
        <div className="page-content">
          <div className="analytics-loading">
            <div className="analytics-spinner"></div>
            <p>Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="page-container">
        <div className="page-content">
          <div className="analytics-error">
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
              className="analytics-disabled-button"
              onClick={
                advancedAnalytics ? fetchAdvancedAnalytics : fetchBasicAnalytics
              }
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // No data
  if (!submissionData) {
    return (
      <div className="page-container">
        <div className="page-content">
          <div className="analytics-empty">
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
                d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
              />
            </svg>
            <h2>No Analytics Data Yet</h2>
            <p>
              Start collecting data by enabling analytics and receiving form
              submissions.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-container" ref={containerRef}>
      <div className="analytics-header">
        <div>
          <h1 className="analytics-title">
            {viewMode === "advanced"
              ? "Advanced Analytics"
              : "Analytics Dashboard"}
          </h1>
          <p className="analytics-subtitle">
            Performance insights for {currentForm.title}
          </p>
        </div>
        <div className="analytics-header-actions">
          {viewMode === "advanced" && (
            <button
              className="analytics-back-button"
              onClick={() => setViewMode("basic")}
              title="Back to Basic Analytics"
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
                  d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                />
              </svg>
              Back to Basic
            </button>
          )}
          <div className="analytics-mode-badge">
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
                d={
                  viewMode === "advanced"
                    ? "M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                    : "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
                }
              />
            </svg>
            {viewMode === "advanced" ? "Advanced Mode" : "Basic Mode"}
          </div>
        </div>
      </div>

      {/* Basic Analytics View */}
      {viewMode === "basic" && (
        <div className="analytics-basic-view">
          {/* Overview Cards */}
          <div className="analytics-stats-grid">
            <div className="analytics-stat-card">
              <div className="analytics-stat-icon blue">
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
                    d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
                  />
                </svg>
              </div>
              <div className="analytics-stat-content">
                <h3 className="analytics-stat-label">Total Submissions</h3>
                <p className="analytics-stat-value">
                  {submissionData?.overview?.totalSubmissions || 0}
                </p>
              </div>
            </div>

            <div className="analytics-stat-card">
              <div className="analytics-stat-icon green">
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
                    d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
                  />
                </svg>
              </div>
              <div className="analytics-stat-content">
                <h3 className="analytics-stat-label">Unique Users</h3>
                <p className="analytics-stat-value">
                  {submissionData?.overview?.uniqueUsers || 0}
                </p>
              </div>
            </div>

            <div className="analytics-stat-card">
              <div className="analytics-stat-icon purple">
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
                    d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="analytics-stat-content">
                <h3 className="analytics-stat-label">Avg. Completion Time</h3>
                <p className="analytics-stat-value">
                  {(submissionData?.completionTime?.average || 0).toFixed(1)}s
                </p>
              </div>
            </div>

            {advancedAnalytics && advancedSummary && (
              <div className="analytics-stat-card">
                <div className="analytics-stat-icon orange">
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
                      d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zM12 2.25V4.5m5.834.166l-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243l-1.59-1.59"
                    />
                  </svg>
                </div>
                <div className="analytics-stat-content">
                  <h3 className="analytics-stat-label">Total Interactions</h3>
                  <p className="analytics-stat-value">
                    {advancedSummary.summary?.totalEvents}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="analytics-section-group">
            {/* Completion Time Details */}
            <div className="analytics-section">
              <h2 className="analytics-section-title">
                Completion Time Analysis
              </h2>
              <div className="analytics-time-cards">
                <div className="analytics-time-card">
                  <span className="analytics-time-label">Fastest</span>
                  <span className="analytics-time-value">
                    {(submissionData?.completionTime?.minimum || 0).toFixed(1)}s
                  </span>
                </div>
                <div className="analytics-time-card">
                  <span className="analytics-time-label">Average</span>
                  <span className="analytics-time-value highlight">
                    {(submissionData?.completionTime?.average || 0).toFixed(1)}s
                  </span>
                </div>
                <div className="analytics-time-card">
                  <span className="analytics-time-label">Slowest</span>
                  <span className="analytics-time-value">
                    {(submissionData?.completionTime?.maximum || 0).toFixed(1)}s
                  </span>
                </div>
              </div>
            </div>

            {/* Submissions Over Time & Recent Submissions - Side by Side */}
            <div className="analytics-two-column-layout">
              {/* Left: Submissions by Date */}
              <div className="analytics-section">
                <h2 className="analytics-section-title">
                  Submissions Over Time
                </h2>
                <div className="analytics-line-chart">
                  {(() => {
                    const entries = Object.entries(
                      submissionData?.submissionsByDate || {}
                    );
                    const maxCount = Math.max(
                      ...entries.map(([, count]) => count),
                      1
                    );

                    return (
                      <>
                        {/* Y-axis labels */}
                        <div className="analytics-line-chart-y-axis">
                          <span className="y-axis-label">{maxCount}</span>
                          <span className="y-axis-label">
                            {Math.round(maxCount * 0.75)}
                          </span>
                          <span className="y-axis-label">
                            {Math.round(maxCount * 0.5)}
                          </span>
                          <span className="y-axis-label">
                            {Math.round(maxCount * 0.25)}
                          </span>
                          <span className="y-axis-label">0</span>
                        </div>

                        {/* Chart area */}
                        <div className="analytics-line-chart-area">
                          {/* Grid lines */}
                          <div className="analytics-line-chart-grid">
                            <div className="grid-line"></div>
                            <div className="grid-line"></div>
                            <div className="grid-line"></div>
                            <div className="grid-line"></div>
                            <div className="grid-line"></div>
                          </div>

                          {/* Line and points */}
                          <svg
                            className="analytics-line-chart-svg"
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                          >
                            {/* Gradient for area fill */}
                            <defs>
                              <linearGradient
                                id="lineGradient"
                                x1="0%"
                                y1="0%"
                                x2="0%"
                                y2="100%"
                              >
                                <stop
                                  offset="0%"
                                  stopColor="rgba(108, 92, 231, 0.3)"
                                />
                                <stop
                                  offset="100%"
                                  stopColor="rgba(108, 92, 231, 0.05)"
                                />
                              </linearGradient>
                            </defs>

                            {/* Area under the line */}
                            <path
                              d={`M 0 100 ${entries
                                .map(([, count], index) => {
                                  const x =
                                    (index / (entries.length - 1 || 1)) * 100;
                                  const y = 100 - (count / maxCount) * 100;
                                  return `L ${x} ${y}`;
                                })
                                .join(" ")} L 100 100 Z`}
                              fill="url(#lineGradient)"
                            />

                            {/* Line */}
                            <polyline
                              points={entries
                                .map(([, count], index) => {
                                  const x =
                                    (index / (entries.length - 1 || 1)) * 100;
                                  const y = 100 - (count / maxCount) * 100;
                                  return `${x},${y}`;
                                })
                                .join(" ")}
                              fill="none"
                              stroke="#6c5ce7"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>

                          {/* Data points */}
                          <div className="analytics-line-chart-points">
                            {entries.map(([date, count], index) => {
                              const x =
                                (index / (entries.length - 1 || 1)) * 100;
                              const y = 100 - (count / maxCount) * 100;
                              return (
                                <div
                                  key={date}
                                  className="chart-point"
                                  style={{
                                    left: `${x}%`,
                                    bottom: `${100 - y}%`,
                                  }}
                                  title={`${formatDate(date)}: ${count}`}
                                >
                                  <div className="point-dot"></div>
                                  <div className="point-tooltip">
                                    <div className="point-tooltip-date">
                                      {formatDate(date)}
                                    </div>
                                    <div className="point-tooltip-value">
                                      {count} submissions
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* X-axis labels */}
                        <div className="analytics-line-chart-x-axis">
                          {entries.map(([date]) => (
                            <span key={date} className="x-axis-label">
                              {formatDate(date).split(" ")[0]}
                            </span>
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Right: Recent Submissions */}
              <div className="analytics-section">
                <h2 className="analytics-section-title">Recent Submissions</h2>
                <div className="analytics-recent-list">
                  {(submissionData?.recentSubmissions || []).map(
                    (submission) => (
                      <div
                        key={submission.id}
                        className="analytics-recent-item"
                      >
                        <div className="analytics-recent-info">
                          <span className="analytics-recent-user">
                            {submission.userId}
                          </span>
                          <span className="analytics-recent-time">
                            {formatDate(submission.timestamp)}
                          </span>
                        </div>
                        <span className="analytics-recent-completion">
                          {submission?.completionTime?.toFixed(1) || 0}s
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Field Analytics */}
            <div className="analytics-section">
              <h2 className="analytics-section-title">Field Performance</h2>
              <div className="analytics-fields-grid">
                {Object.entries(submissionData?.fieldAnalytics || {}).map(
                  ([fieldName, fieldData]) => (
                    <div key={fieldName} className="analytics-field-card">
                      <h3 className="analytics-field-name">{fieldName}</h3>
                      <div className="analytics-field-stats">
                        <div className="analytics-field-stat">
                          <span className="analytics-field-stat-label">
                            Completion Rate
                          </span>
                          <div className="analytics-progress-bar">
                            <div
                              className="analytics-progress-fill"
                              style={{
                                width: `${fieldData?.completionRate || 0}%`,
                              }}
                            ></div>
                          </div>
                          <span className="analytics-field-stat-value">
                            {fieldData?.completionRate || 0}%
                          </span>
                        </div>
                        <div className="analytics-field-stat">
                          <span className="analytics-field-stat-label">
                            Total Responses
                          </span>
                          <span className="analytics-field-stat-value">
                            {fieldData?.totalResponses || 0}
                          </span>
                        </div>
                        <div className="analytics-field-stat">
                          <span className="analytics-field-stat-label">
                            Unique Values
                          </span>
                          <span className="analytics-field-stat-value">
                            {fieldData?.uniqueValues || 0}
                          </span>
                        </div>
                      </div>
                      {fieldData?.topValues &&
                        fieldData.topValues.length > 0 && (
                          <div className="analytics-field-top-values">
                            <h4>Top Values</h4>
                            {fieldData.topValues.map((item, idx) => (
                              <div
                                key={idx}
                                className="analytics-top-value-item"
                              >
                                <span className="analytics-top-value-text">
                                  {item.value}
                                </span>
                                <span className="analytics-top-value-count">
                                  {item.count} ({item.percentage}%)
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Advanced Analytics Access Card */}
            {advancedAnalytics && (
              <div className="analytics-section">
                <div
                  className="analytics-advanced-access-card"
                  onClick={() => setViewMode("advanced")}
                >
                  <div className="advanced-access-icon">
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
                        d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                      />
                    </svg>
                  </div>
                  <div className="advanced-access-content">
                    <h3>Advanced Analytics</h3>
                    <p>
                      Unlock deeper insights with user behavior tracking, event
                      distribution, and detailed session analysis
                    </p>
                    <div className="advanced-access-features">
                      <span className="feature-badge">
                        Event Type Distribution
                      </span>
                      <span className="feature-badge">Most Active Users</span>
                      <span className="feature-badge">
                        User Session Details
                      </span>
                      <span className="feature-badge">
                        Field Event Analysis
                      </span>
                    </div>
                  </div>
                  <div className="advanced-access-arrow">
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
                        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {viewMode === "advanced" &&
      advancedAnalytics &&
      advancedSummary &&
      advancedData ? (
        <div id="advanced-analytics-section">
          {/* Advanced Summary Stats */}
          <div className="analytics-section advanced-dark">
            <div className="analytics-advanced-stats-grid">
              <div className="analytics-advanced-stat-card">
                <div className="analytics-advanced-stat-icon">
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
                      d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
                    />
                  </svg>
                </div>
                <div className="analytics-advanced-stat-content">
                  <h3>Active Users</h3>
                  <p className="value">
                    {advancedSummary?.summary?.activeUsers || 0}
                  </p>
                  <p className="label">
                    of {advancedSummary?.summary?.totalUsers || 0} total
                  </p>
                </div>
              </div>

              <div className="analytics-advanced-stat-card">
                <div className="analytics-advanced-stat-icon">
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
                      d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zM12 2.25V4.5m5.834.166l-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243l-1.59-1.59"
                    />
                  </svg>
                </div>
                <div className="analytics-advanced-stat-content">
                  <h3>Avg Events/User</h3>
                  <p className="value">
                    {(
                      advancedSummary?.summary?.averageEventsPerUser || 0
                    ).toFixed(1)}
                  </p>
                  <p className="label">interactions per session</p>
                </div>
              </div>

              <div className="analytics-advanced-stat-card">
                <div className="analytics-advanced-stat-icon">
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
                      d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div className="analytics-advanced-stat-content">
                  <h3>Avg Session Duration</h3>
                  <p className="value">
                    {formatDuration(
                      Math.round(
                        advancedSummary?.summary?.averageSessionDuration || 0
                      )
                    )}
                  </p>
                  <p className="label">time spent on form</p>
                </div>
              </div>
            </div>
          </div>

          {/* Event Type Distribution & Most Active Users - Side by Side */}
          <div className="analytics-section advanced-dark">
            <div className="analytics-charts-grid">
              {/* Left: Event Type Distribution */}
              <div className="analytics-chart-panel">
                <div className="analytics-chart-header">
                  <h3>Event Type Distribution</h3>
                  <span className="analytics-chart-badge">Pie Chart</span>
                </div>
                <div className="analytics-pie-chart-container">
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie
                        data={(() => {
                          const colors = [
                            "#3b82f6",
                            "#8b5cf6",
                            "#10b981",
                            "#f59e0b",
                            "#ef4444",
                          ];
                          return Object.entries(
                            advancedSummary?.eventTypeDistribution || {}
                          ).map(([eventType, count], index) => ({
                            name:
                              eventType.charAt(0).toUpperCase() +
                              eventType.slice(1),
                            value: count,
                            color: colors[index % colors.length],
                          }));
                        })()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) =>
                          `${name}: ${((percent || 0) * 100).toFixed(1)}%`
                        }
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {Object.entries(
                          advancedSummary?.eventTypeDistribution || {}
                        ).map((_, index) => {
                          const colors = [
                            "#3b82f6",
                            "#8b5cf6",
                            "#10b981",
                            "#f59e0b",
                            "#ef4444",
                          ];
                          return (
                            <Cell
                              key={`cell-${index}`}
                              fill={colors[index % colors.length]}
                            />
                          );
                        })}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontFamily: "var(--font-family)",
                        }}
                      />
                      <Legend
                        verticalAlign="bottom"
                        height={36}
                        wrapperStyle={{
                          fontFamily: "var(--font-family)",
                          fontSize: "14px",
                          fontWeight: 600,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Right: Most Active Users */}
              <div className="analytics-chart-panel">
                <div className="analytics-chart-header">
                  <h3>Most Active Users</h3>
                  <span className="analytics-chart-badge">Top 10</span>
                </div>
                <div className="analytics-vertical-bar-chart">
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart
                      data={(advancedSummary?.topUsers || [])
                        .slice(0, 10)
                        .map((user, index) => ({
                          userId:
                            user.userId.length > 10
                              ? user.userId.substring(0, 10) + "..."
                              : user.userId,
                          events: user.totalEvents,
                          rank: index + 1,
                          fill: [
                            "#6c5ce7",
                            "#3b82f6",
                            "#10b981",
                            "#f59e0b",
                            "#ef4444",
                          ][index % 5],
                        }))}
                      margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(108, 92, 231, 0.1)"
                      />
                      <XAxis
                        dataKey="userId"
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        tick={{
                          fill: "var(--foreground)",
                          fontSize: 12,
                          fontFamily: "var(--font-family)",
                        }}
                      />
                      <YAxis
                        tick={{
                          fill: "var(--foreground)",
                          fontSize: 12,
                          fontFamily: "var(--font-family)",
                        }}
                        label={{
                          value: "Total Events",
                          angle: -90,
                          position: "insideLeft",
                          style: {
                            fill: "var(--foreground)",
                            fontFamily: "var(--font-family)",
                            fontSize: 14,
                            fontWeight: 600,
                          },
                        }}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontFamily: "var(--font-family)",
                        }}
                        labelStyle={{
                          color: "var(--foreground)",
                          fontWeight: 600,
                        }}
                        cursor={{ fill: "rgba(108, 92, 231, 0.1)" }}
                      />
                      <Bar
                        dataKey="events"
                        fill="#6c5ce7"
                        radius={[8, 8, 0, 0]}
                        label={{
                          position: "top",
                          fill: "var(--primary)",
                          fontSize: 12,
                          fontWeight: 700,
                          fontFamily: "var(--font-family)",
                        }}
                      >
                        {(advancedSummary?.topUsers || [])
                          .slice(0, 10)
                          .map((_, index) => {
                            const colors = [
                              "#6c5ce7",
                              "#3b82f6",
                              "#10b981",
                              "#f59e0b",
                              "#ef4444",
                            ];
                            return (
                              <Cell
                                key={`cell-${index}`}
                                fill={colors[index % 5]}
                              />
                            );
                          })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* User & Field Analysis - Side by Side */}
          <div className="analytics-section advanced-dark">
            <h2 className="analytics-section-title">
              Detailed User & Field Analysis
            </h2>

            <div className="analytics-side-by-side-container">
              {/* Left Side - Users Table */}
              <div className="analytics-side-panel">
                <div className="analytics-panel-header">
                  <h3>User Sessions</h3>
                  <span className="panel-count">
                    {advancedData?.users?.length || 0} users
                  </span>
                </div>
                <div className="analytics-data-table">
                  <table>
                    <thead>
                      <tr>
                        <th>User ID</th>
                        <th>Events</th>
                        <th>Duration</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(advancedData?.users || []).map((user) => (
                        <tr key={user.userId}>
                          <td className="user-id-cell">{user.userId}</td>
                          <td className="events-cell">{user.totalEvents}</td>
                          <td className="duration-cell">
                            {formatDuration(user.sessionDuration)}
                          </td>
                          <td className="action-cell">
                            <button
                              className="view-button"
                              onClick={() => {
                                setSelectedUserId(user.userId);
                                setShowUserModal(true);
                              }}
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
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Side - Fields Table */}
              <div className="analytics-side-panel">
                <div className="analytics-panel-header">
                  <h3>Form Fields</h3>
                  <span className="panel-count">
                    {Object.keys(getFieldEventDistribution()).length} fields
                  </span>
                </div>
                <div className="analytics-data-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Field Name</th>
                        <th>Total Events</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(getFieldEventDistribution()).map(
                        ([fieldId, data]) => (
                          <tr key={fieldId}>
                            <td className="field-name-cell">
                              {data.fieldLabel}
                            </td>
                            <td className="events-cell">{data.total}</td>
                            <td className="action-cell">
                              <button
                                className="view-button"
                                onClick={() => {
                                  setSelectedFieldId(fieldId);
                                  setShowFieldModal(true);
                                }}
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
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* User Details Modal */}
          {showUserModal && selectedUserId && getSelectedUserData() && (
            <div
              className="analytics-modal-overlay"
              onClick={() => setShowUserModal(false)}
            >
              <div
                className="analytics-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="analytics-modal-header">
                  <div>
                    <h3>User: {getSelectedUserData()?.userId}</h3>
                    <p>
                      Session Duration:{" "}
                      {formatDuration(
                        getSelectedUserData()?.sessionDuration || 0
                      )}
                    </p>
                  </div>
                  <button
                    className="analytics-modal-close"
                    onClick={() => setShowUserModal(false)}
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
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <div className="analytics-modal-body">
                  <div className="analytics-modal-grid">
                    {/* Event Type Breakdown */}
                    <div className="analytics-modal-card">
                      <h4>Event Type Breakdown</h4>
                      <div className="analytics-event-breakdown">
                        {Object.entries(
                          getSelectedUserData()?.eventsByType || {}
                        ).map(([type, count]) => (
                          <div key={type} className="analytics-breakdown-item">
                            <span className="type-label">{type}</span>
                            <div className="type-bar-container">
                              <div
                                className="type-bar"
                                style={{
                                  width: `${
                                    (count /
                                      (getSelectedUserData()?.totalEvents ||
                                        1)) *
                                    100
                                  }%`,
                                }}
                              />
                            </div>
                            <span className="type-count">{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Field Interactions */}
                    <div className="analytics-modal-card">
                      <h4>Field Interactions</h4>
                      <div className="analytics-field-breakdown">
                        {Object.entries(
                          getSelectedUserData()?.fieldInteractions || {}
                        ).map(([fieldId, data]) => (
                          <div
                            key={fieldId}
                            className="analytics-field-breakdown-item"
                          >
                            <span className="field-name">
                              {data.fieldLabel}
                            </span>
                            <span className="field-interactions">
                              {data.count} interactions
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Event Timeline */}
                  <div className="analytics-modal-card full-width">
                    <h4>Event Timeline</h4>
                    <div className="analytics-event-timeline">
                      {getSelectedUserData()
                        ?.events.slice(0, 20)
                        .map((event, idx) => (
                          <div key={idx} className="analytics-timeline-event">
                            <div className="timeline-marker" />
                            <div className="timeline-content">
                              <div className="timeline-header">
                                <span className="event-type">
                                  {event.eventType}
                                </span>
                                <span className="event-time">
                                  {formatTime(event.timestamp)}
                                </span>
                              </div>
                              <div className="timeline-details">
                                <span className="field-name">
                                  {event.fieldLabel}
                                </span>
                                {event.value && (
                                  <span className="event-value">
                                    "{event.value}"
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Field Details Modal with Spider Chart */}
          {showFieldModal && selectedFieldId && getSelectedFieldData() && (
            <div
              className="analytics-modal-overlay"
              onClick={() => setShowFieldModal(false)}
            >
              <div
                className="analytics-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="analytics-modal-header">
                  <div>
                    <h3>{getSelectedFieldData()?.fieldLabel}</h3>
                    <p>Total Interactions: {getSelectedFieldData()?.total}</p>
                  </div>
                  <button
                    className="analytics-modal-close"
                    onClick={() => setShowFieldModal(false)}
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
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <div className="analytics-modal-body">
                  {/* Spider/Radar Chart */}
                  <div className="analytics-modal-card full-width">
                    <h4>Event Distribution - Radar Chart</h4>
                    <div className="analytics-radar-chart-container">
                      <ResponsiveContainer width="100%" height={400}>
                        <RadarChart
                          data={(() => {
                            const events = [
                              "focus",
                              "blur",
                              "change",
                              "submit",
                            ];
                            const fieldData = getSelectedFieldData();

                            return events.map((eventType) => {
                              const val = fieldData?.[eventType];
                              const value = typeof val === "number" ? val : 0;

                              return {
                                event:
                                  eventType.charAt(0).toUpperCase() +
                                  eventType.slice(1),
                                count: value,
                                fullMark: Math.max(
                                  ...events.map((e) => {
                                    const v = fieldData?.[e];
                                    return typeof v === "number" ? v : 0;
                                  }),
                                  10
                                ),
                              };
                            });
                          })()}
                        >
                          <PolarGrid
                            stroke="rgba(108, 92, 231, 0.2)"
                            strokeWidth={0.5}
                          />
                          <PolarAngleAxis
                            dataKey="event"
                            tick={{
                              fill: "var(--foreground)",
                              fontSize: 14,
                              fontWeight: 600,
                              fontFamily: "var(--font-family)",
                            }}
                          />
                          <PolarRadiusAxis
                            angle={90}
                            domain={[0, "auto"]}
                            tick={{
                              fill: "var(--muted-foreground)",
                              fontSize: 12,
                              fontFamily: "var(--font-family)",
                            }}
                          />
                          <Radar
                            name="Events"
                            dataKey="count"
                            stroke="#6c5ce7"
                            fill="#6c5ce7"
                            fillOpacity={0.3}
                            strokeWidth={2}
                          />
                          <Legend
                            wrapperStyle={{
                              fontFamily: "var(--font-family)",
                              fontSize: "14px",
                              fontWeight: 600,
                            }}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default Analytics;

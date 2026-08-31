import { useState, useMemo, useEffect, useRef } from "react";
import Card from "../components/Card";
import FormRenderer from "../components/FormRenderer";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import SubmissionConfirmation from "../components/SubmissionConfirmation";
import type { TransferRequest, TransferResponse } from "../types";
import { transferFunds } from "../services/bankingService";
import { useSiteContent } from "../hooks/useSiteContent";
import { transferFundsForm } from "../mocks/formMocks";
import "./FormPages.css";
import { getTrackedForm } from "../services/analyticsService";
import {
  FormBuilderSDK,
  parseFormToHTML,
} from "form-builder-sdk";

const TransferFunds = () => {
  const {
    data: serviceInfo,
    loading: serviceLoading,
    error: serviceError,
    refetch,
  } = useSiteContent("transferFunds");
  const [response, setResponse] = useState<TransferResponse | null>(null);

  // Get tracked form with analytics
  const trackedForm = useMemo(() => getTrackedForm(transferFundsForm), []);

  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [formData, setFormData] = useState<any>(null);

  const [formHtml, setFormHtml] = useState<string>("");

  const [isLoadingForm, setIsLoadingForm] = useState(false);
  const formContainerRef = useRef<HTMLDivElement>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const fetchFormData = async () => {
      setIsLoadingForm(true);
      try {
        const sdk = new FormBuilderSDK();
        // Fetch the contact form from SDK
        const form = await sdk.getForm(
          "bltf569a855c2b7edb2",
          "3d9de03b-3bc1-4aaa-874f-f44c477b6d90",
          "blt741f7bb5b0c89840"
        );

        setFormData(form);

        console.log("📋 Form data loaded from SDK:", form);
      } catch (error) {
        console.error("❌ Failed to load form:", error);
      } finally {
        setIsLoadingForm(false);
      }
    };

    fetchFormData();
  }, []);

  useEffect(() => {
    if (!formData) return;

    try {
      const html = parseFormToHTML(formData, formValues, {
        container: "form-group",
        label: "form-label",
        input: "form-input",
        error: "form-error",
        helper: "form-helper-text",
      });

      setFormHtml(html);
      console.log("🎨 HTML regenerated with values:", formValues);
    } catch (error) {
      console.error("❌ Failed to generate HTML:", error);
    }
  }, [formData, formValues]);

  const handleFormSubmit = async (formData: Record<string, any>) => {
    const transferRequest: TransferRequest = {
      fromAccount: formData["select-from-account"] || "",
      toAccount: formData["select-to-account"] || "",
      amount: Number(formData["input-amount"]) || 0,
      description: formData["textarea-description"] || "",
    };

    const result = await transferFunds(transferRequest);
    setResponse(result);
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setResponse(null);
    setIsSubmitted(false);
    setFormValues({});
  };

  // Show loading state for service info
  if (serviceLoading) {
    return (
      <div className="page-container">
        <LoadingSpinner size="large" message="Loading transfer service..." />
      </div>
    );
  }

  // Show error but still allow form to work
  const showError = serviceError && !serviceInfo;

  // Show confirmation page after successful submission
  if (isSubmitted && response) {
    const submittedData = [
      { label: 'Transaction ID', value: response.transactionId },
      { label: 'Status', value: <span className={`status-${response.status.toLowerCase()}`}>{response.status}</span> },
      { label: 'Timestamp', value: new Date(response.timestamp).toLocaleString() }
    ];

    const additionalContent = serviceInfo && (
      <Card className="info-card">
        <h3>💡 What's Next?</h3>
        <ul className="tips-list">
          <li>Your transfer has been processed successfully</li>
          <li>Check your account balance to confirm the transfer</li>
          <li>You'll receive an email confirmation shortly</li>
          <li>View transaction history in your account dashboard</li>
          <li>Contact support if you notice any discrepancies</li>
        </ul>
      </Card>
    );

    return (
      <SubmissionConfirmation
        title={response.status === 'Success' ? 'Transfer Completed Successfully! 💸' : 'Transfer Status'}
        message={response.message}
        submittedData={submittedData}
        onReset={handleReset}
        resetButtonText="Make Another Transfer"
        additionalContent={additionalContent}
        icon={response.status === 'Success' ? '✓' : '⚠️'}
      />
    );
  }

  return (
    <div className="page-container">
      {showError && (
        <ErrorMessage
          message="Failed to load service information. You can still use the transfer form."
          onRetry={refetch}
        />
      )}

      {serviceInfo && (
        <>
          <div
            className="page-hero"
            style={{ backgroundColor: serviceInfo.color + "15" }}
          >
            <div
              className="hero-icon"
              style={{ backgroundColor: serviceInfo.color }}
            >
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path
                  d="M7 17L17 7M17 7H7M17 7V17"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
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

      {formHtml ? (
        <div
          ref={formContainerRef}
          className="form-builder-rendered"
          dangerouslySetInnerHTML={{ __html: formHtml }}
        />
      ) : (
        <LoadingSpinner message="Rendering form..." />
      )}

      {serviceInfo && (
        <Card className="info-card">
          <h3>💡 Transfer Tips</h3>
          <ul className="tips-list">
            <li>Double-check account numbers before confirming</li>
            <li>Transfers between Chase accounts are instant</li>
            <li>External transfers may take 1-3 business days</li>
            <li>You can schedule recurring transfers for bills and savings</li>
            <li>All transfers are encrypted and secure</li>
          </ul>
        </Card>
      )}
    </div>
  );
};

export default TransferFunds;

import { useState, useMemo, useEffect, useRef } from "react";
import Card from "../components/Card";
import FormRenderer from "../components/FormRenderer";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import SubmissionConfirmation from "../components/SubmissionConfirmation";
import type { LoanApplication, LoanResponse } from "../types";
import { applyForLoan } from "../services/bankingService";
import { useSiteContent } from "../hooks/useSiteContent";
import { applyLoanForm } from "../mocks/formMocks";
import { getTrackedForm } from "../services/analyticsService";
import "./FormPages.css";
import {
  FormBuilderSDK,
  parseFormToHTML,
} from "form-builder-sdk";

const ApplyLoan = () => {
  const {
    data: serviceInfo,
    loading: serviceLoading,
    error: serviceError,
    refetch,
  } = useSiteContent("applyLoan");
  const [response, setResponse] = useState<LoanResponse | null>(null);

  // Get tracked form with analytics
  const trackedForm = useMemo(() => getTrackedForm(applyLoanForm), []);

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
          "8cdb4366-d5ab-4010-a1c7-9b5840742069",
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
    const loanApplication: LoanApplication = {
      loanType: formData["select-loan-type"] || "Personal",
      amount: Number(formData["input-loan-amount"]) || 0,
      purpose: formData["textarea-purpose"] || "",
      term: Number(formData["select-term"]) || 12,
      employmentStatus: formData["select-employment"] || "",
      annualIncome: Number(formData["input-annual-income"]) || 0,
      creditScore: formData["input-credit-score"]
        ? Number(formData["input-credit-score"])
        : undefined,
    };

    const result = await applyForLoan(loanApplication);
    setResponse(result);
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setResponse(null);
    setIsSubmitted(false);
    setFormValues({});
  };

  if (serviceLoading) {
    return (
      <div className="page-container">
        <LoadingSpinner size="large" message="Loading service..." />
      </div>
    );
  }

  const showError = serviceError && !serviceInfo;

  if (isSubmitted && response) {
    const submittedData = [
      { label: 'Application ID', value: response.applicationId },
      { label: 'Status', value: <span className={`status-${response.status.toLowerCase()}`}>{response.status}</span> },
    ];

    if (response.approvedAmount) {
      submittedData.push(
        { label: 'Approved Amount', value: `$${response.approvedAmount.toLocaleString()}` },
        { label: 'Interest Rate', value: `${response.interestRate}%` },
        { label: 'Monthly Payment', value: `$${response.monthlyPayment?.toFixed(2)}` }
      );
    }

    const additionalContent = serviceInfo && (
      <Card className="info-card">
        <h3>📋 Next Steps</h3>
        <ul className="tips-list">
          <li>Check your email for loan application confirmation</li>
          <li>Our loan officer will review your application within 24-48 hours</li>
          <li>You may be contacted for additional documentation</li>
          <li>Track your application status in your account dashboard</li>
          <li>Contact us if you have any questions about your application</li>
        </ul>
      </Card>
    );

    return (
      <SubmissionConfirmation
        title={response.status === 'Approved' ? 'Loan Application Approved! 🎉' : 'Application Submitted Successfully!'}
        message={response.message}
        submittedData={submittedData}
        onReset={handleReset}
        resetButtonText="Apply for Another Loan"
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
                  d="M12 2L2 7L12 12L22 7L12 2Z"
                  stroke="white"
                  strokeWidth="2"
                  fill="none"
                />
                <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" />
                <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" />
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

      {/* <FormRenderer
        formData={trackedForm}
        onSubmit={handleFormSubmit}
      /> */}

      {formHtml ? (
        <div
          ref={formContainerRef}
          className="form-builder-rendered"
          dangerouslySetInnerHTML={{ __html: formHtml }}
        />
      ) : (
        <LoadingSpinner message="Rendering form..." />
      )}
    </div>
  );
};

export default ApplyLoan;

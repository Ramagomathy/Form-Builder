import { useState, useRef, useEffect } from 'react';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import SubmissionConfirmation from '../components/SubmissionConfirmation';
import { FormBuilderSDK, injectTrackers, parseFormToHTML } from 'form-builder-sdk';
// import { submitFormData } from '../services/analyticsService';
import { websiteSurveyForm } from '../mocks/formMocks';
import './ContentPages.css';
import '../pages/FormPages.css';

const Survey = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [formData, setFormData] = useState<any>(websiteSurveyForm);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [submittedData, setSubmittedData] = useState<Record<string, any> | null>(null);
  const formStartTime = useRef<number>(Date.now());
  const formContainerRef = useRef<HTMLDivElement>(null);
  const [formHtml, setFormHtml] = useState<string>('');

  useEffect(() => {
    const fetchFormData = async () => {
      try {
        const sdk = new FormBuilderSDK();
        // Fetch the contact form from SDK
        const form = await sdk.getForm(
          "bltf569a855c2b7edb2",
          "de700d6b-cdf0-47b2-9ac0-5fe8487948ed",
          "blt741f7bb5b0c89840"
        );

        setFormData(form);

        console.log("📋 Form data loaded from SDK:", form);
      } catch (error) {
        console.error("❌ Failed to load form:", error);
      }
    };

    fetchFormData();
  }, []);

  // Generate HTML only when form data loads (not on value changes)
  useEffect(() => {
    if (!formData) return;

    try {
      // Generate HTML without initial values - let the form manage its own state
      const html = parseFormToHTML(injectTrackers(formData), {}, {
        container: 'form-group',
        label: 'form-label',
        input: 'form-input',
        error: 'form-error',
        helper: 'form-helper-text'
      });
      
      setFormHtml(html);
      console.log('🎨 Survey HTML generated');
    } catch (error) {
      console.error('❌ Failed to generate HTML:', error);
    }
  }, [formData]); // Only regenerate when formData changes, not formValues

  // Handle form interactions
  useEffect(() => {
    if (!formContainerRef.current || submittedData || !formData) return;

    const container = formContainerRef.current;
    const form = container.querySelector('form');

    const handleSubmit = async (e: Event) => {
      e.preventDefault();
      
      if (isSubmitting) return;

      // Collect all form values at submission time
      const formElement = e.target as HTMLFormElement;
      const formData = new FormData(formElement);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const collectedValues: Record<string, any> = {};
      
      // Collect all form field values
      for (const [key, value] of formData.entries()) {
        collectedValues[key] = value;
      }
      
      // Handle checkboxes separately (they won't appear in FormData if unchecked)
      const checkboxes = formElement.querySelectorAll('input[type="checkbox"]');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      checkboxes.forEach((checkbox: any) => {
        collectedValues[checkbox.id] = checkbox.checked;
      });

      console.log('📤 Submitting survey with values:', collectedValues);
      setIsSubmitting(true);

      try {
        // await submitFormData(
        //   formData.form.id,
        //   formData.form.title,
        //   collectedValues,
        //   {
        //     completionTime,
        //     formType: formData.form.type
        //   }
        // );

        console.log('✅ Survey submitted successfully');
        setSubmittedData(collectedValues);
      } catch (error) {
        console.error('❌ Survey submission error:', error);
      } finally {
        setIsSubmitting(false);
      }
    };

    // Add event listeners - only for submit
    if (form) {
      form.addEventListener('submit', handleSubmit);
    }

    return () => {
      if (form) {
        form.removeEventListener('submit', handleSubmit);
      }
    };
  }, [formData, isSubmitting, submittedData]);

  const handleReset = () => {
    setSubmittedData(null);
    formStartTime.current = Date.now();
    
    // Reset the form fields
    const form = formContainerRef.current?.querySelector('form') as HTMLFormElement;
    if (form) {
      form.reset();
    }
  };

  // Helper function to get component by ID
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getComponent = (componentId: string): any => {
    if (!formData?.pages) return null;
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const page of formData.pages as any[]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const component = page.components?.find((c: any) => c.id === componentId);
      if (component) {
        return component;
      }
    }
    return null;
  };

  // Helper function to get display value for a field
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getDisplayValue = (componentId: string, value: any): string => {
    const component = getComponent(componentId);
    if (!component) return String(value);

    // Handle select fields
    if (component.value === 'select' && component.options) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const option = component.options.find((o: any) => o.value === value);
      return option?.label || value;
    }

    // Handle radio fields
    if (component.type === 'radio' && component.options) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const option = component.options.find((o: any) => o.value === value);
      return option?.label || value;
    }

    // Handle checkbox fields
    if (component.value === 'checkbox') {
      return value ? '✓ Yes' : '✗ No';
    }

    return String(value);
  };

  // Render submitted data dynamically from response
  const renderSubmittedData = () => {
    if (!submittedData || !formData) return null;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fieldsToDisplay: any[] = [];

    // Only render fields that exist in the submitted data
    Object.entries(submittedData).forEach(([fieldId, fieldValue]) => {
      if (!fieldValue && fieldValue !== false && fieldValue !== 0) return;
      
      const component = getComponent(fieldId);
      if (!component) return;
      
      // Skip non-input components
      if (['title', 'description', 'button'].includes(component.value)) return;

      const displayValue = getDisplayValue(fieldId, fieldValue);
      const isLongText = component.value === 'textarea' || String(displayValue).length > 100;

      fieldsToDisplay.push({
        id: fieldId,
        label: component.label || fieldId,
        value: displayValue,
        isLongText
      });
    });

    if (fieldsToDisplay.length === 0) {
      return <p>No data submitted.</p>;
    }

    return (
      <div className="submitted-data" style={{ marginTop: '1.5rem' }}>
        <h4>Your Responses:</h4>
        
        {/* Regular fields in grid */}
        <div className="info-grid">
          {fieldsToDisplay
            .filter(field => !field.isLongText)
            .map(field => (
              <div key={field.id} className="info-item">
                <span className="info-label">{field.label}:</span>
                <span className="info-value">{field.value}</span>
              </div>
            ))}
        </div>
        
        {/* Long text fields in full width */}
        {fieldsToDisplay
          .filter(field => field.isLongText)
          .map(field => (
            <div key={field.id} style={{ marginTop: '1rem' }}>
              <strong>{field.label}:</strong>
              <p style={{ 
                backgroundColor: '#f9fafb', 
                padding: '1rem', 
                borderRadius: '8px', 
                marginTop: '0.5rem',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {field.value}
              </p>
            </div>
          ))}
      </div>
    );
  };

  // Show success message after submission
  if (submittedData) {
    const userName = submittedData['input-name'] || null;

    // Prepare submitted data for display
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const displayData: any[] = [];
    Object.entries(submittedData).forEach(([fieldId, fieldValue]) => {
      if (!fieldValue && fieldValue !== false && fieldValue !== 0) return;
      
      const component = getComponent(fieldId);
      if (!component) return;
      
      // Skip non-input components
      if (['title', 'description', 'button'].includes(component.value)) return;

      const displayValue = getDisplayValue(fieldId, fieldValue);
      const isLongText = component.value === 'textarea' || String(displayValue).length > 100;

      displayData.push({
        label: component.label || fieldId,
        value: displayValue,
        isLongText
      });
    });

    const message = `Thank you${userName ? `, ${userName}` : ''}! Your feedback helps us improve our services and website experience.`;

    const additionalContent = (
      <Card title="Why Your Feedback Matters">
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#117ACA' }}>🎯 Improve User Experience</h4>
            <p style={{ margin: 0, color: '#6b7280' }}>
              Your input helps us identify areas where we can make navigation easier and more intuitive.
            </p>
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#117ACA' }}>🚀 Enhance Features</h4>
            <p style={{ margin: 0, color: '#6b7280' }}>
              We use your feedback to prioritize which features to develop and improve.
            </p>
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#117ACA' }}>💡 Shape Our Future</h4>
            <p style={{ margin: 0, color: '#6b7280' }}>
              Your suggestions directly influence our roadmap and help us serve you better.
            </p>
          </div>
        </div>
      </Card>
    );

    return (
      <SubmissionConfirmation
        title={formData.form.successMessage || 'Survey Submitted Successfully!'}
        message={message}
        submittedData={displayData}
        onReset={handleReset}
        resetButtonText="Submit Another Survey"
        additionalContent={additionalContent}
        icon="✓"
      />
    );
  }

  // Show form
  return (
    <div className="page-container">

      <Card>
        {formHtml ? (
          <div 
            ref={formContainerRef}
            className="form-builder-rendered"
            dangerouslySetInnerHTML={{ __html: formHtml }}
          />
        ) : (
          <LoadingSpinner message="Rendering survey..." />
        )}
        
        {isSubmitting && (
          <div style={{ marginTop: '1rem', textAlign: 'center' }}>
            <LoadingSpinner message="Submitting your feedback..." />
          </div>
        )}
      </Card>

      <div style={{ marginTop: '2rem' }}>
        <Card title="Why Your Feedback Matters">
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#117ACA' }}>🎯 Improve User Experience</h4>
            <p style={{ margin: 0, color: '#6b7280' }}>
              Your input helps us identify areas where we can make navigation easier and more intuitive.
            </p>
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#117ACA' }}>🚀 Enhance Features</h4>
            <p style={{ margin: 0, color: '#6b7280' }}>
              We use your feedback to prioritize which features to develop and improve.
            </p>
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#117ACA' }}>💡 Shape Our Future</h4>
            <p style={{ margin: 0, color: '#6b7280' }}>
              Your suggestions directly influence our roadmap and help us serve you better.
            </p>
          </div>
        </div>
      </Card>
      </div>
    </div>
  );
};

export default Survey;


import { useState, useRef, useEffect } from 'react';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SubmissionConfirmation from '../components/SubmissionConfirmation';
import { useSiteContent } from '../hooks/useSiteContent';
import { FormBuilderSDK, parseFormToHTML, injectTrackers } from 'form-builder-sdk';
import { submitFormData } from '../services/analyticsService';
import './ContentPages.css';
import '../pages/FormPages.css';

const Contact = () => {
  const { data: content, loading: contactLoading, error: contactError, refetch } = useSiteContent('contact');
  const { contactInfo } = content;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingForm, setIsLoadingForm] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [formData, setFormData] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [submittedData, setSubmittedData] = useState<Record<string, any> | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const formStartTime = useRef<number>(Date.now());
  const formContainerRef = useRef<HTMLDivElement>(null);
  const [formHtml, setFormHtml] = useState<string>('');

  // Fetch form data from SDK
  useEffect(() => {
    const fetchFormData = async () => {
      setIsLoadingForm(true);
      setFormError(null);
      
      try {
        const sdk = new FormBuilderSDK();
        // Fetch the contact form from SDK
        const form = await sdk.getForm(
          'bltf569a855c2b7edb2', 
          '6028e781-fea9-411d-a20a-35077856094e', 
          'blt741f7bb5b0c89840'
        );
        
        console.log('📋 Form data loaded from SDK:', form);
        setFormData(form);
      } catch (error) {
        console.error('❌ Failed to load form:', error);
        setFormError('Failed to load contact form. Please try again.');
      } finally {
        setIsLoadingForm(false);
      }
    };

    fetchFormData();
  }, []);

  // Generate HTML whenever form data or values change
  useEffect(() => {
    if (!formData) return;

    try {
      const html = parseFormToHTML(injectTrackers(formData), formValues, {
        container: 'form-group',
        label: 'form-label',
        input: 'form-input',
        error: 'form-error',
        helper: 'form-helper-text'
      });
      
      setFormHtml(html);
      console.log('🎨 HTML regenerated with values:', formValues);
    } catch (error) {
      console.error('❌ Failed to generate HTML:', error);
    }
  }, [formData]);

  // Handle form interactions
  useEffect(() => {
    if (!formContainerRef.current || submittedData || !formData) return;

    const container = formContainerRef.current;
    const form = container.querySelector('form');
    
    const handleInput = (e: Event) => {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      const { id, value, type } = target;
      
      setFormValues(prev => {
        const newValues = { ...prev };
        if (type === 'checkbox') {
          newValues[id] = (target as HTMLInputElement).checked;
        } else {
          newValues[id] = value;
        }
        console.log('📝 Form values updated:', newValues);
        return newValues;
      });
    };

    const handleSubmit = async (e: Event) => {
      e.preventDefault();
      
      if (isSubmitting) return;

      console.log('📤 Submitting form with values:', formValues);
      setIsSubmitting(true);
      setSubmissionError(null);
      const completionTime = (Date.now() - formStartTime.current) / 1000;

      try {
        // Submit form data to API
        const response = await submitFormData(
          formData.form.id,
          formData.form.title,
          formValues,
          {
            completionTime,
            formType: formData.form.type
          }
        );

        // Check for 200 response status
        if (response.status === 200 && response.success) {
          console.log('✅ Form submitted successfully with 200 response');
          setSubmittedData(formValues);
        } else {
          // Handle non-200 responses
          console.error('❌ Form submission failed with status:', response.status);
          setSubmissionError('Failed to submit the form. Please try again.');
        }
      } catch (error) {
        console.error('❌ Form submission error:', error);
        setSubmissionError('An error occurred while submitting the form. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    };

    // Add event listeners
    container.addEventListener('input', handleInput);
    container.addEventListener('change', handleInput);
    
    if (form) {
      form.addEventListener('submit', handleSubmit);
    }

    return () => {
      container.removeEventListener('input', handleInput);
      container.removeEventListener('change', handleInput);
      
      if (form) {
        form.removeEventListener('submit', handleSubmit);
      }
    };
  }, [formData, formValues, isSubmitting, submittedData]);

  const handleReset = () => {
    setSubmittedData(null);
    setSubmissionError(null);
    setFormValues({});
    formStartTime.current = Date.now();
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

    // Handle checkbox fields
    if (component.value === 'checkbox') {
      return value ? '✓ Yes' : '✗ No';
    }

    return String(value);
  };

  // Show loading state
  if (contactLoading || isLoadingForm) {
    return (
      <div className="page-container">
        <LoadingSpinner size="large" message="Loading..." />
      </div>
    );
  }

  // Show error state
  if (contactError || !contactInfo) {
    return (
      <div className="page-container">
        <ErrorMessage
          message="Failed to load contact information. Please try again."
          onRetry={refetch}
        />
      </div>
    );
  }

  // if (formError || !formData) {
  //   return (
  //     <div className="page-container">
  //       <ErrorMessage
  //         message={formError || "Failed to load form. Please try again."}
  //         onRetry={() => window.location.reload()}
  //       />
  //     </div>
  //   );
  // }

  // Show success message after submission
  if (submittedData) {
    // Dynamically find name and email fields
    const nameField = Object.keys(submittedData).find(key => 
      key.toLowerCase().includes('name') && submittedData[key]
    );
    const emailField = Object.keys(submittedData).find(key => 
      key.toLowerCase().includes('email') && submittedData[key]
    );

    const userName = nameField ? submittedData[nameField] : null;
    const userEmail = emailField ? submittedData[emailField] : null;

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

    const message = `Thank you${userName ? ` ${userName}` : ''}! ${userEmail ? `We've received your message and will respond to ${userEmail} soon.` : 'We\'ve received your message and will get back to you shortly.'}`;

    const additionalContent = (
      <div className="contact-info-section" style={{ marginTop: '2rem' }}>
        <Card title="Contact Information">
          <div className="contact-detail">
            <div className="contact-icon">📞</div>
            <div>
              <h4>Phone</h4>
              <a href={`tel:${contactInfo.phone.replace(/[^0-9]/g, '')}`}>
                {contactInfo.phone}
              </a>
            </div>
          </div>

          <div className="contact-detail">
            <div className="contact-icon">✉️</div>
            <div>
              <h4>Email</h4>
              <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
            </div>
          </div>

          <div className="contact-detail">
            <div className="contact-icon">📍</div>
            <div>
              <h4>Address</h4>
              <p>{contactInfo.address}</p>
            </div>
          </div>

          <div className="contact-detail">
            <div className="contact-icon">🕐</div>
            <div>
              <h4>Business Hours</h4>
              <p style={{ whiteSpace: 'pre-line' }}>{contactInfo.hours}</p>
            </div>
          </div>
        </Card>

        {contactInfo.emergency_phone && (
          <Card className="emergency-card">
            <h3>🚨 Emergency Support</h3>
            <p>For urgent account issues or fraud reporting:</p>
            <a href={`tel:${contactInfo.emergency_phone.replace(/[^0-9]/g, '')}`} className="emergency-phone">
              {contactInfo.emergency_phone}
            </a>
            <p className="emergency-note">Available 24/7</p>
          </Card>
        )}
      </div>
    );

    return (
      <SubmissionConfirmation
        title={formData.form.successMessage || 'Message Sent Successfully!'}
        message={message}
        submittedData={displayData}
        onReset={handleReset}
        resetButtonText="Send Another Message"
        additionalContent={additionalContent}
        icon="✓"
      />
    );
  }

  // Show form
  return (
    <div className="page-container">
      <div className="contact-grid">
        <Card title="Get in Touch">
          {submissionError && (
            <ErrorMessage
              message={submissionError}
              onRetry={() => setSubmissionError(null)}
            />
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
          
          {isSubmitting && (
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <LoadingSpinner message="Submitting..." />
            </div>
          )}
        </Card>

        <div className="contact-info-section">
          <Card title="Contact Information">
            <div className="contact-detail">
              <div className="contact-icon">📞</div>
              <div>
                <h4>Phone</h4>
                <a href={`tel:${contactInfo.phone.replace(/[^0-9]/g, '')}`}>
                  {contactInfo.phone}
                </a>
              </div>
            </div>

            <div className="contact-detail">
              <div className="contact-icon">✉️</div>
              <div>
                <h4>Email</h4>
                <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
              </div>
            </div>

            <div className="contact-detail">
              <div className="contact-icon">📍</div>
              <div>
                <h4>Address</h4>
                <p>{contactInfo.address}</p>
              </div>
            </div>

            <div className="contact-detail">
              <div className="contact-icon">🕐</div>
              <div>
                <h4>Business Hours</h4>
                <p style={{ whiteSpace: 'pre-line' }}>{contactInfo.hours}</p>
              </div>
            </div>
          </Card>

          {contactInfo.emergency_phone && (
            <Card className="emergency-card">
              <h3>🚨 Emergency Support</h3>
              <p>For urgent account issues or fraud reporting:</p>
              <a href={`tel:${contactInfo.emergency_phone.replace(/[^0-9]/g, '')}`} className="emergency-phone">
                {contactInfo.emergency_phone}
              </a>
              <p className="emergency-note">Available 24/7</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contact;

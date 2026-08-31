/**
 * FormRenderer Component
 * Dynamically renders forms based on JSON structure from formMocks
 * Now supports analytics tracking via form-builder-sdk
 */

import { useState, type FormEvent } from 'react';
import type { FormData, FormComponent } from '../mocks/formMocks';
import type { TrackedFormData, TrackedComponent } from 'form-builder-sdk';
import Card from './Card';
import '../pages/FormPages.css';

interface FormRendererProps {
  formData: TrackedFormData | FormData;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSubmit?: (data: Record<string, any>) => void;
  onPageChange?: (pageIndex: number) => void;
}

const FormRenderer = ({ formData, onSubmit, onPageChange }: FormRendererProps) => {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  const currentPage = formData.pages[currentPageIndex];
  const isLastPage = currentPageIndex === formData.pages.length - 1;
  const isFirstPage = currentPageIndex === 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleChange = (componentId: string, value: any) => {
    setFormValues(prev => ({
      ...prev,
      [componentId]: value
    }));
  };

  const handleNext = () => {
    if (!isLastPage) {
      const nextIndex = currentPageIndex + 1;
      setCurrentPageIndex(nextIndex);
      onPageChange?.(nextIndex);
    }
  };

  const handlePrevious = () => {
    if (!isFirstPage) {
      const prevIndex = currentPageIndex - 1;
      setCurrentPageIndex(prevIndex);
      onPageChange?.(prevIndex);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    onSubmit?.(formValues);
    setLoading(false);
  };

  const renderComponent = (component: TrackedComponent | FormComponent) => {
    const value = formValues[component.id] || '';
    const trackedComp = component as TrackedComponent;

    switch (component.value) {
      case 'title':
        return <h2 key={component.id}>{component.label}</h2>;

      case 'description':
        return <p key={component.id} className="lead-text">{component.label}</p>;

      case 'text-input':
        return (
          <div key={component.id} className="form-group">
            <label htmlFor={component.id}>
              {component.label} {component.required && '*'}
            </label>
            <input
              type="text"
              id={component.id}
              value={value}
              onFocus={trackedComp.onFocus}
              onBlur={trackedComp.onBlur}
              onChange={(e) => {
                handleChange(component.id, e.target.value);
                trackedComp.onChange?.(e.target.value);
              }}
              placeholder={component.placeholder}
              required={component.required}
            />
          </div>
        );

      case 'email':
        return (
          <div key={component.id} className="form-group">
            <label htmlFor={component.id}>
              {component.label} {component.required && '*'}
            </label>
            <input
              type="email"
              id={component.id}
              value={value}
              onFocus={trackedComp.onFocus}
              onBlur={trackedComp.onBlur}
              onChange={(e) => {
                handleChange(component.id, e.target.value);
                trackedComp.onChange?.(e.target.value);
              }}
              placeholder={component.placeholder}
              required={component.required}
            />
          </div>
        );

      case 'tel':
        return (
          <div key={component.id} className="form-group">
            <label htmlFor={component.id}>
              {component.label} {component.required && '*'}
            </label>
            <input
              type="tel"
              id={component.id}
              value={value}
              onFocus={trackedComp.onFocus}
              onBlur={trackedComp.onBlur}
              onChange={(e) => {
                handleChange(component.id, e.target.value);
                trackedComp.onChange?.(e.target.value);
              }}
              placeholder={component.placeholder}
              required={component.required}
            />
          </div>
        );

      case 'date':
        return (
          <div key={component.id} className="form-group">
            <label htmlFor={component.id}>
              {component.label} {component.required && '*'}
            </label>
            <input
              type="date"
              id={component.id}
              value={value}
              onFocus={trackedComp.onFocus}
              onBlur={trackedComp.onBlur}
              onChange={(e) => {
                handleChange(component.id, e.target.value);
                trackedComp.onChange?.(e.target.value);
              }}
              required={component.required}
            />
          </div>
        );

      case 'number':
        return (
          <div key={component.id} className="form-group">
            <label htmlFor={component.id}>
              {component.label} {component.required && '*'}
            </label>
            <input
              type="number"
              id={component.id}
              value={value}
              onFocus={trackedComp.onFocus}
              onBlur={trackedComp.onBlur}
              onChange={(e) => {
                handleChange(component.id, e.target.value);
                trackedComp.onChange?.(e.target.value);
              }}
              placeholder={component.placeholder}
              required={component.required}
              min={component.min}
              max={component.max}
              step={component.step}
            />
          </div>
        );

      case 'select':
        return (
          <div key={component.id} className="form-group">
            <label htmlFor={component.id}>
              {component.label} {component.required && '*'}
            </label>
            <select
              id={component.id}
              value={value}
              onChange={(e) => handleChange(component.id, e.target.value)}
              required={component.required}
            >
              {component.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        );

      case 'textarea':
        return (
          <div key={component.id} className="form-group">
            <label htmlFor={component.id}>
              {component.label} {component.required && '*'}
            </label>
            <textarea
              id={component.id}
              value={value}
              onFocus={trackedComp.onFocus}
              onBlur={trackedComp.onBlur}
              onChange={(e) => {
                handleChange(component.id, e.target.value);
                trackedComp.onChange?.(e.target.value);
              }}
              placeholder={component.placeholder}
              required={component.required}
              rows={component.rows || 3}
            />
          </div>
        );

      case 'checkbox':
        return (
          <div key={component.id} className="form-group">
            <label style={{ flexDirection: 'row', gap: '0.5rem', alignItems: 'center' }}>
              <input
                type="checkbox"
                id={component.id}
                checked={value || false}
                onFocus={trackedComp.onFocus}
                onBlur={trackedComp.onBlur}
                onChange={(e) => {
                  handleChange(component.id, e.target.checked);
                  trackedComp.onChange?.(e.target.checked);
                }}
                required={component.required}
              />
              {component.label} {component.required && '*'}
            </label>
          </div>
        );

      case 'group':
        return (
          <div key={component.id} className="form-group-container">
            <h3>{component.label}</h3>
            {component.children?.map((child) => renderComponent(child))}
          </div>
        );

      case 'button':
        // Buttons are handled separately in form actions
        return null;

      default:
        return null;
    }
  };

  return (
    <div className="page-container">
      <Card title={formData.form.title}>
        {formData.form.description && (
          <p className="form-description">{formData.form.description}</p>
        )}

        {formData.form.type === 'multiple' && (
          <div className="form-progress">
            <p className="progress-text">
              Page {currentPageIndex + 1} of {formData.pages.length}: {currentPage.title}
            </p>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${((currentPageIndex + 1) / formData.pages.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form">
          {currentPage.components.map((component) => renderComponent(component))}

          <div className="form-actions">
            {!isFirstPage && formData.form.type === 'multiple' && (
              <button
                type="button"
                onClick={handlePrevious}
                className="btn btn-secondary"
              >
                Previous
              </button>
            )}
            
            {!isLastPage && formData.form.type === 'multiple' ? (
              <button
                type="button"
                onClick={handleNext}
                className="btn btn-primary"
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Submit'}
              </button>
            )}
          </div>
        </form>

        {formData.form.type === 'multiple' && (
          <div className="page-indicators">
            {formData.pages.map((_, index) => (
              <span
                key={index}
                className={`page-dot ${index === currentPageIndex ? 'active' : ''} ${index < currentPageIndex ? 'completed' : ''}`}
                onClick={() => {
                  setCurrentPageIndex(index);
                  onPageChange?.(index);
                }}
              />
            ))}
          </div>
        )}
      </Card>

      {/* Form Metadata (for debugging) */}
      {import.meta.env.DEV && (
        <Card title="Form Metadata (Dev Only)">
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Form ID:</span>
              <span className="info-value">{formData.form.id}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Type:</span>
              <span className="info-value">{formData.form.type}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Status:</span>
              <span className="info-value">{formData.status}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Version:</span>
              <span className="info-value">{formData.version}</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default FormRenderer;


import { useState } from 'react';
import Card from '../components/Card';
import { 
  formToHTML, 
  submittedDataToHTML,
  downloadFormAsHTML 
} from '../utils/formToHtmlConverter';
import { allForms, getFormById } from '../mocks/formMocks';
import './ContentPages.css';

const FormConverter = () => {
  const [selectedFormId, setSelectedFormId] = useState('1');
  const [conversionType, setConversionType] = useState<'full' | 'static' | 'submitted'>('full');
  const [includeStyles, setIncludeStyles] = useState(true);
  const [theme, setTheme] = useState<'default' | 'modern' | 'minimal'>('default');
  const [htmlOutput, setHtmlOutput] = useState('');
  const [copied, setCopied] = useState(false);

  const formOptions = Object.values(allForms);

  const handleConvert = () => {
    const form = getFormById(selectedFormId);
    if (!form) return;

    let html = '';
    
    if (conversionType === 'full') {
      html = formToHTML(form, {
        includeStyles,
        includeFormTag: true,
        includeSubmitButton: true,
        theme
      });
    } else if (conversionType === 'static') {
      html = formToHTML(form, {
        includeStyles,
        includeFormTag: false,
        includeSubmitButton: false,
        theme
      });
    } else {
      // Submitted data example
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mockSubmittedData: Record<string, any> = {};
      form.pages.forEach(page => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        page.components.forEach((comp: any) => {
          if (!['title', 'description', 'button'].includes(comp.value)) {
            if (comp.value === 'checkbox') {
              mockSubmittedData[comp.id] = true;
            } else if (comp.value === 'select' && comp.options) {
              mockSubmittedData[comp.id] = comp.options[1]?.value || '';
            } else {
              mockSubmittedData[comp.id] = `Sample ${comp.label}`;
            }
          }
        });
      });
      html = submittedDataToHTML(form, mockSubmittedData);
    }

    setHtmlOutput(html);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(htmlOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const form = getFormById(selectedFormId);
    if (form) {
      downloadFormAsHTML(form);
    }
  };

  const handlePreview = () => {
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write(htmlOutput);
      newWindow.document.close();
    }
  };

  return (
    <div className="page-container">
      <div className="page-hero">
        <h1>📝 Form to HTML Converter</h1>
        <p>Convert form JSON data to HTML output</p>
      </div>

      <Card title="Conversion Options">
        <div className="form">
          <div className="form-group">
            <label htmlFor="form-select">Select Form</label>
            <select
              id="form-select"
              value={selectedFormId}
              onChange={(e) => setSelectedFormId(e.target.value)}
            >
              {formOptions.map(form => (
                <option key={form.form.id} value={form.form.id}>
                  {form.form.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="conversion-type">Conversion Type</label>
            <select
              id="conversion-type"
              value={conversionType}
              onChange={(e) => setConversionType(e.target.value as 'full' | 'static' | 'submitted')}
            >
              <option value="full">Full Form (with form tag)</option>
              <option value="static">Static HTML (no form tag)</option>
              <option value="submitted">Submitted Data Display</option>
            </select>
          </div>

          {conversionType !== 'submitted' && (
            <>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={includeStyles}
                    onChange={(e) => setIncludeStyles(e.target.checked)}
                  />
                  Include CSS Styles
                </label>
              </div>

              <div className="form-group">
                <label htmlFor="theme">Theme</label>
                <select
                  id="theme"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as 'default' | 'modern' | 'minimal')}
                >
                  <option value="default">Default</option>
                  <option value="modern">Modern</option>
                  <option value="minimal">Minimal</option>
                </select>
              </div>
            </>
          )}

          <div className="form-actions">
            <button onClick={handleConvert} className="btn btn-primary">
              🔄 Convert to HTML
            </button>
            <button onClick={handleDownload} className="btn btn-secondary">
              💾 Download HTML File
            </button>
          </div>
        </div>
      </Card>

      {htmlOutput && (
        <>
          <Card title="HTML Output">
            <div className="form-actions" style={{ marginBottom: '1rem' }}>
              <button onClick={handleCopy} className="btn btn-secondary">
                {copied ? '✓ Copied!' : '📋 Copy HTML'}
              </button>
              <button onClick={handlePreview} className="btn btn-secondary">
                👁️ Preview in New Tab
              </button>
            </div>

            <div style={{
              backgroundColor: '#1e1e1e',
              color: '#d4d4d4',
              padding: '1rem',
              borderRadius: '8px',
              overflow: 'auto',
              maxHeight: '400px',
              fontSize: '0.875rem',
              fontFamily: 'Monaco, Consolas, monospace'
            }}>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {htmlOutput}
              </pre>
            </div>
          </Card>

          <Card title="Live Preview">
            <div 
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '1rem',
                backgroundColor: '#ffffff'
              }}
              dangerouslySetInnerHTML={{ __html: htmlOutput }}
            />
          </Card>
        </>
      )}

      <Card title="Usage Examples">
        <h3>1. Convert Form to HTML</h3>
        <pre style={{
          backgroundColor: '#f9fafb',
          padding: '1rem',
          borderRadius: '8px',
          overflow: 'auto'
        }}>
{`import { formToHTML } from './utils/formToHtmlConverter';
import { contactUsForm } from './mocks/formMocks';

// Convert with default options
const html = formToHTML(contactUsForm);

// Convert with custom options
const customHtml = formToHTML(contactUsForm, {
  includeStyles: true,
  includeFormTag: true,
  includeSubmitButton: true,
  theme: 'modern'
});`}
        </pre>

        <h3>2. Convert Submitted Data to HTML</h3>
        <pre style={{
          backgroundColor: '#f9fafb',
          padding: '1rem',
          borderRadius: '8px',
          overflow: 'auto'
        }}>
{`import { submittedDataToHTML } from './utils/formToHtmlConverter';

const submittedValues = {
  'input-name': 'John Doe',
  'input-email': 'john@example.com',
  'select-subject': 'account'
};

const html = submittedDataToHTML(contactUsForm, submittedValues);`}
        </pre>

        <h3>3. Download Form as HTML File</h3>
        <pre style={{
          backgroundColor: '#f9fafb',
          padding: '1rem',
          borderRadius: '8px',
          overflow: 'auto'
        }}>
{`import { downloadFormAsHTML } from './utils/formToHtmlConverter';

// Download with custom filename
downloadFormAsHTML(contactUsForm, 'contact-form.html');`}
        </pre>
      </Card>

      <Card title="Use Cases">
        <ul className="tips-list">
          <li><strong>Email Templates:</strong> Convert forms to HTML for email confirmations</li>
          <li><strong>PDF Generation:</strong> Use HTML output to generate PDF documents</li>
          <li><strong>Static Sites:</strong> Export forms as standalone HTML files</li>
          <li><strong>Documentation:</strong> Create form documentation with actual HTML</li>
          <li><strong>Archival:</strong> Save submitted data as formatted HTML</li>
          <li><strong>Testing:</strong> Generate HTML for automated testing</li>
        </ul>
      </Card>
    </div>
  );
};

export default FormConverter;


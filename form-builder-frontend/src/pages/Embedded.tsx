import { useState } from 'react';
import { PageLayout } from '@/components/ui';
import { useEmbeddedContent } from './EmbeddedContent';
import './Embedded.css';

type SDKType = 'js' | 'api' | 'iframe';

const Embedded = () => {
  const [activeSDK, setActiveSDK] = useState<SDKType>('js');
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);
  const { jsSDKContent, apiSDKContent, iframeContent } = useEmbeddedContent();

  const handleCopyCode = async (code: string, blockId: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedBlock(blockId);
      setTimeout(() => setCopiedBlock(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const CodeBlock = ({ 
    code, 
    language, 
    blockId 
  }: { 
    code: string; 
    language: string; 
    blockId: string;
  }) => {
    const isCopied = copiedBlock === blockId;

    return (
      <div className="embedded-code-block">
        <div className="embedded-code-header">
          <span className="embedded-code-language">{language}</span>
          <button
            className={`embedded-copy-button ${isCopied ? 'copied' : ''}`}
            onClick={() => handleCopyCode(code, blockId)}
          >
            {isCopied ? (
              <>
                <svg className="embedded-copy-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="embedded-copy-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                </svg>
                Copy
              </>
            )}
          </button>
        </div>
        <pre className="embedded-code-content">
          <code>{code}</code>
        </pre>
      </div>
    );
  };

  const renderJSSDKContent = () => {
    return (
      <>
        <div className="embedded-section">
          <h2 className="embedded-section-title">
            <svg className="embedded-section-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
            </svg>
            {jsSDKContent.title}
          </h2>
          <p className="embedded-section-description">
            {jsSDKContent.description}
          </p>

          <div className="embedded-features">
            {jsSDKContent.features.map((feature, index) => (
              <div key={index} className="embedded-feature">
                <svg className="embedded-feature-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="embedded-feature-content">
                  <h4 className="embedded-feature-title">{feature.title}</h4>
                  <p className="embedded-feature-description">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="embedded-section">
          {jsSDKContent.steps.map((step, index) => (
            <div key={index} className="embedded-step">
              <h3 className="embedded-step-title">{step.title}</h3>
              <p className="embedded-step-description">{step.description}</p>
              <CodeBlock code={step.code} language={step.language} blockId={step.blockId} />
            </div>
          ))}
        </div>

        <div className="embedded-section">
          <h3 className="embedded-step-title">Configuration Options</h3>
          <p className="embedded-step-description">
            Available props for the FormRenderer component:
          </p>
          <table className="embedded-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Type</th>
                <th>Required</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {jsSDKContent.configurationOptions.map((option, index) => (
                <tr key={index}>
                  <td><code>{option.property}</code></td>
                  <td>{option.type}</td>
                  <td>{option.required}</td>
                  <td>{option.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="embedded-info-box">
          <svg className="embedded-info-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
          </svg>
          <p className="embedded-info-text">
            <strong>Note:</strong> {jsSDKContent.note}
          </p>
        </div>
      </>
    );
  };

  const renderAPISDKContent = () => {
    return (
      <>
        <div className="embedded-section">
          <h2 className="embedded-section-title">
            <svg className="embedded-section-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" />
            </svg>
            {apiSDKContent.title}
          </h2>
          <p className="embedded-section-description">
            {apiSDKContent.description}
          </p>

          <div className="embedded-features">
            {apiSDKContent.features.map((feature, index) => (
              <div key={index} className="embedded-feature">
                <svg className="embedded-feature-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="embedded-feature-content">
                  <h4 className="embedded-feature-title">{feature.title}</h4>
                  <p className="embedded-feature-description">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="embedded-section">
          {apiSDKContent.curlExamples.map((example, index) => (
            <div key={index} className="embedded-step">
              <h3 className="embedded-step-title">{example.title}</h3>
              <p className="embedded-step-description">{example.description}</p>
              <CodeBlock code={example.code} language={example.language} blockId={example.blockId} />
            </div>
          ))}
        </div>

        {apiSDKContent.examples.map((example, index) => (
          <div key={index} className="embedded-section">
            <h3 className="embedded-step-title">{example.title}</h3>
            <p className="embedded-step-description">{example.description}</p>
            <CodeBlock code={example.code} language={example.language} blockId={example.blockId} />
          </div>
        ))}

        <div className="embedded-section">
          <h3 className="embedded-step-title">API Endpoints</h3>
          <p className="embedded-step-description">
            Available API endpoints for form operations:
          </p>
          <table className="embedded-table">
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Method</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {apiSDKContent.endpoints.map((endpoint, index) => (
                <tr key={index}>
                  <td><code>{endpoint.endpoint}</code></td>
                  <td>{endpoint.method}</td>
                  <td>{endpoint.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="embedded-info-box">
          <svg className="embedded-info-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
          </svg>
          <p className="embedded-info-text">
            <strong>Authentication:</strong> {apiSDKContent.note}
          </p>
        </div>
      </>
    );
  };

  const renderIframeContent = () => {
    return (
      <>
        <div className="embedded-section">
          <h2 className="embedded-section-title">
            <svg className="embedded-section-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125z" />
            </svg>
            {iframeContent.title}
          </h2>
          <p className="embedded-section-description">
            {iframeContent.description}
          </p>

          <div className="embedded-features">
            {iframeContent.features.map((feature, index) => (
              <div key={index} className="embedded-feature">
                <svg className="embedded-feature-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="embedded-feature-content">
                  <h4 className="embedded-feature-title">{feature.title}</h4>
                  <p className="embedded-feature-description">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="embedded-section">
          {iframeContent.steps.map((step, index) => (
            <div key={index} className="embedded-step">
              <h3 className="embedded-step-title">{step.title}</h3>
              <p className="embedded-step-description">{step.description}</p>
              <CodeBlock code={step.code} language={step.language} blockId={step.blockId} />
            </div>
          ))}
        </div>

        <div className="embedded-section">
          <h3 className="embedded-step-title">Key Benefits</h3>
          <p className="embedded-step-description">
            Why choose iframe integration:
          </p>
          <div className="embedded-features">
            {iframeContent.benefits.map((benefit, index) => (
              <div key={index} className="embedded-feature">
                <svg className="embedded-feature-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                </svg>
                <div className="embedded-feature-content">
                  <h4 className="embedded-feature-title">{benefit.benefit}</h4>
                  <p className="embedded-feature-description">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="embedded-section">
          <h3 className="embedded-step-title">iframe Attributes</h3>
          <p className="embedded-step-description">
            Common attributes for iframe customization:
          </p>
          <table className="embedded-table">
            <thead>
              <tr>
                <th>Attribute</th>
                <th>Description</th>
                <th>Required</th>
                <th>Default</th>
              </tr>
            </thead>
            <tbody>
              {iframeContent.iframeAttributes.map((attr, index) => (
                <tr key={index}>
                  <td><code>{attr.attribute}</code></td>
                  <td>{attr.description}</td>
                  <td>{attr.required ? 'Yes' : 'No'}</td>
                  <td>{attr.default}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="embedded-info-box">
          <svg className="embedded-info-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
          </svg>
          <p className="embedded-info-text">
            <strong>Note:</strong> {iframeContent.note}
          </p>
        </div>
      </>
    );
  };

  // Left Sidebar Component
  const leftSidebar = {
    component: (
      <div className="embedded-sidebar">
        <div className="embedded-sidebar-header">
          <h2 className="embedded-sidebar-title">Integration SDKs</h2>
        </div>

        <nav className="embedded-nav">
          <button
            className={`embedded-nav-item ${activeSDK === 'js' ? 'active' : ''}`}
            onClick={() => setActiveSDK('js')}
          >
            <svg className="embedded-nav-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
            </svg>
            <span>JS SDK</span>
          </button>

          <button
            className={`embedded-nav-item ${activeSDK === 'api' ? 'active' : ''}`}
            onClick={() => setActiveSDK('api')}
          >
            <svg className="embedded-nav-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" />
            </svg>
            <span>API SDK</span>
          </button>

          <button
            className={`embedded-nav-item ${activeSDK === 'iframe' ? 'active' : ''}`}
            onClick={() => setActiveSDK('iframe')}
          >
            <svg className="embedded-nav-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125z" />
            </svg>
            <span>iframe</span>
          </button>
        </nav>
      </div>
    ),
  };

  // Main Content Component
  const content = {
    component: (
      <div className="embedded-main">
        <div className="embedded-header">
          <h1 className="embedded-title">
            {activeSDK === 'js' && 'JavaScript SDK'}
            {activeSDK === 'api' && 'REST API'}
            {activeSDK === 'iframe' && 'iframe Integration'}
          </h1>
          <p className="embedded-description">
            {activeSDK === 'js' && 'Integrate forms into your web applications with our JavaScript SDK'}
            {activeSDK === 'api' && 'Integrate forms using our RESTful API for any platform or language'}
            {activeSDK === 'iframe' && 'Embed forms directly into any HTML page using simple iframes'}
          </p>
        </div>

        {activeSDK === 'js' && renderJSSDKContent()}
        {activeSDK === 'api' && renderAPISDKContent()}
        {activeSDK === 'iframe' && renderIframeContent()}
      </div>
    ),
  };

  return (
    <div className="embedded-layout">
      <PageLayout type="edit" leftSidebar={leftSidebar} content={content} noSideNav={true} />
    </div>
  );
};

export default Embedded;


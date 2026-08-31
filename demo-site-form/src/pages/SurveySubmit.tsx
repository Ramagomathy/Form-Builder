import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import './ContentPages.css';
import './FormPages.css';

const SurveySubmit = () => {
  const navigate = useNavigate();

  const handleBackToSurvey = () => {
    navigate('/survey');
  };

  return (
    <div className="page-container">
      <Card>
        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
          <div style={{ 
            fontSize: '4rem', 
            marginBottom: '1.5rem',
            color: '#10b981'
          }}>
            ✓
          </div>
          <h2 style={{ 
            fontSize: '2rem', 
            marginBottom: '1rem',
            color: '#1f2937'
          }}>
            Survey Submitted Successfully!
          </h2>
          <p style={{ 
            fontSize: '1.125rem', 
            color: '#6b7280',
            marginBottom: '2rem',
            lineHeight: '1.6'
          }}>
            Thank you for taking the time to share your feedback! Your input helps us improve our services and website experience.
          </p>
          <button
            onClick={handleBackToSurvey}
            className="form-button"
            style={{
              padding: '0.75rem 2rem',
              fontSize: '1rem',
              backgroundColor: '#117ACA',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0e63a3'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#117ACA'}
          >
            Submit Another Survey
          </button>
        </div>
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

export default SurveySubmit;


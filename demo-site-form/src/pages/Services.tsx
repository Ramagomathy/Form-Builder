import { Link } from 'react-router-dom';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useSiteContent } from '../hooks/useSiteContent';
import './ContentPages.css';

const Services = () => {
  const { data: content, loading, error, refetch } = useSiteContent('services');
  const { services } = content;

  if (loading) {
    return (
      <div className="page-container">
        <LoadingSpinner size="large" message="Loading services..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <ErrorMessage
          message="Failed to load services. Please try again."
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-hero">
        <h1>Our Services</h1>
        <p>Comprehensive banking solutions tailored to your needs</p>
      </div>

      <div className="services-detail-grid">
        {services && services.map((service) => (
          <Card key={service.uid} className="service-detail-card">
            <div className="service-detail-header">
              <div 
                className="service-detail-icon" 
                style={{ backgroundColor: service.color }}
              >
                {service.icon_type === 'balance' && (
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="5" width="18" height="14" rx="2" stroke="white" strokeWidth="2"/>
                    <path d="M3 10H21" stroke="white" strokeWidth="2"/>
                    <circle cx="7" cy="14" r="1" fill="white"/>
                  </svg>
                )}
                {service.icon_type === 'loan' && (
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2" fill="none"/>
                    <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2"/>
                    <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2"/>
                  </svg>
                )}
                {service.icon_type === 'transfer' && (
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path d="M7 17L17 7M17 7H7M17 7V17" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                )}
                {(service.icon_type === 'account' || service.icon_type === 'card') && (
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path d="M12 5V19M5 12H19" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                    <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2"/>
                  </svg>
                )}
              </div>
              <div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
            </div>
            
            <div className="features-checklist">
              <h4>Features:</h4>
              <ul>
                {service.features.map((feature, index) => (
                  <li key={index}>
                    <span className="check-icon">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <Link to={service.link} className="btn btn-primary">
              Get Started →
            </Link>
          </Card>
        ))}
      </div>

      <Card className="cta-card">
        <h2>Need Help Choosing?</h2>
        <p className="lead-text">
          Our banking experts are here to help you find the right solution for your financial needs.
        </p>
        <div className="cta-actions">
          <Link to="/contact" className="btn btn-primary">Contact Us</Link>
          <a href="tel:1-800-242-7300" className="btn btn-secondary">Call Now</a>
        </div>
      </Card>
    </div>
  );
};

export default Services;


import { Link } from 'react-router-dom';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useSiteContent } from '../hooks/useSiteContent';
import './Home.css';

const Home = () => {
  const { data: content, loading: isLoading, error: hasError, refetch } = useSiteContent('home');
  const { services, features } = content;

  const renderServiceIcon = (icon: string, color: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      balance: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="white" strokeWidth="2"/>
          <path d="M3 10H21" stroke="white" strokeWidth="2"/>
          <circle cx="7" cy="14" r="1" fill="white"/>
        </svg>
      ),
      loan: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2" fill="none"/>
          <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2"/>
          <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2"/>
        </svg>
      ),
      transfer: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <path d="M7 17L17 7M17 7H7M17 7V17" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      ),
      account: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <path d="M12 5V19M5 12H19" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2"/>
        </svg>
      )
    };

    return (
      <div className="service-icon" style={{backgroundColor: color}}>
        {iconMap[icon]}
      </div>
    );
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="page-container">
        <LoadingSpinner size="large" message="Loading content..." />
      </div>
    );
  }

  // Show error state
  if (hasError) {
    return (
      <div className="page-container">
        <ErrorMessage
          message="Failed to load homepage content. Please try again."
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="hero-section">
        <h1>Welcome to Chase Bank</h1>
        <p>Your trusted financial partner for all your banking needs</p>
      </div>

      {services && services.length > 0 && (
      <div className="services-grid">
        {services.map((service) => (
            <Link key={service.uid} to={service.link} className="service-card">
              {renderServiceIcon(service.icon_type, service.color)}
            <h3>{service.title}</h3>
            <p>{service.description}</p>
          </Link>
        ))}
      </div>
      )}

      {features && features.length > 0 && (
      <Card className="features-card">
        <h2>Why Choose Chase Bank?</h2>
        <div className="features-list">
          {features.slice(0, 4).map((feature) => (
              <div key={feature.uid} className="feature-item">
              <span className="feature-icon">{feature.icon}</span>
              <div>
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
      )}
    </div>
  );
};

export default Home;


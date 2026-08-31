import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useSiteContent } from '../hooks/useSiteContent';
import './ContentPages.css';

const About = () => {
  const { data: content, loading: isLoading, error: hasError, refetch } = useSiteContent('about');
  const { companyInfo, teamMembers } = content;

  if (isLoading) {
    return (
      <div className="page-container">
        <LoadingSpinner size="large" message="Loading company information..." />
      </div>
    );
  }

  if (hasError || !companyInfo) {
    return (
      <div className="page-container">
        <ErrorMessage
          message="Failed to load company information. Please try again."
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-hero">
        <h1>About Chase Bank</h1>
        <p>{companyInfo.tagline}</p>
      </div>

      <Card>
        <h2>Our Story</h2>
        <p className="lead-text">{companyInfo.description}</p>
        
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-value">{companyInfo.founded}</div>
            <div className="stat-label">Founded</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{companyInfo.employees}</div>
            <div className="stat-label">Employees</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{companyInfo.customers}</div>
            <div className="stat-label">Customers</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{companyInfo.headquarters}</div>
            <div className="stat-label">Headquarters</div>
          </div>
        </div>
      </Card>

      {teamMembers && teamMembers.length > 0 && (
        <>
      <div className="section-title">
        <h2>Our Leadership Team</h2>
        <p>Meet the experts guiding Chase Bank's vision and growth</p>
      </div>

      <div className="team-grid">
        {teamMembers.map((member) => (
              <Card key={member.uid} className="team-card">
                <img 
                  src={member.photo?.url || 'https://i.pravatar.cc/150'} 
                  alt={member.name} 
                  className="team-photo" 
                />
            <h3>{member.name}</h3>
            <p className="team-position">{member.position}</p>
            <p className="team-bio">{member.bio}</p>
          </Card>
        ))}
      </div>
        </>
      )}

      <Card className="mission-card">
        <h2>Our Mission</h2>
        <p className="lead-text">
          To be the most respected financial services firm in the world, serving the most sophisticated clients with unmatched products and services.
        </p>
        <div className="values-list">
          <div className="value-item">
            <h4>🎯 Customer First</h4>
            <p>We put our customers at the heart of everything we do</p>
          </div>
          <div className="value-item">
            <h4>🔒 Security</h4>
            <p>Your trust and security are our top priorities</p>
          </div>
          <div className="value-item">
            <h4>💡 Innovation</h4>
            <p>Constantly improving our services through technology</p>
          </div>
          <div className="value-item">
            <h4>🤝 Integrity</h4>
            <p>Operating with honesty and transparency</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default About;


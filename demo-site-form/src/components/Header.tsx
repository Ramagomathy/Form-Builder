import { Link } from 'react-router-dom';
import './Header.css';

const Header = () => {
  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <svg width="40" height="40" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="4" fill="#117ACA"/>
            <path d="M10 20L15 15L20 20L25 13L30 18" stroke="white" strokeWidth="2" fill="none"/>
            <rect x="9" y="25" width="3" height="6" fill="white"/>
            <rect x="15" y="22" width="3" height="9" fill="white"/>
            <rect x="21" y="20" width="3" height="11" fill="white"/>
            <rect x="27" y="23" width="3" height="8" fill="white"/>
          </svg>
          <span className="logo-text">Chase Bank</span>
        </Link>
        
        <nav className="nav">
          <Link to="/services" className="nav-link">Services</Link>
          <Link to="/about" className="nav-link">About</Link>
          <Link to="/contact" className="nav-link">Contact</Link>
          <Link to="/survey" className="nav-link">Survey</Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;


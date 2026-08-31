import React from 'react';
import CSLogoPreloader from '../assets/CSLogoPreloader.gif';
import './CSLoader.css';

interface CSLoaderProps {
  size?: 'small' | 'medium' | 'large';
  message?: string;
  fullHeight?: boolean;
}

const CSLoader: React.FC<CSLoaderProps> = ({ 
  size = 'medium', 
  message,
  fullHeight = false 
}) => {
  const sizeMap = {
    small: '40px',
    medium: '60px',
    large: '100px',
  };

  return (
    <div className={`cs-loader-container ${fullHeight ? 'cs-loader-full-height' : ''}`}>
      <img 
        src={CSLogoPreloader} 
        alt="Loading..." 
        className="cs-loader-image"
        style={{ width: sizeMap[size], height: sizeMap[size] }}
      />
      {message && <p className="cs-loader-message">{message}</p>}
    </div>
  );
};

export default CSLoader;


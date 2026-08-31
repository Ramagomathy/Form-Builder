import { Icon } from "@/components/ui";
import React, { useState } from "react";
import "./FormEntryCard.css";

interface FormEntryCardProps {
  icon?: React.ReactNode | string;
  title: string;
  description?: string;
  onClick?: () => void;
  updated_at?: string;
  created_at?: string;
  status?: 'draft' | 'published' | 'archived';
  type?: 'single' | 'multiple';
  pageCount?: number;
  created_by?: string;  
}

const FormEntryCard: React.FC<FormEntryCardProps> = ({
  title,
  onClick,
  updated_at,
  created_at,
  status = 'draft',
  type,
  pageCount = 0,
  created_by,
}) => {
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Recently';
    
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: '2-digit' 
    };
    return date.toLocaleDateString('en-US', options);
  };

  return (
    <div className="form-entry-card" onClick={onClick}>
      <div className="form-card-header">
        <h3 className="form-card-title">{title}</h3>
      </div>

      <div className="form-card-stats">
        <div className="stat-item">
          <div className="stat-number page-type-number">
            {type === 'multiple' ? (
              <>
                <span className="page-type-line" style={{ fontSize: '14px', color: '#717171' }}>Multi</span>
                <span className="page-type-line" style={{ fontSize: '14px', color: '#717171'  }}>Page</span>
              </>
            ) : (
              <>
                <span className="page-type-line" style={{ fontSize: '14px', color: '#717171' }}>Single</span>
                <span className="page-type-line" style={{ fontSize: '14px', color: '#717171' }}>Page</span>
              </>
            )}
          </div>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <div className="stat-number">{pageCount}</div>
          <div className="stat-label">{pageCount === 1 ? 'Page' : 'Pages'}</div>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <div className="stat-number">
            {status === 'published' ? (
              <Icon icon="PublishIcon" size="small" version="v2" />
            ) : status === 'archived' ? (
              <Icon icon="Archive" size="small" version="v2" style={{ color: '#9e9e9e' }} />
            ) : (
              <Icon icon="Edit" size="small" version="v2" style={{ color: '#ff9800' }} />
            )}
          </div>
          <div className="stat-label">{status.charAt(0).toUpperCase() + status.slice(1)}</div>
        </div>
      </div>

      <div className="form-card-footer">
        <div className="footer-item">
          <Icon icon="User" size="tiny" version="v2" />
          <span>{created_by}</span>
        </div>
        <div className="footer-item">
          <Icon icon="Calendar" size="tiny" version="v2" />
          <span>{formatDate(updated_at || created_at)}</span>
        </div>
      </div>
    </div>
  );
};

export default FormEntryCard;

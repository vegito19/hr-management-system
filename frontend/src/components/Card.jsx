/**
 * Card Component
 * Container component with consistent styling
 */
import React from 'react';
import './Card.css';

const Card = ({ children, title, actions, className = '', ...props }) => {
  return (
    <div className={`card ${className}`} {...props}>
      {(title || actions) && (
        <div className="card-header">
          {title && <h3 className="card-title">{title}</h3>}
          {actions && <div className="card-actions">{actions}</div>}
        </div>
      )}
      <div className="card-body">{children}</div>
    </div>
  );
};

export default Card;

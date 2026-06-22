import React from 'react';

export default function Card({ title, actions, children, className = '', ...props }) {
  return (
    <div className={`card-container ${className}`} {...props}>
      {(title || actions) && (
        <div className="flex items-center justify-between mb-4">
          {title && <h3 className="card-title font-semibold">{title}</h3>}
          {actions && <div className="card-actions">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

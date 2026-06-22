import React from 'react';

export default function Badge({ variant = 'primary', children, className = '' }) {
  return (
    <span className={`badge ${variant} ${className}`}>
      <span className="badge-dot" />
      {children}
    </span>
  );
}

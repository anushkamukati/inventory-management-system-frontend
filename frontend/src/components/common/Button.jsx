import React from 'react';

export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  type = 'button', 
  disabled = false, 
  className = '', 
  onClick,
  ...props 
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`btn btn-${variant} btn-${size} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}

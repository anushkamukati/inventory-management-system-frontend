import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  placeholder = ' ',
  className = '',
  required = false,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`floating-form-group ${className}`}>
      <div className="input-password-wrap">
        <input
          id={id}
          type={inputType}
          placeholder={placeholder}
          className={`floating-input ${error ? 'error' : ''}`}
          value={value}
          onChange={onChange}
          required={required}
          {...props}
        />
        {label && (
          <label htmlFor={id} className="floating-label">
            {label} {required && <span className="text-danger">*</span>}
          </label>
        )}
        {isPassword && (
          <button
            type="button"
            className="password-toggle-btn"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex="-1"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}

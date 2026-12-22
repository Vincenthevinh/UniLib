import React, { useId } from 'react';

export function Input({
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = '',
  required = false,
  id,
  className = '',
  ...rest
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="ui-field">
      {label && (
        <label htmlFor={inputId} className="ui-label">
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        className={`ui-control${className ? ` ${className}` : ''}`}
        {...rest}
      />
      {error && (
        <span id={errorId} role="alert" className="ui-error-text">
          {error}
        </span>
      )}
    </div>
  );
}

import React, { forwardRef } from 'react';

export const Button = forwardRef(function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  onClick,
  ...rest
}, ref) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      ref={ref}
      className={`ui-btn ui-btn--${variant} ui-btn--${size}`}
      {...rest}
    >
      {children}
    </button>
  );
});

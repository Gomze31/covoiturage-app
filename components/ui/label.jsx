import React from 'react';

export const Label = ({ children, className = '', htmlFor, ...props }) => {
  return (
    <label
      htmlFor={htmlFor}
      className={`block text-sm font-medium text-gray-100 mb-2 ${className}`}
      {...props}
    >
      {children}
    </label>
  );
};

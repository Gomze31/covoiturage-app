import React from 'react';

export const Badge = ({ children, variant = 'default', className = '', ...props }) => {
  const variants = {
    default: 'bg-accent-50 text-accent-700 border-accent-100',
    success: 'bg-green-700/15 text-green-300 border-green-700/20',
    warning: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20',
    danger: 'bg-red-600/15 text-red-300 border-red-600/20'
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

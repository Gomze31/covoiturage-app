import React from 'react';

export const Button = React.forwardRef(({ children, onClick, variant = 'default', size = 'default', className = '', asChild = false, disabled = false, ...props }, ref) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-2xl font-semibold transition-transform duration-200 transform-gpu focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed shadow-sm';
  
  const variants = {
    default: 'bg-gradient-to-r from-accent-500 to-primary-500 text-white hover:scale-105 focus:ring-accent-500/30',
    outline: 'bg-transparent border border-accent-500 text-accent-500 hover:bg-accent-50 focus:ring-accent-500/20',
    ghost: 'bg-transparent text-gray-200 hover:bg-white/3 focus:ring-gray-200/10',
    destructive: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/20'
  };

  const sizes = {
    default: 'px-5 py-2.5 text-sm',
    sm: 'px-3 py-1.5 text-xs',
    lg: 'px-6 py-3 text-base',
    icon: 'p-2'
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      className: `${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`,
      ref,
      disabled,
      ...props
    });
  }

  return (
    <button 
      ref={ref}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

Button.displayName = 'Button';

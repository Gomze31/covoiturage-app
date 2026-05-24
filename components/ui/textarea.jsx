import React from 'react';

export const Textarea = ({ className = '', ...props }) => {
  return (
    <textarea
      className={`w-full px-4 py-3 bg-[rgba(255,255,255,0.02)] border border-white/6 rounded-lg text-white placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-accent-500/10 focus:border-transparent resize-none ${className}`}
      {...props}
    />
  );
};

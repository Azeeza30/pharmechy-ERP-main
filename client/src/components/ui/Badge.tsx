import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'error' | 'success' | 'warning' | 'outline' | 'default';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    primary: 'bg-primary-container text-on-primary-container',
    secondary: 'bg-secondary-container text-on-secondary-container',
    error: 'bg-error-container text-on-error-container',
    success: 'bg-[#b8f5d0] text-[#0a4724]', // Custom green
    warning: 'bg-[#ffedb5] text-[#5c4900]', // Custom amber
    outline: 'border border-outline text-on-surface',
    default: 'bg-surface-variant text-on-surface-variant',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

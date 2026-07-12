import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'available' | 'allocated' | 'reserved' | 'maintenance' | 'lost' | 'disposed' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'neutral', className = '', ...props }) => {
  const styles = {
    // Specific Asset Lifecycle States
    available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    allocated: 'bg-blue-50 text-[#345D8C] border-blue-100',
    reserved: 'bg-brand-primary-bgSoft text-brand-primary border-brand-primary-bgLight',
    maintenance: 'bg-amber-50 text-amber-700 border-amber-200',
    lost: 'bg-red-50 text-red-700 border-red-200',
    disposed: 'bg-brand-secondary-bg text-brand-secondary border-brand-secondary-light',
    
    // Generic Utilities
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-brand-primary-bgSoft text-brand-primary border-brand-primary-bgLight',
    neutral: 'bg-brand-secondary-bg text-brand-secondary border-brand-secondary-light',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-enterprise text-xs font-medium border ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

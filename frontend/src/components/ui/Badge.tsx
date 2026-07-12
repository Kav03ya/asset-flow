import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'available' | 'allocated' | 'reserved' | 'maintenance' | 'lost' | 'disposed' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'neutral', className = '', ...props }) => {
  const styles = {
    // Specific Asset Lifecycle States
    available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    allocated: 'bg-blue-50 text-blue-700 border-blue-200',
    reserved: 'bg-purple-50 text-purple-700 border-purple-200',
    maintenance: 'bg-orange-50 text-orange-700 border-orange-200',
    lost: 'bg-red-50 text-red-700 border-red-200',
    disposed: 'bg-slate-100 text-slate-600 border-slate-300',
    
    // Generic Utilities
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-blue-50 text-blue-700 border-blue-200',
    neutral: 'bg-slate-50 text-slate-600 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[variant]} ${className}`}
      {...props}
    >
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current" />
      {children}
    </span>
  );
};

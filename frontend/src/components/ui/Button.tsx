import React, { ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyle = 'inline-flex items-center justify-center font-medium transition-all duration-100 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none active:scale-[0.98] rounded-lg';
  
  const variants = {
    primary: 'bg-brand-primary hover:bg-blue-700 active:bg-blue-800 text-white focus:ring-brand-primary border border-transparent shadow-sm',
    secondary: 'bg-white hover:bg-slate-50 active:bg-slate-100 text-brand-text-primary border border-brand-border focus:ring-slate-400 shadow-sm',
    danger: 'bg-brand-danger hover:bg-red-700 active:bg-red-800 text-white focus:ring-brand-danger border border-transparent shadow-sm',
    outline: 'bg-transparent border border-brand-border text-brand-text-primary hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 focus:ring-slate-400',
    ghost: 'bg-transparent text-brand-text-secondary hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200 focus:ring-slate-400',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs font-semibold',
    md: 'px-4 py-2 text-sm font-semibold',
    lg: 'px-5 py-2.5 text-base font-semibold',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin shrink-0" />}
      {children}
    </button>
  );
};

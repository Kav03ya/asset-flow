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
  const baseStyle = 'inline-flex items-center justify-center font-medium transition-all duration-100 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none active:scale-[0.98] rounded-enterprise';
  
  const variants = {
    primary: 'bg-brand-primary hover:bg-brand-primary-light active:bg-brand-primary-dark text-white focus:ring-brand-primary border border-transparent shadow-soft',
    secondary: 'bg-white hover:bg-brand-secondary-bg active:bg-brand-secondary-light/30 text-brand-secondary-dark border border-brand-secondary-light focus:ring-brand-secondary-medium shadow-soft',
    danger: 'bg-brand-danger hover:bg-red-600 active:bg-red-700 text-white focus:ring-brand-danger border border-transparent shadow-soft',
    outline: 'bg-transparent border border-brand-secondary-light text-brand-text-primary hover:bg-brand-secondary-bg active:bg-brand-secondary-light/20 focus:ring-brand-secondary-medium',
    ghost: 'bg-transparent text-brand-text-secondary hover:bg-brand-secondary-bg hover:text-brand-primary-dark active:bg-brand-secondary-light/20 focus:ring-brand-secondary-medium',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs font-medium',
    md: 'px-4 py-2 text-sm font-medium',
    lg: 'px-5 py-2.5 text-base font-medium',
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

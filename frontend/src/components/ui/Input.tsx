import React, { forwardRef, InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = '', type = 'text', ...props }, ref) => {
    return (
      <div className="flex flex-col space-y-1.5 w-full">
        {label && (
          <label className="text-sm font-medium text-brand-text-primary">
            {label}
          </label>
        )}
        <input
          ref={ref}
          type={type}
          className={`flex h-10 w-full rounded-enterprise border border-brand-border bg-white px-3 py-2 text-sm text-brand-text-primary transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary disabled:cursor-not-allowed disabled:opacity-50 ${
            error ? 'border-brand-danger focus:border-brand-danger focus:ring-brand-danger' : ''
          } ${className}`}
          {...props}
        />
        {error && (
          <p className="text-xs text-brand-danger font-medium">{error}</p>
        )}
        {!error && helperText && (
          <p className="text-xs text-brand-text-secondary">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

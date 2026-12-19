import React from 'react';

interface PillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'warning' | 'ghost' | 'outlined';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<NonNullable<PillButtonProps['variant']>, string> = {
  primary:
    'bg-spotify-green text-black hover:bg-opacity-90 font-bold shadow-green-glow hover:shadow-green-glow',
  secondary:
    'bg-elevated text-text-primary hover:bg-card border border-border-dark',
  danger:
    'bg-negative-red text-white hover:bg-opacity-80 font-bold',
  warning:
    'bg-warning-orange text-black hover:bg-opacity-80 font-bold',
  ghost:
    'bg-transparent text-text-secondary hover:text-text-primary hover:bg-elevated',
  outlined:
    'bg-transparent text-text-primary border border-border-light hover:border-text-secondary',
};

const sizeClasses: Record<NonNullable<PillButtonProps['size']>, string> = {
  sm: 'px-4 py-1.5 text-xs tracking-widest',
  md: 'px-6 py-2.5 text-sm tracking-wider',
  lg: 'px-10 py-3.5 text-base tracking-widest',
};

export const PillButton: React.FC<PillButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  isLoading = false,
  children,
  className = '',
  disabled,
  ...props
}) => {
  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      className={[
        'rounded-pill font-bold uppercase transition-all duration-150 inline-flex items-center justify-center gap-2 select-none',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className,
      ].join(' ')}
    >
      {isLoading ? (
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        children
      )}
    </button>
  );
};

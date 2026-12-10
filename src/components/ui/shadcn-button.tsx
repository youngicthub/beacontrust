import { Link } from 'react-router-dom';
import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { cn } from '@/lib/utils';

export type Variant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'destructive'
  | 'outline'
  | 'link';
export type Size = 'default' | 'sm' | 'md' | 'lg' | 'icon' | 'xs';

interface BaseProps {
  variant?: Variant;
  size?: Size;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
}

const variantClasses: Record<Variant, string> = {
  default: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm',
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm',
  secondary: 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700',
  ghost: 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
  danger: 'bg-danger-500 text-white hover:bg-danger-600 shadow-sm',
  destructive: 'bg-danger-500 text-white hover:bg-danger-600 shadow-sm',
  outline: 'border border-brand-600 text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30',
  link: 'text-brand-600 underline-offset-4 hover:underline',
};

const sizeClasses: Record<Size, string> = {
  default: 'h-10 px-4 py-2 rounded-lg gap-2',
  sm: 'h-9 px-3.5 text-sm rounded-lg gap-1.5',
  md: 'h-11 px-5 text-sm rounded-xl gap-2',
  lg: 'h-12 px-6 text-base rounded-xl gap-2',
  icon: 'h-10 w-10 rounded-lg',
  xs: 'h-8 px-2 text-xs rounded-md gap-1',
};

export interface ButtonProps extends BaseProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  to?: string;
  children?: ReactNode;
}

export function buttonVariants({
  variant = 'default',
  size = 'default',
}: Pick<BaseProps, 'variant' | 'size'> = {}) {
  return cn(
    'inline-flex items-center justify-center font-semibold transition-all focus:outline-none focus:ring-4 focus:ring-brand-500/15 disabled:opacity-60 disabled:pointer-events-none',
    variantClasses[variant],
    sizeClasses[size],
  );
}

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = 'md',
      leftIcon,
      rightIcon,
      loading,
      fullWidth,
      children,
      className,
      to,
      disabled,
      ...props
    },
    ref,
  ) {
    const classes = cn(
      buttonVariants({ variant, size }),
      'active:scale-[0.98]',
      fullWidth && 'w-full',
      className,
    );

    if (to) {
      return (
        <Link to={to} ref={ref as Ref<HTMLAnchorElement>} className={classes}>
          {leftIcon}
          {children}
          {rightIcon}
        </Link>
      );
    }

    return (
      <button
        ref={ref as Ref<HTMLButtonElement>}
        className={classes}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          leftIcon
        )}
        {children}
        {rightIcon}
      </button>
    );
  },
);

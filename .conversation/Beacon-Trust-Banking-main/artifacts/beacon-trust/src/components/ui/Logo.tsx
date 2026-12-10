import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  variant?: 'full' | 'mark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: { mark: 'h-7 w-7', text: 'text-base', icon: 16 },
  md: { mark: 'h-9 w-9', text: 'text-lg', icon: 20 },
  lg: { mark: 'h-12 w-12', text: 'text-2xl', icon: 26 },
};

export function Logo({ className, variant = 'full', size = 'md' }: LogoProps) {
  const s = sizes[size];
  return (
    <Link to="/" className={cn('inline-flex items-center gap-2.5 font-display font-bold', className)}>
      <span
        className={cn(
          'flex items-center justify-center rounded-xl bg-brand-gradient text-white shadow-md',
          s.mark
        )}
      >
        <svg width={s.icon} height={s.icon} viewBox="0 0 24 24" fill="none">
          <path d="M12 2L4 6v2h16V6l-8-4z" fill="white" />
          <rect x="5" y="9" width="2" height="7" fill="white" />
          <rect x="9" y="9" width="2" height="7" fill="white" />
          <rect x="13" y="9" width="2" height="7" fill="white" />
          <rect x="17" y="9" width="2" height="7" fill="white" />
          <rect x="3" y="17.5" width="18" height="2" fill="white" />
        </svg>
      </span>
      {variant !== 'mark' && (
        <span className={cn(s.text, 'leading-none tracking-tight')}>
          <span className={variant === 'light' ? 'text-white' : 'text-slate-900 dark:text-white'}>Beacon</span>
          <span className="text-brand-500 ml-1">Trust</span>
        </span>
      )}
    </Link>
  );
}

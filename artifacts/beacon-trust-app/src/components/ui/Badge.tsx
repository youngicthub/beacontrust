import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { CustomerStatus, TxnStatus, IntlStatus, KycStatus, TicketStatus } from '@/types';

type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'brand';

const variantClasses: Record<BadgeVariant, string> = {
  success: 'bg-success-100 text-success-700 dark:bg-success-700/20 dark:text-success-500',
  danger: 'bg-danger-100 text-danger-700 dark:bg-danger-700/20 dark:text-danger-500',
  warning: 'bg-warning-100 text-warning-700 dark:bg-warning-700/20 dark:text-warning-500',
  info: 'bg-brand-100 text-brand-700 dark:bg-brand-700/20 dark:text-brand-400',
  neutral: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  brand: 'bg-brand-600 text-white',
};

export function Badge({ variant = 'neutral', children, className }: { variant?: BadgeVariant; children: ReactNode; className?: string }) {
  return (
    <span className={cn('badge', variantClasses[variant], className)}>
      {children}
    </span>
  );
}

const customerStatusMap: Record<CustomerStatus, { variant: BadgeVariant; label: string }> = {
  pending: { variant: 'warning', label: 'Pending' },
  active: { variant: 'success', label: 'Active' },
  suspended: { variant: 'warning', label: 'Suspended' },
  restricted: { variant: 'info', label: 'Restricted' },
  blocked: { variant: 'danger', label: 'Blocked' },
  closed: { variant: 'neutral', label: 'Closed' },
  rejected: { variant: 'danger', label: 'Rejected' },
};

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  const config = customerStatusMap[status];
  return (
    <Badge variant={config.variant}>
      <span className={cn('h-1.5 w-1.5 rounded-full', {
        'bg-warning-500': config.variant === 'warning',
        'bg-success-500': config.variant === 'success',
        'bg-danger-500': config.variant === 'danger',
        'bg-brand-500': config.variant === 'info',
        'bg-slate-400': config.variant === 'neutral',
      })} />
      {config.label}
    </Badge>
  );
}

const txnStatusMap: Record<TxnStatus, { variant: BadgeVariant; label: string }> = {
  completed: { variant: 'success', label: 'Completed' },
  pending: { variant: 'warning', label: 'Pending' },
  failed: { variant: 'danger', label: 'Failed' },
  reversed: { variant: 'info', label: 'Reversed' },
  cancelled: { variant: 'neutral', label: 'Cancelled' },
};

export function TxnStatusBadge({ status }: { status: TxnStatus }) {
  const config = txnStatusMap[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

const intlStatusMap: Record<IntlStatus, { variant: BadgeVariant; label: string }> = {
  pending: { variant: 'warning', label: 'Pending' },
  approved: { variant: 'success', label: 'Approved' },
  rejected: { variant: 'danger', label: 'Rejected' },
  cancelled: { variant: 'neutral', label: 'Cancelled' },
  reversed: { variant: 'info', label: 'Reversed' },
};

export function IntlStatusBadge({ status }: { status: IntlStatus }) {
  const config = intlStatusMap[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function KycStatusBadge({ status }: { status: KycStatus }) {
  const map: Record<KycStatus, { variant: BadgeVariant; label: string }> = {
    pending: { variant: 'warning', label: 'Pending' },
    approved: { variant: 'success', label: 'Approved' },
    rejected: { variant: 'danger', label: 'Rejected' },
  };
  const config = map[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const map: Record<TicketStatus, { variant: BadgeVariant; label: string }> = {
    open: { variant: 'warning', label: 'Open' },
    answered: { variant: 'info', label: 'Answered' },
    resolved: { variant: 'success', label: 'Resolved' },
    closed: { variant: 'neutral', label: 'Closed' },
  };
  const config = map[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

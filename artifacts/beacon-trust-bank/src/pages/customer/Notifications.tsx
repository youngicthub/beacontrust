import { motion } from 'framer-motion';
import {
  Bell, CheckCheck, CreditCard, ArrowDownLeft, ArrowUpRight, ArrowLeftRight,
  Globe, FileText, Shield, AlertTriangle, Info, Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/AppCard';
import { Button } from '@/components/ui/AppButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonRow } from '@/components/ui/AppSkeleton';
import { useNotifications } from '@/hooks/useNotifications';
import { useToast } from '@/context/ToastContext';
import { timeAgo, cn } from '@/lib/utils';
import type { NotificationType } from '@/types';

const typeIcons: Record<NotificationType, { icon: typeof Bell; color: string }> = {
  credit: { icon: ArrowDownLeft, color: 'bg-success-50 dark:bg-success-700/20 text-success-600' },
  debit: { icon: ArrowUpRight, color: 'bg-danger-50 dark:bg-danger-700/20 text-danger-600' },
  transfer: { icon: ArrowLeftRight, color: 'bg-brand-50 dark:bg-brand-900/30 text-brand-600' },
  intl_transfer: { icon: Globe, color: 'bg-brand-50 dark:bg-brand-900/30 text-brand-600' },
  statement: { icon: FileText, color: 'bg-slate-100 dark:bg-slate-800 text-slate-600' },
  security: { icon: Shield, color: 'bg-warning-50 dark:bg-warning-700/20 text-warning-600' },
  approval: { icon: CheckCheck, color: 'bg-success-50 dark:bg-success-700/20 text-success-600' },
  suspension: { icon: AlertTriangle, color: 'bg-warning-50 dark:bg-warning-700/20 text-warning-600' },
  blocking: { icon: AlertTriangle, color: 'bg-danger-50 dark:bg-danger-700/20 text-danger-600' },
  system: { icon: Info, color: 'bg-slate-100 dark:bg-slate-800 text-slate-600' },
};

export function NotificationsPage() {
  const { notifications, isLoading, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const toast = useToast();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Notifications</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{unreadCount} unread of {notifications.length}</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" leftIcon={<CheckCheck className="h-4 w-4" />} onClick={() => { markAllAsRead.mutate(); toast.success('All marked as read'); }}>
            Mark all as read
          </Button>
        )}
      </div>

      {isLoading ? (
        <Card className="p-5"><div className="space-y-3">{[...Array(5)].map((_, i) => <SkeletonRow key={i} />)}</div></Card>
      ) : notifications.length === 0 ? (
        <Card className="p-8">
          <EmptyState icon={<Bell className="h-6 w-6" />} title="No notifications" description="You will be notified about transactions, transfers, and account updates here." />
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n, i) => {
            const config = typeIcons[n.type] || typeIcons.system;
            const Icon = config.icon;
            return (
              <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Card
                  className={cn('p-4 transition-all cursor-pointer', !n.is_read && 'border-brand-200 dark:border-brand-800 bg-brand-50/30 dark:bg-brand-900/10')}
                  onClick={() => { if (!n.is_read) markAsRead.mutate(n.id); }}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', config.color)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn('text-sm', n.is_read ? 'font-medium text-slate-700 dark:text-slate-200' : 'font-semibold text-slate-900 dark:text-white')}>{n.title}</p>
                        <span className="text-xs text-slate-400 whitespace-nowrap">{timeAgo(n.created_at)}</span>
                      </div>
                      <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{n.message}</p>
                    </div>
                    {!n.is_read && <span className="h-2 w-2 rounded-full bg-brand-500 shrink-0 mt-2" />}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

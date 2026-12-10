import { useState } from 'react';
import { motion } from 'framer-motion';
import { ScrollText, Search, Download, Shield, User, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/AppCard';
import { Button } from '@/components/ui/AppButton';
import { Input, Select } from '@/components/ui/AppInput';
import { SkeletonRow } from '@/components/ui/AppSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAdminAuditLogs } from '@/hooks/useAdminData';
import { useToast } from '@/context/ToastContext';
import { formatDate, formatTime, downloadCSV, cn } from '@/lib/utils';

const actionColors: Record<string, string> = {
  success: 'text-success-600 bg-success-50 dark:bg-success-700/20',
  failed: 'text-danger-600 bg-danger-50 dark:bg-danger-700/20',
};

export function AdminAuditPage() {
  const [search, setSearch] = useState('');
  const [actorType, setActorType] = useState('all');
  const { data: logs = [], isLoading } = useAdminAuditLogs(search);
  const toast = useToast();

  const filtered = logs.filter((l) => actorType === 'all' || l.actor_type === actorType);

  const exportCSV = () => {
    if (filtered.length === 0) { toast.warning('No data', 'No logs to export'); return; }
    const rows = filtered.map((l) => ({
      Date: formatDate(l.created_at, true),
      Actor: l.actor_type,
      Name: l.actor_name || '—',
      Action: l.action,
      Status: l.status,
      IP: l.ip_address || '—',
      Device: l.device_info || '—',
    }));
    downloadCSV('beacon-audit-logs.csv', rows);
    toast.success('Exported', 'Audit logs downloaded as CSV');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Audit Logs</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{filtered.length} log entries</p>
        </div>
        <Button variant="secondary" leftIcon={<Download className="h-4 w-4" />} onClick={exportCSV}>Export CSV</Button>
      </div>

      <div className="grid sm:grid-cols-[1fr_160px] gap-4">
        <Input placeholder="Search by action or actor…" leftIcon={<Search className="h-4 w-4" />} value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select value={actorType} onChange={(e) => setActorType(e.target.value)}>
          <option value="all">All Actors</option>
          <option value="customer">Customers</option>
          <option value="admin">Admins</option>
          <option value="system">System</option>
        </Select>
      </div>

      {isLoading ? (
        <Card className="p-5"><div className="space-y-3">{[...Array(8)].map((_, i) => <SkeletonRow key={i} />)}</div></Card>
      ) : filtered.length === 0 ? (
        <Card className="p-8"><EmptyState icon={<ScrollText className="h-6 w-6" />} title="No audit logs" description="System activity will be logged here." /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-left text-xs text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 font-medium">Actor</th>
                  <th className="py-3 px-4 font-medium">Action</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">IP Address</th>
                  <th className="py-3 px-4 font-medium">Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((l) => (
                  <tr key={l.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {l.actor_type === 'admin' ? <Shield className="h-4 w-4 text-brand-600" /> : l.actor_type === 'customer' ? <User className="h-4 w-4 text-slate-400" /> : <AlertTriangle className="h-4 w-4 text-warning-600" />}
                        <div>
                          <p className="text-slate-900 dark:text-white capitalize">{l.actor_type}</p>
                          <p className="text-xs text-slate-400">{l.actor_name || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs text-slate-700 dark:text-slate-200">{l.action}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={cn('badge', actionColors[l.status] || 'bg-slate-100 text-slate-600 dark:bg-slate-800')}>
                        {l.status === 'success' ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                        {l.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">{l.ip_address || '—'}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      <p>{formatDate(l.created_at)}</p>
                      <p className="text-slate-400">{formatTime(l.created_at)}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

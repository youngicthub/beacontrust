import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  UserCheck, CheckCircle2, XCircle, Eye, Search, CreditCard,
  Briefcase, MapPin, Calendar,
} from 'lucide-react';
import { Card } from '@/components/ui/AppCard';
import { Button } from '@/components/ui/AppButton';
import { Input } from '@/components/ui/AppInput';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Avatar } from '@/components/ui/AppAvatar';
import { CustomerStatusBadge } from '@/components/ui/AppBadge';
import { SkeletonCard } from '@/components/ui/AppSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAdminCustomers, useCustomerDetail } from '@/hooks/useAdminData';
import type { Customer } from '@/types';
import { useToast } from '@/context/ToastContext';
import { bankingApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';

export function AdminApprovalsPage() {
  // Show ALL customers so admin can assign account numbers to any that lack one
  const { data: allCustomers = [], isLoading } = useAdminCustomers(undefined, 'all');
  const toast = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [rejecting, setRejecting] = useState<Customer | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [assigning, setAssigning] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(false);

  // Show customers without an account number (need onboarding)
  const needsAccount = allCustomers.filter(
    (c) => !c.account_number &&
      `${c.first_name} ${c.last_name} ${c.username}`.toLowerCase().includes(search.toLowerCase())
  );

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
  };

  const handleAssign = async (c: Customer) => {
    setLoading(true);
    try {
      const res = await bankingApi.assignAccount(c.id);
      toast.success('Account assigned', `${c.first_name} ${c.last_name} — account number: ${res.account_number}`);
      refresh();
      setAssigning(null);
    } catch (err) {
      toast.error('Failed', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejecting) return;
    setLoading(true);
    try {
      await bankingApi.rejectCustomer(rejecting.id, rejectReason);
      toast.success('Application rejected', `${rejecting.first_name} ${rejecting.last_name}`);
      refresh();
      setRejecting(null);
      setRejectReason('');
    } catch (err) {
      toast.error('Rejection failed', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Account Onboarding</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {needsAccount.length} customer{needsAccount.length !== 1 ? 's' : ''} awaiting account number assignment
        </p>
      </div>

      <Input
        placeholder="Search by name or username…"
        leftIcon={<Search className="h-4 w-4" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : needsAccount.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={<UserCheck className="h-6 w-6" />}
            title="All customers have account numbers"
            description="Every registered customer has been assigned an account number. Use Customer Management to manage existing accounts."
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {needsAccount.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="p-5">
                <div className="flex items-center gap-3">
                  <Avatar firstName={c.first_name} lastName={c.last_name} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{c.first_name} {c.last_name}</p>
                    <p className="text-xs text-slate-500 truncate">@{c.username}</p>
                  </div>
                  <CustomerStatusBadge status={c.status} />
                </div>
                <div className="mt-4 space-y-2 text-xs text-slate-500">
                  <p className="flex items-center gap-2"><Briefcase className="h-3.5 w-3.5" />{c.occupation || 'Not specified'}</p>
                  <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{c.nationality || '—'}</p>
                  <p className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />Registered {formatDate(c.created_at)}</p>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="secondary" size="sm" fullWidth leftIcon={<Eye className="h-3.5 w-3.5" />} onClick={() => setViewing(c)}>
                    Review
                  </Button>
                  <Button variant="primary" size="sm" fullWidth leftIcon={<CreditCard className="h-3.5 w-3.5" />} onClick={() => setAssigning(c)}>
                    Assign Account
                  </Button>
                </div>
                <button
                  onClick={() => setRejecting(c)}
                  className="mt-2 w-full text-xs text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-700/10 py-1.5 rounded-lg transition-colors"
                >
                  Block / reject
                </button>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* View detail modal */}
      <CustomerDetailModal
        customer={viewing}
        onClose={() => setViewing(null)}
        onAssign={() => { setAssigning(viewing); setViewing(null); }}
        onReject={() => { setRejecting(viewing); setViewing(null); }}
      />

      {/* Assign account confirm */}
      <ConfirmDialog
        open={!!assigning}
        onClose={() => setAssigning(null)}
        onConfirm={() => assigning && handleAssign(assigning)}
        title="Assign account number?"
        message={`This will generate a unique account number for ${assigning?.first_name} ${assigning?.last_name} and activate their account so they can use all banking features.`}
        confirmText="Assign & Activate"
        loading={loading}
      />

      {/* Reject modal */}
      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title="Block / Reject" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            You are about to block <strong>{rejecting?.first_name} {rejecting?.last_name}</strong>. The customer will be notified.
          </p>
          <Input
            label="Reason (optional)"
            placeholder="e.g. Incomplete documentation"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <Button variant="danger" fullWidth loading={loading} leftIcon={<XCircle className="h-4 w-4" />} onClick={handleReject}>
            Block Customer
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export function CustomerDetailModal({ customer, onClose, onAssign, onReject }: {
  customer: Customer | null;
  onClose: () => void;
  onAssign?: () => void;
  onReject?: () => void;
}) {
  const { data, isLoading } = useCustomerDetail(customer?.id);

  if (!customer) return null;

  return (
    <Modal open={!!customer} onClose={onClose} title="Customer Details" size="lg">
      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />)}</div>
      ) : data ? (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar firstName={data.customer.first_name} lastName={data.customer.last_name} size="lg" />
            <div>
              <p className="font-semibold text-slate-900 dark:text-white text-lg">{data.customer.first_name} {data.customer.last_name}</p>
              <p className="text-sm text-slate-500">@{data.customer.username}</p>
              <CustomerStatusBadge status={data.customer.status} />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            {[
              ['Phone', data.customer.phone_number || '—'],
              ['Occupation', data.customer.occupation || '—'],
              ['Nationality', data.customer.nationality || '—'],
              ['Address', data.customer.residential_address || '—'],
              ['BVN', data.customer.bvn || '—'],
              ['Account Number', data.customer.account_number || 'Not assigned yet'],
            ].map(([label, value]) => (
              <div key={label} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">{label}</p>
                <p className="font-medium text-slate-900 dark:text-white">{value}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            {onAssign && !data.customer.account_number && (
              <Button variant="primary" fullWidth leftIcon={<CreditCard className="h-4 w-4" />} onClick={onAssign}>
                Assign Account Number
              </Button>
            )}
            {onReject && (
              <Button variant="secondary" fullWidth className="text-danger-600" onClick={onReject}>
                Block / Reject
              </Button>
            )}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

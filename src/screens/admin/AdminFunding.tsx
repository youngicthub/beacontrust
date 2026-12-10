import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Search, DollarSign, Wallet, TrendingUp, Gift, RefreshCw, CheckCircle2,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/AppButton';
import { Input, Select } from '@/components/ui/AppInput';
import { Avatar } from '@/components/ui/Avatar';
import { CustomerStatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAdminCustomers } from '@/hooks/useAdminData';
import { useToast } from '@/context/ToastContext';
import { bankingApi } from '@/lib/api';
import { api } from '@/lib/apiClient';
import { formatCurrency, cn, toApiDateTime } from '@/lib/utils';
import type { Customer, Account } from '@/types';

const schema = z.object({
  amount: z.string().min(1, 'Enter amount').refine((v) => Number(v) > 0, 'Amount must be positive'),
  category: z.string().min(1, 'Select category'),
  narration: z.string().min(1, 'Enter narration'),
  reference: z.string().optional(),
  effectiveAt: z.string().optional(),
  amendmentReason: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const categories = [
  { value: 'deposit', label: 'Cash Deposit', icon: Wallet, color: 'bg-brand-50 dark:bg-brand-900/30 text-brand-600' },
  { value: 'transfer', label: 'Bank Transfer', icon: DollarSign, color: 'bg-success-50 dark:bg-success-700/20 text-success-600' },
  { value: 'salary', label: 'Salary', icon: TrendingUp, color: 'bg-success-50 dark:bg-success-700/20 text-success-600' },
  { value: 'bonus', label: 'Bonus', icon: Gift, color: 'bg-warning-50 dark:bg-warning-700/20 text-warning-600' },
  { value: 'adjustment', label: 'Adjustment', icon: RefreshCw, color: 'bg-slate-100 dark:bg-slate-800 text-slate-600' },
];

export function AdminFundingPage() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(false);
  const { data: customers = [] } = useAdminCustomers(search, 'active');
  const toast = useToast();
  const queryClient = useQueryClient();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { category: 'deposit' },
  });

  // Pre-select customer from query param
  useEffect(() => {
    const custId = params.get('customer');
    if (custId && customers.length > 0) {
      const c = customers.find((c) => c.id === custId);
      if (c) handleSelect(c);
    }
  }, [params, customers]);

  const handleSelect = async (c: Customer) => {
    setSelected(c);
    const acc = await api.get<Account | null>(`/admin/customers/${c.id}/account`).catch(() => null);
    setAccount(acc);
    reset({ category: 'deposit', amount: '', narration: '', reference: '' });
  };

  const onSubmit = async (data: FormData) => {
    if (!selected) return;
    setLoading(true);
    try {
      const ref = data.reference || `FND-${Date.now()}`;
      await bankingApi.fundAccount(selected.id, Number(data.amount), data.category, data.narration, ref, toApiDateTime(data.effectiveAt), data.amendmentReason || undefined);
      toast.success('Account funded', `${formatCurrency(Number(data.amount))} credited to ${selected.first_name}`);
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      queryClient.invalidateQueries({ queryKey: ['admin-transactions'] });
      // Refresh account balance
      const acc = await api.get<Account | null>(`/admin/customers/${selected.id}/account`).catch(() => null);
      setAccount(acc);
      reset({ category: data.category, amount: '', narration: '', reference: '', effectiveAt: '', amendmentReason: '' });
    } catch (err) {
      toast.error('Funding failed', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Fund Customer Account</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Credit a customer's account instantly</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Customer search */}
        <div className="space-y-4">
          <Input placeholder="Search active customers…" leftIcon={<Search className="h-4 w-4" />} value={search} onChange={(e) => setSearch(e.target.value)} />
          <Card className="p-3 max-h-[500px] overflow-y-auto scrollbar-thin">
            {customers.length === 0 ? (
              <EmptyState icon={<Search className="h-6 w-6" />} title="No customers" description="No active customers match your search." />
            ) : (
              <div className="space-y-1">
                {customers.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleSelect(c)}
                    className={cn(
                      'w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors',
                      selected?.id === c.id ? 'bg-brand-50 dark:bg-brand-900/30 ring-2 ring-brand-500/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                    )}
                  >
                    <Avatar firstName={c.first_name} lastName={c.last_name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{c.first_name} {c.last_name}</p>
                      <p className="text-xs text-slate-500 font-mono">{c.account_number}</p>
                    </div>
                    <CustomerStatusBadge status={c.status} />
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Funding form */}
        <Card className="p-6">
          {!selected ? (
            <EmptyState icon={<DollarSign className="h-6 w-6" />} title="Select a customer" description="Choose a customer from the list to fund their account." />
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <Avatar firstName={selected.first_name} lastName={selected.last_name} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-white">{selected.first_name} {selected.last_name}</p>
                  <p className="text-xs text-slate-500 font-mono">{selected.account_number}</p>
                </div>
                {account && (
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Balance</p>
                    <p className="font-display font-bold text-slate-900 dark:text-white">{formatCurrency(account.available_balance)}</p>
                  </div>
                )}
              </div>

              {/* Category selection */}
              <div>
                <label className="label">Funding Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => reset({ ...register('category'), category: cat.value })}
                      className={cn(
                        'p-3 rounded-xl border text-center transition-all',
                        'border-slate-200 dark:border-slate-700 hover:border-brand-400'
                      )}
                    >
                      <div className={cn('mx-auto flex h-8 w-8 items-center justify-center rounded-lg mb-1.5', cat.color)}>
                        <cat.icon className="h-4 w-4" />
                      </div>
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-200">{cat.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input label="Amount ($)" type="number" step="0.01" placeholder="0.00" error={errors.amount?.message} {...register('amount')} />
                <Select label="Category" {...register('category')}>
                  {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </Select>
                <Input label="Narration" placeholder="Reason for funding" error={errors.narration?.message} {...register('narration')} />
                <Input label="Reference (Optional)" placeholder="Auto-generated if empty" {...register('reference')} />
                <Input label="Effective date (optional)" type="datetime-local" hint="Use only for a documented correction. The creation time remains in the audit log." {...register('effectiveAt')} />
                <Input label="Correction reason (required when backdating)" placeholder="Explain the correction" {...register('amendmentReason')} />
                <Button type="submit" fullWidth size="lg" loading={loading} leftIcon={<CheckCircle2 className="h-4 w-4" />}>Fund Account</Button>
              </form>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Search, ArrowDownLeft, ArrowUpRight, Download, Undo2, Eye, CalendarClock, SlidersHorizontal,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/AppButton';
import { Input, Select, Textarea } from '@/components/ui/AppInput';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { TxnStatusBadge } from '@/components/ui/Badge';
import { SkeletonRow } from '@/components/ui/AppSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAdminTransactions } from '@/hooks/useAdminData';
import { useToast } from '@/context/ToastContext';
import { bankingApi } from '@/lib/api';
import { formatCurrency, formatDate, formatTime, downloadCSV, cn, toApiDateTime } from '@/lib/utils';
import type { Transaction } from '@/types';

export function AdminTransactionsPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const { data: transactions = [], isLoading } = useAdminTransactions(search, type);
  const toast = useToast();
  const queryClient = useQueryClient();
  const [viewing, setViewing] = useState<Transaction | null>(null);
  const [reversing, setReversing] = useState<Transaction | null>(null);
  const [adjusting, setAdjusting] = useState<Transaction | null>(null);
  const [backdating, setBackdating] = useState<Transaction | null>(null);
  const [adjustmentAmount, setAdjustmentAmount] = useState('');
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [adjustmentDate, setAdjustmentDate] = useState('');
  const [backdateDate, setBackdateDate] = useState('');
  const [backdateReason, setBackdateReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReverse = async () => {
    if (!reversing) return;
    setLoading(true);
    try {
      await bankingApi.reverseTransaction(reversing.id);
      toast.success('Transaction reversed', `${formatCurrency(reversing.amount)} reversed successfully`);
      queryClient.invalidateQueries({ queryKey: ['admin-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setReversing(null);
    } catch (err) {
      toast.error('Reversal failed', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    if (transactions.length === 0) { toast.warning('No data', 'No transactions to export'); return; }
    const rows = transactions.map((t) => ({
      Reference: t.reference,
      Date: formatDate(t.effective_at || t.created_at, true),
      Type: t.type,
      Category: t.category,
      Amount: t.amount,
      Charges: t.charges,
      Narration: t.narration || '',
      Counterparty: t.counterparty_name || '',
      Bank: t.counterparty_bank || '',
      Status: t.status,
    }));
    downloadCSV('beacon-transactions.csv', rows);
    toast.success('Exported', 'Transactions downloaded as CSV');
  };

  const handleAdjustment = async () => {
    if (!adjusting || !Number.isFinite(Number(adjustmentAmount)) || Number(adjustmentAmount) <= 0 || adjustmentReason.trim().length < 5) {
      toast.error('Correction details required', 'Enter a positive corrected amount and a reason of at least 5 characters.');
      return;
    }
    if (Number(adjustmentAmount) === Number(adjusting.amount)) {
      toast.error('No change to post', 'The corrected amount must be different from the original amount.');
      return;
    }
    setLoading(true);
    try {
      await bankingApi.adjustTransaction(adjusting.id, Number(adjustmentAmount), adjustmentReason, toApiDateTime(adjustmentDate));
      toast.success('Transaction corrected', 'The original remains unchanged and the difference is visible in the ledger.');
      queryClient.invalidateQueries({ queryKey: ['admin-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setAdjusting(null);
      setAdjustmentAmount('');
      setAdjustmentReason('');
      setAdjustmentDate('');
    } catch (err) {
      toast.error('Adjustment failed', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleBackdate = async () => {
    if (!backdating || !backdateDate || backdateReason.trim().length < 5) {
      toast.error('Correction details required', 'Choose a date and enter a reason of at least 5 characters.');
      return;
    }
    setLoading(true);
    try {
      await bankingApi.backdateTransaction(backdating.id, toApiDateTime(backdateDate)!, backdateReason);
      toast.success('Transaction date updated', 'The amended effective date is now shown in the ledger and statements.');
      queryClient.invalidateQueries({ queryKey: ['admin-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['admin-customer-detail'] });
      setBackdating(null); setBackdateDate(''); setBackdateReason(''); setViewing(null);
    } catch (err) {
      toast.error('Date update failed', (err as Error).message);
    } finally { setLoading(false); }
  };

  const openBackdate = (transaction: Transaction) => {
    setBackdating(transaction);
    setBackdateDate(new Date(transaction.effective_at || transaction.created_at).toISOString().slice(0, 16));
    setBackdateReason(transaction.amendment_reason || '');
    setViewing(null);
  };

  const openAdjustment = (transaction: Transaction) => {
    setAdjusting(transaction);
    setAdjustmentAmount('');
    setAdjustmentDate(new Date(transaction.effective_at || transaction.created_at).toISOString().slice(0, 16));
    setAdjustmentReason('');
    setViewing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Transactions</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{transactions.length} transactions</p>
        </div>
        <Button variant="secondary" leftIcon={<Download className="h-4 w-4" />} onClick={exportCSV}>Export CSV</Button>
      </div>

      <div className="grid sm:grid-cols-[1fr_160px] gap-4">
        <Input placeholder="Search by reference or narration…" leftIcon={<Search className="h-4 w-4" />} value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="credit">Credits</option>
          <option value="debit">Debits</option>
        </Select>
      </div>

      {isLoading ? (
        <Card className="p-5"><div className="space-y-3">{[...Array(8)].map((_, i) => <SkeletonRow key={i} />)}</div></Card>
      ) : transactions.length === 0 ? (
        <Card className="p-8"><EmptyState icon={<ArrowDownLeft className="h-6 w-6" />} title="No transactions" description="Transactions will appear here." /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-left text-xs text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 font-medium">Reference</th>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Narration</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => {
                  const cust = (t as unknown as { customers?: { first_name: string; last_name: string } }).customers;
                  return (
                    <tr key={t.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">{t.reference}</td>
                      <td className="py-3 px-4 text-slate-900 dark:text-white">{cust ? `${cust.first_name} ${cust.last_name}` : '—'}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-200 truncate max-w-[200px]">{t.narration || t.category}</td>
                      <td className="py-3 px-4 text-right">
                        <span className={cn('font-semibold', t.type === 'credit' ? 'text-success-600' : 'text-slate-900 dark:text-white')}>
                          {t.type === 'credit' ? '+' : '-'}{formatCurrency(t.amount)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">
                        {formatDate(t.effective_at || t.created_at)}
                        {t.effective_at && t.effective_at !== t.created_at && <span className="block text-[10px] text-warning-600">Effective date</span>}
                      </td>
                      <td className="py-3 px-4"><TxnStatusBadge status={t.status} /></td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => setViewing(t)} className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="View details"><Eye className="h-3.5 w-3.5" /></button>
                          {t.status === 'completed' && (
                            <>
                              <button onClick={() => openBackdate(t)} className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-warning-600 hover:bg-warning-50 dark:hover:bg-warning-700/10" title="Adjust deposit/withdrawal date"><CalendarClock className="h-3.5 w-3.5" /></button>
                              <button onClick={() => openAdjustment(t)} className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-700/10" title="Post adjustment"><SlidersHorizontal className="h-3.5 w-3.5" /></button>
                              <button onClick={() => setReversing(t)} className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-700/10" title="Reverse"><Undo2 className="h-3.5 w-3.5" /></button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* View modal */}
      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Transaction Details" size="md">
        {viewing && (
          <div className="space-y-3">
            <div className={cn('p-4 rounded-xl text-center', viewing.type === 'credit' ? 'bg-success-50 dark:bg-success-700/20' : 'bg-danger-50 dark:bg-danger-700/20')}>
              <div className={cn('mx-auto flex h-12 w-12 items-center justify-center rounded-xl mb-2', viewing.type === 'credit' ? 'bg-success-100 text-success-600' : 'bg-danger-100 text-danger-600')}>
                {viewing.type === 'credit' ? <ArrowDownLeft className="h-6 w-6" /> : <ArrowUpRight className="h-6 w-6" />}
              </div>
              <p className="text-xs text-slate-500 uppercase">{viewing.type}</p>
              <p className={cn('font-display text-2xl font-bold', viewing.type === 'credit' ? 'text-success-600' : 'text-danger-600')}>
                {viewing.type === 'credit' ? '+' : '-'}{formatCurrency(viewing.amount)}
              </p>
            </div>
            <div className="space-y-2">
              {[
                ['Reference', viewing.reference],
                ['Category', viewing.category],
                ['Narration', viewing.narration || '—'],
                ['Counterparty', viewing.counterparty_name || '—'],
                ['Counterparty Account', viewing.counterparty_account || '—'],
                ['Bank', viewing.counterparty_bank || '—'],
                ['Charges', formatCurrency(viewing.charges)],
                ['Running Balance', formatCurrency(viewing.running_balance || 0)],
                ['Effective date', formatDate(viewing.effective_at || viewing.created_at, true)],
                ['Posted date', formatDate(viewing.created_at, true)],
                ...(viewing.amendment_reason ? [['Adjustment reason', viewing.amendment_reason] as [string, string]] : []),
                ['Time', formatTime(viewing.effective_at || viewing.created_at)],
                ['Status', viewing.status],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm py-2 border-b border-slate-50 dark:border-slate-800/50">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{value}</span>
                </div>
              ))}
            </div>
            {viewing.status === 'completed' && (
              <div className="grid sm:grid-cols-2 gap-2">
                <Button variant="secondary" leftIcon={<CalendarClock className="h-4 w-4" />} onClick={() => openBackdate(viewing)}>Adjust deposit/withdrawal date</Button>
                <Button variant="secondary" leftIcon={<SlidersHorizontal className="h-4 w-4" />} onClick={() => openAdjustment(viewing)}>Post adjustment</Button>
                <Button variant="danger" leftIcon={<Undo2 className="h-4 w-4" />} onClick={() => { setReversing(viewing); setViewing(null); }}>Reverse Transaction</Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal open={!!backdating} onClose={() => setBackdating(null)} title="Adjust transaction date" size="md">
        {backdating && <div className="space-y-4">
          <div className="rounded-xl bg-warning-50 p-3 text-sm text-warning-800 dark:bg-warning-700/10 dark:text-warning-200">
            The posted date remains unchanged. This updates the effective date used by statements and the ledger, and records the correction in the audit log. It works for both deposits and withdrawals.
          </div>
          <p className="text-sm text-slate-500">Reference: <span className="font-mono">{backdating.reference}</span></p>
          <Input label="Adjusted effective date" type="datetime-local" value={backdateDate} onChange={(e) => setBackdateDate(e.target.value)} />
          <Textarea label="Reason" placeholder="Explain why this transaction date is being corrected" value={backdateReason} onChange={(e) => setBackdateReason(e.target.value)} />
          <Button fullWidth loading={loading} onClick={handleBackdate}>Save transaction date</Button>
        </div>}
      </Modal>

      <Modal open={!!adjusting} onClose={() => setAdjusting(null)} title="Post audited adjustment" size="md">
        {adjusting && (
          <div className="space-y-4">
            <div className="rounded-xl bg-warning-50 dark:bg-warning-700/10 p-3 text-sm text-warning-800 dark:text-warning-200">
              Enter the final intended amount. The original stays unchanged and the system posts only the difference as a separate, visible ledger entry.
            </div>
            <p className="text-sm text-slate-500">Original reference: <span className="font-mono">{adjusting.reference}</span></p>
            <Input label="Corrected transaction amount ($)" type="number" min="0.01" step="0.01" value={adjustmentAmount} onChange={(e) => setAdjustmentAmount(e.target.value)} />
            <Input label="Adjustment effective date (optional)" type="datetime-local" value={adjustmentDate} onChange={(e) => setAdjustmentDate(e.target.value)} />
            <Textarea label="Reason" placeholder="Explain why this correction is needed" value={adjustmentReason} onChange={(e) => setAdjustmentReason(e.target.value)} />
            <Button fullWidth loading={loading} onClick={handleAdjustment}>Post visible adjustment</Button>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!reversing}
        onClose={() => setReversing(null)}
        onConfirm={handleReverse}
        title="Reverse transaction?"
        message={`This will reverse ${formatCurrency(reversing?.amount || 0)} from reference ${reversing?.reference}. The customer's balance will be adjusted.`}
        confirmText="Reverse"
        variant="danger"
        loading={loading}
      />
    </div>
  );
}

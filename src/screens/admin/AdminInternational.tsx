import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Globe, ArrowLeftRight, Check, X, Eye, Clock, User } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/AppButton';
import { Input, Textarea } from '@/components/ui/AppInput';
import { Modal } from '@/components/ui/Modal';
import { IntlStatusBadge } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/AppSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAdminPendingTransfers, type PendingTransfer } from '@/hooks/useAdminData';
import { useToast } from '@/context/ToastContext';
import { bankingApi } from '@/lib/api';
import { formatCurrency, formatDate, cn } from '@/lib/utils';

export function AdminInternationalPage() {
  const { data: transfers = [], isLoading, isError, error, refetch } = useAdminPendingTransfers();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [viewing, setViewing] = useState<PendingTransfer | null>(null);
  const [reviewing, setReviewing] = useState<PendingTransfer | null>(null);
  const [decision, setDecision] = useState<'approved' | 'rejected'>('approved');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [effectiveAt, setEffectiveAt] = useState('');
  const [reason, setReason] = useState('');

  const intlPending = transfers.filter((t) => t.kind === 'international');
  const txnPending = transfers.filter((t) => t.kind === 'transaction');

  const handleReview = async () => {
    if (!reviewing) return;
    setLoading(true);
    try {
      if (reviewing.kind === 'international') await bankingApi.reviewIntlTransfer(reviewing.id, decision, note, effectiveAt || undefined, reason);
      else await bankingApi.reviewTransfer(reviewing.id, decision, effectiveAt || undefined, reason, note);
      toast.success(decision === 'approved' ? 'Transfer approved' : 'Transfer rejected', `Transfer ${decision}`);
      queryClient.invalidateQueries({ queryKey: ['admin-pending-transfers'] });
      queryClient.invalidateQueries({ queryKey: ['admin-intl-transfers'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      queryClient.invalidateQueries({ queryKey: ['admin-transactions'] });
      setReviewing(null);
      setNote('');
      setReason(''); setEffectiveAt('');
    } catch (err) {
      toast.error('Review failed', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Transfers</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {transfers.length} pending · {intlPending.length} international · {txnPending.length} transactions
        </p>
      </div>

      {isError ? (
        <Card className="p-6 border-danger-200 dark:border-danger-900/40">
          <p className="font-semibold text-danger-700 dark:text-danger-300">Pending transfers could not be loaded.</p>
          <p className="mt-1 text-sm text-slate-500">{(error as Error)?.message || 'Please try again.'}</p>
          <Button className="mt-4" variant="secondary" onClick={() => refetch()}>Retry</Button>
        </Card>
      ) : isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : transfers.length === 0 ? (
        <Card className="p-8">
          <EmptyState icon={<ArrowLeftRight className="h-6 w-6" />} title="No pending transfers" description="All transfers have been reviewed." />
        </Card>
      ) : (
        <>
          {/* International pending */}
          {intlPending.length > 0 && (
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Globe className="h-5 w-5 text-brand-600" /> International Transfers
                <span className="ml-1 rounded-full bg-warning-100 dark:bg-warning-700/20 text-warning-700 dark:text-warning-300 text-xs font-bold px-2 py-0.5">{intlPending.length}</span>
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {intlPending.map((t, i) => {
                  if (t.kind !== 'international') return null;
                  return (
                    <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                      <Card className="p-5 border-warning-200 dark:border-warning-700/30">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600">
                            <Globe className="h-5 w-5" />
                          </div>
                          <IntlStatusBadge status={t.status} />
                        </div>
                        <p className="font-semibold text-slate-900 dark:text-white">{t.beneficiary_name}</p>
                        <p className="text-xs text-slate-500">{t.destination_country} · {t.currency}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          <User className="h-3 w-3 inline mr-1" />{t.first_name} {t.last_name}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-sm text-slate-500">{formatCurrency(t.amount)}</span>
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">{Number(t.amount_in_currency || 0).toFixed(2)} {t.currency}</span>
                        </div>
                        <p className="mt-2 text-xs text-slate-400">{formatDate(t.created_at)}</p>
                        <div className="mt-4 flex gap-2">
                          <Button variant="secondary" size="sm" fullWidth leftIcon={<Eye className="h-3.5 w-3.5" />} onClick={() => setViewing(t)}>View</Button>
                          <Button variant="primary" size="sm" fullWidth leftIcon={<Check className="h-3.5 w-3.5" />} onClick={() => { setReviewing(t); setDecision('approved'); }}>Approve</Button>
                        </div>
                        <button onClick={() => { setReviewing(t); setDecision('rejected'); }} className="mt-2 w-full text-xs text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-700/10 py-1.5 rounded-lg transition-colors">
                          Reject transfer
                        </button>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Regular pending transactions */}
          {txnPending.length > 0 && (
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Clock className="h-5 w-5 text-warning-600" /> Pending Transactions
                <span className="ml-1 rounded-full bg-warning-100 dark:bg-warning-700/20 text-warning-700 dark:text-warning-300 text-xs font-bold px-2 py-0.5">{txnPending.length}</span>
              </h3>
              <Card className="overflow-hidden">
                <div className="overflow-x-auto scrollbar-thin">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-left text-xs text-slate-500 uppercase tracking-wider">
                        <th className="py-3 px-4 font-medium">Customer</th>
                        <th className="py-3 px-4 font-medium">Type</th>
                        <th className="py-3 px-4 font-medium">Category</th>
                        <th className="py-3 px-4 font-medium">Narration</th>
                        <th className="py-3 px-4 font-medium text-right">Amount</th>
                        <th className="py-3 px-4 font-medium">Date</th>
                        <th className="py-3 px-4 font-medium">
                          <span className="sr-only">View</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {txnPending.map((t) => {
                        if (t.kind !== 'transaction') return null;
                        return (
                          <tr key={t.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                            <td className="py-3 px-4">
                              <p className="font-medium text-slate-900 dark:text-white">{t.first_name} {t.last_name}</p>
                              <p className="text-xs text-slate-400">{t.account_number}</p>
                            </td>
                            <td className="py-3 px-4">
                              <span className={cn('text-xs font-semibold uppercase', t.type === 'credit' ? 'text-success-600' : 'text-danger-600')}>{t.type}</span>
                            </td>
                            <td className="py-3 px-4 text-slate-500 capitalize">{t.category}</td>
                            <td className="py-3 px-4 text-slate-500 max-w-[200px] truncate">{t.narration || '—'}</td>
                            <td className="py-3 px-4 text-right font-semibold text-slate-900 dark:text-white">{formatCurrency(t.amount)}</td>
                            <td className="py-3 px-4 text-xs text-slate-500">{formatDate(t.created_at)}</td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex gap-2">
                                <button onClick={() => setViewing(t)} className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><Eye className="h-3.5 w-3.5" /></button>
                                {t.category === 'transfer' && <Button size="sm" onClick={() => { setReviewing(t); setDecision('approved'); }}>Review</Button>}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}
        </>
      )}

      {/* View modal — international */}
      {viewing?.kind === 'international' && (
        <Modal open={!!viewing} onClose={() => setViewing(null)} title="International Transfer Details" size="md">
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-brand-50 dark:bg-brand-900/20 text-center">
              <p className="text-xs text-slate-500">Transfer Amount</p>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(viewing.amount)}</p>
              <p className="text-sm text-brand-700 dark:text-brand-300">= {Number(viewing.amount_in_currency || 0).toFixed(2)} {viewing.currency}</p>
            </div>
            <div className="space-y-2">
              {([
                ['Sender', `${viewing.first_name} ${viewing.last_name} (@${viewing.username})`],
                ['Beneficiary Name', viewing.beneficiary_name],
                ['Beneficiary Bank', viewing.beneficiary_bank || '—'],
                ['SWIFT/BIC', viewing.swift_bic || '—'],
                ['IBAN', viewing.iban || '—'],
                ['Beneficiary Address', viewing.beneficiary_address || '—'],
                ['Destination Country', viewing.destination_country],
                ['Currency', viewing.currency],
                ['Exchange Rate', String(viewing.exchange_rate)],
                ['Purpose', viewing.purpose || '—'],
                ['Narration', viewing.narration || '—'],
                ['Date', formatDate(viewing.created_at, true)],
                ['Status', viewing.status],
                ...(viewing.review_note ? [['Review Note', viewing.review_note]] : []),
              ] as [string, string][]).map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm py-2 border-b border-slate-50 dark:border-slate-800/50">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-right max-w-[60%]">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {/* View modal — transaction */}
      {viewing?.kind === 'transaction' && (
        <Modal open={!!viewing} onClose={() => setViewing(null)} title="Pending Transaction Details" size="sm">
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-brand-50 dark:bg-brand-900/20 text-center">
              <p className="text-xs text-slate-500">Amount</p>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(viewing.amount)}</p>
              <span className={cn('text-sm font-semibold uppercase', viewing.type === 'credit' ? 'text-success-600' : 'text-danger-600')}>{viewing.type}</span>
            </div>
            <div className="space-y-2">
              {([
                ['Customer', `${viewing.first_name} ${viewing.last_name}`],
                ['Account', viewing.account_number],
                ['Username', `@${viewing.username}`],
                ['Category', viewing.category],
                ['Reference', viewing.reference || '—'],
                ['Narration', viewing.narration || '—'],
                ['Date', formatDate(viewing.created_at, true)],
                ['Status', viewing.status],
              ] as [string, string][]).map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm py-2 border-b border-slate-50 dark:border-slate-800/50">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-right max-w-[60%]">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {/* Review modal */}
      <Modal open={!!reviewing} onClose={() => setReviewing(null)} title={decision === 'approved' ? 'Approve Transfer' : 'Reject Transfer'} size="sm">
        <div className="space-y-4">
          {reviewing?.kind === 'international' && (
            <div className={cn('p-4 rounded-xl', decision === 'approved' ? 'bg-success-50 dark:bg-success-700/20' : 'bg-danger-50 dark:bg-danger-700/20')}>
              <p className="text-sm text-slate-700 dark:text-slate-200">
                You are about to <strong>{decision}</strong> the transfer of {formatCurrency(reviewing.amount)} to {reviewing.beneficiary_name} in {reviewing.destination_country}.
              </p>
            </div>
          )}
          <Input label="Review Note (Optional)" placeholder="Add a note for the customer" value={note} onChange={(e) => setNote(e.target.value)} />
          {decision === 'approved' && <>
            <Input label="Effective date (optional)" type="datetime-local" value={effectiveAt} onChange={(e) => setEffectiveAt(e.target.value)} />
            <Textarea label="Backdate reason" placeholder="Required when the effective date is in the past" value={reason} onChange={(e) => setReason(e.target.value)} />
          </>}
          {reviewing?.kind === 'transaction' && <div className="flex gap-2">
            <Button variant={decision === 'approved' ? 'primary' : 'secondary'} fullWidth onClick={() => setDecision('approved')}>Approve</Button>
            <Button variant={decision === 'rejected' ? 'danger' : 'secondary'} fullWidth onClick={() => setDecision('rejected')}>Reject</Button>
          </div>}
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setReviewing(null)}>Cancel</Button>
            <Button variant={decision === 'approved' ? 'primary' : 'danger'} fullWidth loading={loading} leftIcon={decision === 'approved' ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />} onClick={handleReview}>
              {decision === 'approved' ? 'Approve' : 'Reject'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

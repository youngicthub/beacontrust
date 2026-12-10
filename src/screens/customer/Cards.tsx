import { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Snowflake, Unlock, Eye, EyeOff, Plus, Wifi, Shield } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/AppButton';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { IMAGES } from '@/lib/constants';
import { useCardApplications } from '@/hooks/useCustomerData';
import { bankingApi } from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';
import { formatDate } from '@/lib/utils';

export function CustomerCardsPage() {
  const [frozen, setFrozen] = useState(false);
  const [showNumber, setShowNumber] = useState(false);
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: applications = [] } = useCardApplications();
  const [requestOpen, setRequestOpen] = useState(false);
  const [cardType, setCardType] = useState('debit');
  const [purpose, setPurpose] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submitApplication = async () => {
    if (purpose.trim().length < 10) { toast.error('Tell us a little more', 'Please describe how you plan to use the card.'); return; }
    setSubmitting(true);
    try { await bankingApi.applyForCard(cardType, purpose); toast.success('Application submitted', 'We will notify you when it has been reviewed.'); setRequestOpen(false); setPurpose(''); queryClient.invalidateQueries({ queryKey: ['card-applications'] }); }
    catch (err) { toast.error('Could not submit application', (err as Error).message); } finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Your Cards</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage your debit and virtual cards</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setRequestOpen(true)}>Request New Card</Button>
      </div>

      {/* Physical card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={cn(
          'relative w-full max-w-md aspect-[1.586] rounded-2xl p-6 text-white shadow-2xl overflow-hidden transition-all',
          frozen ? 'bg-gradient-to-br from-slate-600 to-slate-800' : 'bg-brand-gradient-soft'
        )}>
          <div className="absolute inset-0 bg-mesh opacity-30" />
          <div className="relative flex flex-col h-full justify-between">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-brand-200">Beacon Trust</p>
                <p className="font-display text-lg font-bold">Debit Card</p>
              </div>
              <div className="flex h-8 w-12 items-center justify-center rounded-md bg-yellow-400/80 text-brand-900 text-xs font-bold">VISA</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-8 w-10 rounded-md bg-gradient-to-br from-yellow-300 to-yellow-500" />
              <Wifi className="h-5 w-5 rotate-90 text-brand-200" />
            </div>
            <div>
              <p className="font-mono text-lg tracking-wider">
                {showNumber ? '4539 8821 0042 6173' : '•••• •••• •••• 6173'}
              </p>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="text-[10px] text-brand-200 uppercase">Card Holder</p>
                  <p className="text-sm font-semibold">BEACON TRUST CUSTOMER</p>
                </div>
                <div>
                  <p className="text-[10px] text-brand-200 uppercase">Expires</p>
                  <p className="text-sm font-semibold">12/28</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Card actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card hover className="p-5 text-center" onClick={() => { setFrozen(!frozen); toast.success(frozen ? 'Card unfrozen' : 'Card frozen'); }}>
          <div className={cn('mx-auto flex h-11 w-11 items-center justify-center rounded-xl mb-3', frozen ? 'bg-success-50 dark:bg-success-700/20 text-success-600' : 'bg-warning-50 dark:bg-warning-700/20 text-warning-600')}>
            {frozen ? <Unlock className="h-5 w-5" /> : <Snowflake className="h-5 w-5" />}
          </div>
          <p className="text-sm font-medium text-slate-900 dark:text-white">{frozen ? 'Unfreeze Card' : 'Freeze Card'}</p>
        </Card>
        <Card hover className="p-5 text-center" onClick={() => setShowNumber(!showNumber)}>
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 mb-3">
            {showNumber ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </div>
          <p className="text-sm font-medium text-slate-900 dark:text-white">{showNumber ? 'Hide Details' : 'Show Details'}</p>
        </Card>
        <Card hover className="p-5 text-center" onClick={() => toast.info('Coming soon', 'Card settings will be available soon.')}>
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mb-3">
            <CreditCard className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-900 dark:text-white">Card Settings</p>
        </Card>
        <Card hover className="p-5 text-center" onClick={() => toast.info('Coming soon', 'Virtual card creation will be available soon.')}>
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 dark:bg-success-700/20 text-success-600 mb-3">
            <Plus className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-900 dark:text-white">Virtual Card</p>
        </Card>
      </div>

      {/* Card details */}
      <Card className="p-5">
        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">Card Information</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            ['Card Type', 'Visa Debit'],
            ['Status', frozen ? 'Frozen' : 'Active'],
            ['Daily Limit', '$3,000.00'],
            ['Monthly Limit', '$30,000.00'],
            ['Currency', 'US Dollar (USD)'],
            ['Issued', 'Jan 2025'],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <span className="text-sm text-slate-500">{label}</span>
              <span className="text-sm font-semibold text-slate-900 dark:text-white">{value}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between gap-3"><div><h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Card applications</h3><p className="text-sm text-slate-500">Track requests and decisions from our card team.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{applications.length} total</span></div>
        {applications.length === 0 ? <p className="mt-4 text-sm text-slate-400">No card applications yet.</p> : <div className="mt-4 space-y-2">{applications.map((application) => <div key={application.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"><div><p className="text-sm font-semibold capitalize text-slate-900 dark:text-white">{application.card_type} card</p><p className="text-xs text-slate-500">Applied {formatDate(application.created_at)}</p>{application.admin_note && <p className="mt-1 text-xs text-slate-500">{application.admin_note}</p>}</div><span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold capitalize', application.status === 'approved' ? 'bg-success-50 text-success-700' : application.status === 'rejected' ? 'bg-danger-50 text-danger-700' : 'bg-warning-50 text-warning-700')}>{application.status}</span></div>)}</div>}
      </Card>

      {/* Security tips with image */}
      <Card className="overflow-hidden">
        <div className="grid sm:grid-cols-2">
          <div className="p-6">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3">Card Security Tips</h3>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2"><Shield className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" /> Never share your CVV or PIN with anyone.</li>
              <li className="flex items-start gap-2"><Shield className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" /> Freeze your card instantly if lost or stolen.</li>
              <li className="flex items-start gap-2"><Shield className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" /> Enable transaction notifications to catch fraud early.</li>
              <li className="flex items-start gap-2"><Shield className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" /> Use contactless payments for speed and security.</li>
            </ul>
          </div>
          <div className="relative h-48 sm:h-auto">
            <img src={IMAGES.contactless} alt="Contactless payment security" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-white dark:from-slate-900 to-transparent sm:from-transparent" />
          </div>
        </div>
      </Card>

      <Modal open={requestOpen} onClose={() => setRequestOpen(false)} title="Request a new card" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-slate-500">Choose the card that fits your everyday spending needs.</p>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Card type<select value={cardType} onChange={(e) => setCardType(e.target.value)} className="input mt-1.5 w-full"><option value="debit">Visa Debit Card</option><option value="credit">Credit Card</option><option value="virtual">Virtual Card</option></select></label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">How will you use it?<textarea value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Everyday purchases, subscriptions, travel…" rows={4} className="input mt-1.5 w-full resize-none" /></label>
          <Button fullWidth loading={submitting} onClick={submitApplication}>Submit card application</Button>
        </div>
      </Modal>
    </div>
  );
}

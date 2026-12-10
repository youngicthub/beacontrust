import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Send, Globe, CheckCircle2, Receipt,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAccount, useInternationalTransfers } from '@/hooks/useCustomerData';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { bankingApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Customer } from '@/types';
import { IntlStatusBadge } from '@/components/ui/Badge';
import { useQueryClient } from '@tanstack/react-query';

const countries = [
  'United States', 'United Kingdom', 'Canada', 'Germany', 'France', 'Spain',
  'Italy', 'Netherlands', 'Australia', 'South Africa', 'Ghana', 'Kenya',
  'India', 'China', 'Japan', 'Singapore', 'UAE', 'Switzerland', 'Sweden',
  'Norway', 'Denmark', 'Brazil', 'Mexico', 'Argentina',
];
const currencies = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'ZAR', name: 'South African Rand' },
  { code: 'GHS', name: 'Ghanaian Cedi' },
  { code: 'KES', name: 'Kenyan Shilling' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'NGN', name: 'Nigerian Naira' },
];
const exchangeRates: Record<string, number> = {
  USD: 0.00065, EUR: 0.0006, GBP: 0.00052, CAD: 0.0009,
  AUD: 0.001, ZAR: 0.012, GHS: 0.0095, KES: 0.083,
  INR: 0.054, SGD: 0.00088, AED: 0.0024, CHF: 0.00059,
  NGN: 1,
};

const intlSchema = z.object({
  destinationCountry: z.string().min(1, 'Select country'),
  currency: z.string().min(1, 'Select currency'),
  beneficiaryName: z.string().min(1, 'Enter beneficiary name'),
  beneficiaryBank: z.string().min(1, 'Enter beneficiary bank name'),
  routingNumber: z.string().min(1, 'Enter routing / sort code'),
  swiftBic: z.string().min(1, 'Enter SWIFT/BIC code'),
  iban: z.string().optional(),
  beneficiaryAddress: z.string().optional(),
  amount: z.string().min(1, 'Enter amount').refine((v) => Number(v) > 0, 'Amount must be greater than 0'),
  purpose: z.string().min(1, 'Enter purpose of transfer'),
  narration: z.string().min(1, 'Enter a narration'),
});

export function TransfersPage() {
  const { user } = useAuth();
  const { data: account } = useAccount();
  const { data: intlTransfers = [] } = useInternationalTransfers();
  const toast = useToast();
  const queryClient = useQueryClient();
  const customer = user?.profile as Customer | null;
  const [intlSuccess, setIntlSuccess] = useState(false);

  const isNotActive = customer?.status !== 'active';

  const intlForm = useForm<z.infer<typeof intlSchema>>({ resolver: zodResolver(intlSchema) });

  const onIntl = async (data: z.infer<typeof intlSchema>) => {
    if (!account) return;
    try {
      const rate = exchangeRates[data.currency] || 1;
      await bankingApi.internationalTransfer({
        accountId: account.id,
        destinationCountry: data.destinationCountry,
        currency: data.currency,
        beneficiaryName: data.beneficiaryName,
        beneficiaryBank: data.beneficiaryBank,
        routingNumber: data.routingNumber,
        swiftBic: data.swiftBic,
        iban: data.iban,
        beneficiaryAddress: data.beneficiaryAddress,
        amount: Number(data.amount),
        exchangeRate: rate,
        purpose: data.purpose,
        narration: data.narration,
      });
      toast.success('Transfer submitted', 'Your international transfer is pending review.');
      queryClient.invalidateQueries({ queryKey: ['customer-intl-transfers'] });
      intlForm.reset();
      setIntlSuccess(true);
    } catch (err) {
      toast.error('Transfer failed', (err as Error).message);
    }
  };

  const selectedCurrency = intlForm.watch('currency');
  const amountValue = intlForm.watch('amount');
  const rate = selectedCurrency ? exchangeRates[selectedCurrency] || 1 : 1;
  const convertedAmount = amountValue ? Number(amountValue) * rate : 0;

  if (isNotActive) {
    return (
      <Card className="p-8">
        <EmptyState
          icon={<Send className="h-6 w-6" />}
          title="Banking not available"
          description="Your account must be active to make transfers. Please wait for approval."
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
          <Globe className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">International Transfer</h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Available balance: {formatCurrency(account?.available_balance || 0)}
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6 max-w-2xl">
            {intlSuccess ? (
              <EmptyState
                icon={<CheckCircle2 className="h-6 w-6" />}
                title="Transfer submitted"
                description="Your international transfer is now pending review. You will be notified once it is approved."
                action={<Button variant="secondary" onClick={() => setIntlSuccess(false)}>New transfer</Button>}
              />
            ) : (
              <form onSubmit={intlForm.handleSubmit(onIntl)} className="space-y-4">
                {/* Destination */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <Select
                    label="Destination Country"
                    defaultValue=""
                    error={intlForm.formState.errors.destinationCountry?.message}
                    {...intlForm.register('destinationCountry')}
                  >
                    <option value="" disabled>Select country</option>
                    {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                  </Select>
                  <Select
                    label="Currency"
                    defaultValue=""
                    error={intlForm.formState.errors.currency?.message}
                    {...intlForm.register('currency')}
                  >
                    <option value="" disabled>Select currency</option>
                    {currencies.map((c) => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
                  </Select>
                </div>

                {/* Beneficiary details */}
                <Input
                  label="Beneficiary Full Name"
                  placeholder="Full legal name"
                  error={intlForm.formState.errors.beneficiaryName?.message}
                  {...intlForm.register('beneficiaryName')}
                />
                <Input
                  label="Beneficiary Bank Name"
                  placeholder="e.g. JPMorgan Chase, Barclays"
                  error={intlForm.formState.errors.beneficiaryBank?.message}
                  {...intlForm.register('beneficiaryBank')}
                />

                {/* Routing identifiers */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Routing / Sort Code"
                    placeholder="ABA routing no. or sort code"
                    hint="US: 9-digit ABA · UK: 6-digit sort code"
                    error={intlForm.formState.errors.routingNumber?.message}
                    {...intlForm.register('routingNumber')}
                  />
                  <Input
                    label="SWIFT / BIC Code"
                    placeholder="e.g. CHASUS33"
                    error={intlForm.formState.errors.swiftBic?.message}
                    {...intlForm.register('swiftBic')}
                  />
                </div>
                <Input
                  label="IBAN / Account Number"
                  placeholder="IBAN or beneficiary account number"
                  {...intlForm.register('iban')}
                />
                <Input
                  label="Beneficiary Address (Optional)"
                  placeholder="Street, city, country"
                  {...intlForm.register('beneficiaryAddress')}
                />

                {/* Amount */}
                <Input
                  label="Amount (USD)"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  error={intlForm.formState.errors.amount?.message}
                  {...intlForm.register('amount')}
                />
                {selectedCurrency && amountValue && (
                  <div className="p-3 rounded-xl bg-brand-50 dark:bg-brand-900/20 text-sm">
                    <p className="text-slate-600 dark:text-slate-300">
                      Exchange rate: 1 USD = {rate} {selectedCurrency}
                    </p>
                    <p className="font-semibold text-brand-700 dark:text-brand-300">
                      Recipient gets: {convertedAmount.toFixed(2)} {selectedCurrency}
                    </p>
                  </div>
                )}

                {/* Purpose & narration */}
                <Input
                  label="Purpose of Transfer"
                  placeholder="e.g. Family support, education, business payment"
                  error={intlForm.formState.errors.purpose?.message}
                  {...intlForm.register('purpose')}
                />
                <Textarea
                  label="Narration"
                  placeholder="Additional details"
                  error={intlForm.formState.errors.narration?.message}
                  {...intlForm.register('narration')}
                />

                <Button type="submit" fullWidth size="lg" leftIcon={<Globe className="h-4 w-4" />}>
                  Submit Transfer
                </Button>
              </form>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Transfer history */}
      {intlTransfers.length > 0 && (
        <Card className="p-5">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Transfer History
          </h3>
          <div className="space-y-2">
            {intlTransfers.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600">
                  <Globe className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {t.beneficiary_name} · {t.destination_country}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatCurrency(t.amount)} → {Number(t.amount_in_currency || 0).toFixed(2)} {t.currency} · {formatDate(t.created_at)}
                  </p>
                </div>
                <IntlStatusBadge status={t.status} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

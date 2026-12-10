import { useState } from 'react';
import { Building2, CheckCircle2, Copy, CreditCard, Loader2, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useDepositMethods } from '@/hooks/useCustomerData';
import { useToast } from '@/context/ToastContext';
import type { DepositMethod } from '@/lib/api';

const methodMeta: Record<DepositMethod['method'], { title: string; description: string; icon: typeof Wallet }> = {
  crypto: { title: 'Cryptocurrency', description: 'Send crypto to the wallet address provided by Beacon Trust.', icon: Wallet },
  paypal: { title: 'PayPal', description: 'Send your deposit to the verified PayPal account provided below.', icon: CreditCard },
  bank_transfer: { title: 'Bank transfer', description: 'Transfer funds using the Beacon Trust bank details below.', icon: Building2 },
};

export function DepositPage() {
  const { data: methods = [], isLoading } = useDepositMethods();
  const toast = useToast();
  const [copied, setCopied] = useState<string | null>(null);

  const copyInstructions = (method: DepositMethod) => {
    navigator.clipboard.writeText(method.instructions);
    setCopied(method.method);
    toast.success('Copied', 'Deposit details copied to your clipboard');
    window.setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Make a Deposit</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose an available method and follow the instructions from Beacon Trust.</p>
      </div>

      <Card className="p-5 border-brand-100 bg-brand-50/60 dark:border-brand-900/40 dark:bg-brand-900/10">
        <div className="flex gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">Deposit safely</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Only use the payment details shown in this secure portal. Include your account number in the payment reference where requested, then contact support if you need help confirming a deposit.
            </p>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <Card className="p-8 flex items-center justify-center text-slate-500"><Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading deposit methods…</Card>
      ) : methods.length === 0 ? (
        <Card className="p-8">
          <EmptyState icon={<Wallet className="h-6 w-6" />} title="No deposit methods available" description="The bank has not enabled a deposit method yet. Please contact support." />
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          {methods.map((method) => {
            const meta = methodMeta[method.method];
            const Icon = meta.icon;
            return (
              <Card key={method.method} className="p-5 flex flex-col">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{meta.title}</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{meta.description}</p>
                  </div>
                </div>
                <div className="mt-5 flex-1 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
                  {method.instructions}
                </div>
                <Button
                  className="mt-4"
                  variant="secondary"
                  fullWidth
                  leftIcon={<Copy className="h-4 w-4" />}
                  onClick={() => copyInstructions(method)}
                >
                  {copied === method.method ? 'Copied' : 'Copy details'}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
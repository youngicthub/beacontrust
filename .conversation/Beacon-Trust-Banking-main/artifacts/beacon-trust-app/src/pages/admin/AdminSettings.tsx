import { useEffect, useState } from 'react';
import { Shield, Database, Server, Lock, Globe, Wallet, Save } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { BANK_INFO } from '@/lib/constants';
import { bankingApi, type DepositMethod } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import type { Admin } from '@/types';

const depositMeta: Record<DepositMethod['method'], { title: string; hint: string }> = {
  crypto: { title: 'Cryptocurrency wallet', hint: 'Add the network and wallet address, one detail per line.' },
  paypal: { title: 'PayPal', hint: 'Add the verified PayPal email or payment instructions.' },
  bank_transfer: { title: 'Bank transfer', hint: 'Add bank name, account name, account number, routing/SWIFT and any required reference.' },
};

export function AdminSettingsPage() {
  const { user } = useAuth();
  const admin = user?.profile as Admin | null;
  const toast = useToast();
  const [methods, setMethods] = useState<DepositMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    bankingApi.getDepositMethods()
      .then(setMethods)
      .catch((err) => toast.error('Could not load deposit methods', (err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const updateMethod = (method: DepositMethod['method'], patch: Partial<DepositMethod>) => {
    setMethods((current) => current.map((item) => item.method === method ? { ...item, ...patch } : item));
  };

  const saveMethod = async (method: DepositMethod) => {
    setSaving(method.method);
    try {
      const saved = await bankingApi.updateDepositMethod(method.method, Boolean(method.enabled), method.instructions);
      updateMethod(method.method, saved);
      toast.success('Deposit method saved', `${depositMeta[method.method].title} is now ${saved.enabled ? 'available' : 'hidden'} to customers.`);
    } catch (err) {
      toast.error('Could not save deposit method', (err as Error).message);
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">System Settings</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Bank configuration and system information</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-brand-600" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Admin Profile</h3>
          </div>
          <div className="space-y-3">
            {[
              ['Name', admin?.full_name || '—'],
              ['Username', admin?.username || '—'],
              ['Role', admin?.role || '—'],
              ['Status', admin?.is_active ? 'Active' : 'Inactive'],
              ['Last Login', admin?.last_login_at ? new Date(admin.last_login_at).toLocaleString() : '—'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between py-2 border-b border-slate-50 dark:border-slate-800/50">
                <span className="text-sm text-slate-500">{label}</span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white capitalize">{value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Database className="h-5 w-5 text-brand-600" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Bank Information</h3>
          </div>
          <div className="space-y-3">
            {[
              ['Bank Name', BANK_INFO.name],
              ['Email', BANK_INFO.email],
              ['Phone', BANK_INFO.phone],
              ['Address', BANK_INFO.address],
              ['SWIFT Code', BANK_INFO.swift],
              ['Working Hours', BANK_INFO.workingHours],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between py-2 border-b border-slate-50 dark:border-slate-800/50">
                <span className="text-sm text-slate-500">{label}</span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white text-right max-w-[60%]">{value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="h-5 w-5 text-brand-600" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Security Settings</h3>
          </div>
          <div className="space-y-3">
            {[
              ['Password Hashing', 'SHA-256 (client) + Auth (server)'],
              ['PIN Hashing', 'SHA-256 + Salt'],
              ['RLS Policies', 'Enabled on all tables'],
              ['Transaction PIN', 'Required for transfers'],
              ['Audit Logging', 'Active'],
              ['Session Management', 'JWT-based'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between py-2 border-b border-slate-50 dark:border-slate-800/50">
                <span className="text-sm text-slate-500">{label}</span>
                <span className="text-sm font-semibold text-success-600">{value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Server className="h-5 w-5 text-brand-600" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">System Status</h3>
          </div>
          <div className="space-y-3">
            {[
              ['Database', 'Connected', 'success'],
              ['Auth Service', 'Active', 'success'],
              ['Edge Functions', 'Deployed', 'success'],
              ['API Gateway', 'Running', 'success'],
              ['Storage', 'Available', 'success'],
              ['CDN', 'Active', 'success'],
            ].map(([label, value, status]) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-slate-800/50">
                <span className="text-sm text-slate-500">{label}</span>
                <span className="flex items-center gap-2 text-sm font-semibold text-success-600">
                  <span className="h-2 w-2 rounded-full bg-success-500 animate-pulse" />
                  {value}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-start gap-3 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Customer deposit methods</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose which payment methods customers can see and provide the exact deposit details they should use.</p>
          </div>
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Loading deposit settings…</p>
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            {methods.map((method) => (
              <div key={method.method} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="font-semibold text-slate-900 dark:text-white">{depositMeta[method.method].title}</h4>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(method.enabled)}
                    onClick={() => updateMethod(method.method, { enabled: !method.enabled })}
                    className={`relative h-6 w-11 rounded-full transition-colors ${method.enabled ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'}`}
                  >
                    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${method.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-500">{depositMeta[method.method].hint}</p>
                <Textarea
                  className="mt-3"
                  rows={7}
                  placeholder="Enter deposit details…"
                  value={method.instructions}
                  onChange={(e) => updateMethod(method.method, { instructions: e.target.value })}
                />
                <Button
                  className="mt-3"
                  size="sm"
                  fullWidth
                  loading={saving === method.method}
                  leftIcon={<Save className="h-4 w-4" />}
                  onClick={() => saveMethod(method)}
                >
                  Save details
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6 bg-brand-gradient-soft text-white border-0">
        <div className="flex items-center gap-3">
          <Globe className="h-8 w-8" />
          <div>
            <h3 className="font-display text-lg font-semibold">Beacon Trust Banking Platform</h3>
            <p className="text-sm text-brand-100">Version 1.0.0 · International Banking Platform</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

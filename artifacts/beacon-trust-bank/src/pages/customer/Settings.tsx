import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Settings, Lock, KeyRound, Sun, Moon, Bell, Shield, Eye, EyeOff,
  Check, Monitor, Smartphone, LogOut, History, DollarSign, Globe,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card } from '@/components/ui/AppCard';
import { Button } from '@/components/ui/AppButton';
import { Input } from '@/components/ui/AppInput';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useCurrency, CURRENCY_LIST } from '@/context/CurrencyContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/apiClient';
import { bankingApi } from '@/lib/api';
import { hashPin, cn } from '@/lib/utils';
import type { Customer } from '@/types';

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter current password'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Confirm new password'),
}).refine((d) => d.newPassword === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

const pinSchema = z.object({
  currentPin: z.string().length(4, 'Enter 4-digit PIN'),
  newPin: z.string().length(4, 'PIN must be 4 digits'),
  confirmPin: z.string().length(4, 'Confirm PIN'),
}).refine((d) => d.newPin === d.confirmPin, { message: 'PINs do not match', path: ['confirmPin'] });

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { currency, setCurrency, info } = useCurrency();
  const toast = useToast();
  const queryClient = useQueryClient();
  const customer = user?.profile as Customer | null;
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pwdModal, setPwdModal] = useState(false);
  const [pinModal, setPinModal] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [savingPin, setSavingPin] = useState(false);

  const pwdForm = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) });
  const pinForm = useForm<z.infer<typeof pinSchema>>({ resolver: zodResolver(pinSchema) });

  const changePassword = async (data: z.infer<typeof passwordSchema>) => {
    setSavingPwd(true);
    try {
      await api.patch('/auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      await bankingApi.logAudit('password_change', 'success', {}, 'customer');
      toast.success('Password changed', 'Your password has been updated');
      setPwdModal(false);
      pwdForm.reset();
    } catch (err) {
      toast.error('Failed', (err as Error).message);
    } finally {
      setSavingPwd(false);
    }
  };

  const changePin = async (data: z.infer<typeof pinSchema>) => {
    setSavingPin(true);
    try {
      const currentPinHash = await hashPin(data.currentPin);
      const newPinHash = await hashPin(data.newPin);
      await api.patch('/customer/change-pin', { currentPinHash, newPinHash });
      await bankingApi.logAudit('pin_change', 'success', {}, 'customer');
      toast.success('PIN changed', 'Your transaction PIN has been updated');
      setPinModal(false);
      pinForm.reset();
      queryClient.invalidateQueries({ queryKey: ['customer-profile'] });
    } catch (err) {
      toast.error('Failed', (err as Error).message);
    } finally {
      setSavingPin(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    window.location.href = '/login';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Settings</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage your security and preferences</p>
      </div>

      {/* Security */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <Shield className="h-5 w-5 text-brand-600" />
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Security</h3>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Change Password</p>
                <p className="text-xs text-slate-500">Update your login password</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setPwdModal(true)}>Change</Button>
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-50 dark:bg-success-700/20 text-success-600">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Change Transaction PIN</p>
                <p className="text-xs text-slate-500">Update your 4-digit transfer PIN</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setPinModal(true)}>Change</Button>
          </div>
        </div>
      </Card>

      {/* Appearance */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <Settings className="h-5 w-5 text-brand-600" />
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Appearance</h3>
        </div>
        <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Dark Mode</p>
              <p className="text-xs text-slate-500">Switch between light and dark theme</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className={cn('relative h-7 w-12 rounded-full transition-colors', theme === 'dark' ? 'bg-brand-600' : 'bg-slate-200')}
          >
            <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform', theme === 'dark' ? 'translate-x-6' : 'translate-x-1')} />
          </button>
        </div>
      </Card>

      {/* Currency Preference */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <Globe className="h-5 w-5 text-brand-600" />
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Currency Preference</h3>
        </div>
        <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Display Currency</p>
              <p className="text-xs text-slate-500">All amounts will be shown in your chosen currency</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-brand-600">{info.symbol}</span>
            <select
              value={currency}
              onChange={(e) => {
                setCurrency(e.target.value as typeof currency);
                toast.success('Currency updated', `All amounts now display in ${CURRENCY_LIST.find(c => c.code === e.target.value)?.name}`);
              }}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {CURRENCY_LIST.map((c) => (
            <button
              key={c.code}
              onClick={() => {
                setCurrency(c.code);
                toast.success('Currency updated', `All amounts now display in ${c.name}`);
              }}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                currency === c.code
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-900/30'
              )}
            >
              {c.symbol} {c.code}
            </button>
          ))}
        </div>
      </Card>

      {/* Login history */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <History className="h-5 w-5 text-brand-600" />
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Login History</h3>
        </div>
        <div className="space-y-2">
          {[
            { device: 'Chrome on Windows', ip: '102.89.23.145', time: 'Just now', current: true },
            { device: 'Safari on iPhone', ip: '102.89.23.145', time: '2 hours ago', current: false },
            { device: 'Chrome on Android', ip: '197.210.45.12', time: 'Yesterday, 3:24 PM', current: false },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                {s.device.includes('iPhone') || s.device.includes('Android') ? <Smartphone className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900 dark:text-white">{s.device}</p>
                <p className="text-xs text-slate-500">{s.ip} · {s.time}</p>
              </div>
              {s.current && <span className="badge bg-success-100 text-success-700 dark:bg-success-700/20 dark:text-success-500">Current</span>}
            </div>
          ))}
        </div>
      </Card>

      {/* Logout */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger-50 dark:bg-danger-700/20 text-danger-600">
              <LogOut className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Sign Out</p>
              <p className="text-xs text-slate-500">Sign out from all devices</p>
            </div>
          </div>
          <Button variant="danger" size="sm" onClick={() => setLogoutConfirm(true)}>Sign out</Button>
        </div>
      </Card>

      {/* Password modal */}
      <Modal open={pwdModal} onClose={() => setPwdModal(false)} title="Change Password" size="sm">
        <form onSubmit={pwdForm.handleSubmit(changePassword)} className="space-y-4">
          <Input label="Current Password" type={showCurrentPwd ? 'text' : 'password'} error={pwdForm.formState.errors.currentPassword?.message}
            rightIcon={<button type="button" onClick={() => setShowCurrentPwd(!showCurrentPwd)}>{showCurrentPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>}
            {...pwdForm.register('currentPassword')} />
          <Input label="New Password" type={showNewPwd ? 'text' : 'password'} error={pwdForm.formState.errors.newPassword?.message}
            rightIcon={<button type="button" onClick={() => setShowNewPwd(!showNewPwd)}>{showNewPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>}
            {...pwdForm.register('newPassword')} />
          <Input label="Confirm New Password" type={showNewPwd ? 'text' : 'password'} error={pwdForm.formState.errors.confirmPassword?.message} {...pwdForm.register('confirmPassword')} />
          <Button type="submit" fullWidth loading={savingPwd} leftIcon={<Check className="h-4 w-4" />}>Update Password</Button>
        </form>
      </Modal>

      {/* PIN modal */}
      <Modal open={pinModal} onClose={() => setPinModal(false)} title="Change Transaction PIN" size="sm">
        <form onSubmit={pinForm.handleSubmit(changePin)} className="space-y-4">
          <Input label="Current PIN" type="password" inputMode="numeric" maxLength={4} error={pinForm.formState.errors.currentPin?.message} {...pinForm.register('currentPin')} />
          <Input label="New PIN" type="password" inputMode="numeric" maxLength={4} error={pinForm.formState.errors.newPin?.message} {...pinForm.register('newPin')} />
          <Input label="Confirm New PIN" type="password" inputMode="numeric" maxLength={4} error={pinForm.formState.errors.confirmPin?.message} {...pinForm.register('confirmPin')} />
          <Button type="submit" fullWidth loading={savingPin} leftIcon={<Check className="h-4 w-4" />}>Update PIN</Button>
        </form>
      </Modal>

      <ConfirmDialog open={logoutConfirm} onClose={() => setLogoutConfirm(false)} onConfirm={handleLogout} title="Sign out?" message="You will be signed out and redirected to the login page." confirmText="Sign out" variant="danger" />
    </div>
  );
}

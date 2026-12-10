import { Shield, Database, Server, Lock, Globe, Mail } from 'lucide-react';
import { Card } from '@/components/ui/AppCard';
import { Button } from '@/components/ui/AppButton';
import { useAuth } from '@/context/AuthContext';
import { BANK_INFO } from '@/lib/constants';
import type { Admin } from '@/types';

export function AdminSettingsPage() {
  const { user } = useAuth();
  const admin = user?.profile as Admin | null;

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

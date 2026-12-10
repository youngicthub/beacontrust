import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Search, Eye, Ban, ShieldCheck, ShieldOff, Lock, Unlock, Power,
  KeyRound, DollarSign, MoreVertical, Users, ChevronRight, CreditCard,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { CustomerStatusBadge } from '@/components/ui/Badge';
import { SkeletonRow } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAdminCustomers } from '@/hooks/useAdminData';
import { useToast } from '@/context/ToastContext';
import { bankingApi } from '@/lib/api';
import { hashPin, formatCurrency, formatDate, cn } from '@/lib/utils';
import type { Customer } from '@/types';

export function AdminCustomersPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const { data: customers = [], isLoading } = useAdminCustomers(search, status);
  const toast = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
  };

  const executeAction = async (customer: Customer, action: string, extra?: () => Promise<void>) => {
    setActionLoading(true);
    try {
      if (extra) await extra();
      toast.success('Action completed', `${action} for ${customer.first_name} ${customer.last_name}`);
      refreshAll();
    } catch (err) {
      toast.error('Action failed', (err as Error).message);
    } finally {
      setActionLoading(false);
      setMenuOpen(null);
    }
  };

  const setStatusAction = (customer: Customer, newStatus: string, label: string) => {
    executeAction(customer, label, async () => {
      await bankingApi.setCustomerStatus(customer.id, newStatus);
    });
  };

  const resetPin = (customer: Customer) => {
    executeAction(customer, 'PIN reset', async () => {
      const pinHash = await hashPin('1234');
      await bankingApi.resetPin(customer.id, pinHash);
    });
  };

  const toggleLogin = (customer: Customer, enable: boolean) => {
    executeAction(customer, enable ? 'Login enabled' : 'Login disabled', async () => {
      await bankingApi.toggleLogin(customer.id, enable);
    });
  };

  const assignAccount = (customer: Customer) => {
    executeAction(customer, 'Account number assigned', async () => {
      await bankingApi.assignAccount(customer.id);
    });
  };

  const actions = [
    { label: 'View Details', icon: Eye, action: (c: Customer) => navigate(`/admin/customers/${c.id}`) },
    { label: 'Assign Account Number', icon: CreditCard, action: (c: Customer) => assignAccount(c), show: (c: Customer) => !c.account_number },
    { label: 'Suspend', icon: ShieldOff, action: (c: Customer) => setStatusAction(c, 'suspended', 'suspended') },
    { label: 'Reactivate', icon: ShieldCheck, action: (c: Customer) => setStatusAction(c, 'active', 'reactivated') },
    { label: 'Block', icon: Ban, action: (c: Customer) => setStatusAction(c, 'blocked', 'blocked') },
    { label: 'Restrict', icon: Lock, action: (c: Customer) => setStatusAction(c, 'restricted', 'restricted') },
    { label: 'Unrestrict', icon: Unlock, action: (c: Customer) => setStatusAction(c, 'active', 'unrestricted') },
    { label: 'Disable Login', icon: Power, action: (c: Customer) => toggleLogin(c, false), show: (c: Customer) => c.login_enabled },
    { label: 'Enable Login', icon: Power, action: (c: Customer) => toggleLogin(c, true), show: (c: Customer) => !c.login_enabled },
    { label: 'Reset PIN', icon: KeyRound, action: (c: Customer) => resetPin(c) },
    { label: 'Fund Account', icon: DollarSign, action: (c: Customer) => navigate(`/admin/funding?customer=${c.id}`) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Customer Management</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{customers.length} customers</p>
      </div>

      <div className="grid sm:grid-cols-[1fr_180px] gap-4">
        <Input placeholder="Search by name, username, or account number…" leftIcon={<Search className="h-4 w-4" />} value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="restricted">Restricted</option>
          <option value="blocked">Blocked</option>
          <option value="rejected">Rejected</option>
        </Select>
      </div>

      {isLoading ? (
        <Card className="p-5"><div className="space-y-3">{[...Array(8)].map((_, i) => <SkeletonRow key={i} />)}</div></Card>
      ) : customers.length === 0 ? (
        <Card className="p-8"><EmptyState icon={<Users className="h-6 w-6" />} title="No customers found" description="Try adjusting your search or filter." /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-left text-xs text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Account</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Joined</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar firstName={c.first_name} lastName={c.last_name} size="sm" />
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 dark:text-white truncate">{c.first_name} {c.last_name}</p>
                          <p className="text-xs text-slate-500 truncate">@{c.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {c.account_number ? (
                        <div>
                          <p className="font-mono text-xs text-slate-900 dark:text-white">{c.account_number}</p>
                          <p className="text-xs text-slate-400">{c.customer_id}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Not assigned</span>
                      )}
                    </td>
                    <td className="py-3 px-4"><CustomerStatusBadge status={c.status} /></td>
                     <td className="py-3 px-4 text-xs text-slate-500">
                       {formatDate(c.effective_registration_at || c.created_at)}
                       {c.effective_registration_at && c.effective_registration_at !== c.created_at && <span className="block text-[10px] text-warning-600">Adjusted</span>}
                     </td>
                    <td className="py-3 px-4 text-right relative">
                      <button
                        onClick={() => setMenuOpen(menuOpen === c.id ? null : c.id)}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {menuOpen === c.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(null)} />
                          <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="absolute right-4 top-12 z-20 w-52 card shadow-xl py-2"
                          >
                            {actions.filter((a) => !a.show || a.show(c)).map((a) => (
                              <button
                                key={a.label}
                                onClick={() => a.action(c)}
                                disabled={actionLoading}
                                className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
                              >
                                <a.icon className="h-4 w-4 text-slate-400" />
                                {a.label}
                              </button>
                            ))}
                          </motion.div>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export function AdminCustomerDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  // This is a wrapper - the actual detail page uses the customer detail hook
  return <CustomerDetailView customerId={id} onBack={() => navigate('/admin/customers')} />;
}

import { useCustomerDetail } from '@/hooks/useAdminData';

function CustomerDetailView({ customerId, onBack }: { customerId?: string; onBack: () => void }) {
  const { data, isLoading } = useCustomerDetail(customerId);
  const toast = useToast();
  const queryClient = useQueryClient();
  const [funding, setFunding] = useState(false);
  const [fundAmount, setFundAmount] = useState('');
  const [fundCategory, setFundCategory] = useState('deposit');
  const [fundNarration, setFundNarration] = useState('');
  const [loading, setLoading] = useState(false);
  const [registrationDate, setRegistrationDate] = useState('');
  const [registrationReason, setRegistrationReason] = useState('');
  const [savingRegistrationDate, setSavingRegistrationDate] = useState(false);

  if (isLoading) return <Card className="p-8"><div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />)}</div></Card>;
  if (!data) return <EmptyState icon={<Users className="h-6 w-6" />} title="Customer not found" />;

  const { customer, account, transactions, kycDocs } = data;

  const handleFund = async () => {
    if (!fundAmount || Number(fundAmount) <= 0) { toast.error('Invalid amount'); return; }
    setLoading(true);
    try {
      await bankingApi.fundAccount(customer.id, Number(fundAmount), fundCategory, fundNarration || `${fundCategory} funding`);
      toast.success('Account funded', `${formatCurrency(Number(fundAmount))} credited to ${customer.first_name}`);
      queryClient.invalidateQueries({ queryKey: ['admin-customer-detail'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      queryClient.invalidateQueries({ queryKey: ['admin-transactions'] });
      setFunding(false);
      setFundAmount('');
      setFundNarration('');
    } catch (err) {
      toast.error('Funding failed', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const doAction = async (action: string, fn: () => Promise<void>) => {
    setLoading(true);
    try {
      await fn();
      toast.success('Done', action);
      queryClient.invalidateQueries({ queryKey: ['admin-customer-detail'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    } catch (err) {
      toast.error('Failed', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} leftIcon={<ChevronRight className="h-4 w-4 rotate-180" />}>Back</Button>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Customer Details</h2>
      </div>

      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          <Avatar firstName={customer.first_name} lastName={customer.last_name} size="xl" />
          <div className="flex-1">
            <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">{customer.first_name} {customer.last_name}</h3>
            <p className="text-sm text-slate-500">@{customer.username}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <CustomerStatusBadge status={customer.status} />
              {customer.account_number && <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 font-mono">{customer.account_number}</span>}
              {customer.customer_id && <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400">{customer.customer_id}</span>}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="p-5">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Account Balance</h3>
          {account ? (
            <div className="space-y-2">
              <div className="flex justify-between text-sm"><span className="text-slate-500">Available</span><span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(account.available_balance)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Ledger</span><span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(account.ledger_balance)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Savings</span><span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(account.savings_balance)}</span></div>
            </div>
          ) : <p className="text-sm text-slate-400">No account created yet</p>}
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            {!customer.account_number && (
              <Button variant="primary" size="sm" className="col-span-2" leftIcon={<CreditCard className="h-3.5 w-3.5" />} onClick={() => doAction('Account number assigned', async () => { await bankingApi.assignAccount(customer.id); })} disabled={loading}>
                Assign Account Number
              </Button>
            )}
            <Button variant="primary" size="sm" leftIcon={<DollarSign className="h-3.5 w-3.5" />} onClick={() => setFunding(true)} disabled={!account}>Fund</Button>
            <Button variant="secondary" size="sm" leftIcon={<ShieldOff className="h-3.5 w-3.5" />} onClick={() => doAction('Suspended', async () => { await bankingApi.setCustomerStatus(customer.id, 'suspended'); })} disabled={loading}>Suspend</Button>
            <Button variant="secondary" size="sm" leftIcon={<ShieldCheck className="h-3.5 w-3.5" />} onClick={() => doAction('Reactivated', async () => { await bankingApi.setCustomerStatus(customer.id, 'active'); })} disabled={loading}>Reactivate</Button>
            <Button variant="secondary" size="sm" className="text-danger-600" leftIcon={<Ban className="h-3.5 w-3.5" />} onClick={() => doAction('Blocked', async () => { await bankingApi.setCustomerStatus(customer.id, 'blocked'); })} disabled={loading}>Block</Button>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Security</h3>
          <div className="space-y-2">
            <Button variant="secondary" size="sm" fullWidth leftIcon={<KeyRound className="h-3.5 w-3.5" />} onClick={() => doAction('PIN reset to 1234', async () => { const h = await hashPin('1234'); await bankingApi.resetPin(customer.id, h); })} disabled={loading}>Reset PIN (1234)</Button>
            <Button variant="secondary" size="sm" fullWidth leftIcon={customer.login_enabled ? <Power className="h-3.5 w-3.5" /> : <Power className="h-3.5 w-3.5" />} onClick={() => doAction(customer.login_enabled ? 'Login disabled' : 'Login enabled', async () => { await bankingApi.toggleLogin(customer.id, !customer.login_enabled); })} disabled={loading}>
              {customer.login_enabled ? 'Disable Login' : 'Enable Login'}
            </Button>
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Personal Information</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            ['Phone', customer.phone_number || '—'],
            ['Email/Username', `@${customer.username}`],
            ['Occupation', customer.occupation || '—'],
            ['Nationality', customer.nationality || '—'],
            ['Date of Birth', customer.date_of_birth ? formatDate(customer.date_of_birth) : '—'],
            ['Gender', customer.gender || '—'],
            ['Address', customer.residential_address || '—'],
            ['BVN', customer.bvn || '—'],
            ['Joined', formatDate(customer.effective_registration_at || customer.created_at)],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs text-slate-400 uppercase tracking-wider">{label}</p>
              <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 border-t border-slate-100 dark:border-slate-800 pt-4">
          <p className="text-xs text-slate-400 uppercase tracking-wider">Registration date correction</p>
          <p className="mt-1 text-xs text-slate-500">The actual creation time is retained. Any adjusted date is shown as amended and recorded in audit logs.</p>
          <div className="mt-3 grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <Input label="Effective registration date" type="datetime-local" value={registrationDate} onChange={(e) => setRegistrationDate(e.target.value)} />
            <Input label="Reason" placeholder="Required for audit" value={registrationReason} onChange={(e) => setRegistrationReason(e.target.value)} />
            <Button loading={savingRegistrationDate} onClick={async () => {
              if (!registrationDate || registrationReason.trim().length < 5) {
                toast.error('Correction details required', 'Choose a date and enter a reason of at least 5 characters.');
                return;
              }
              setSavingRegistrationDate(true);
              try {
                await bankingApi.adjustRegistrationDate(customer.id, registrationDate, registrationReason);
                toast.success('Registration date adjusted', 'The change was recorded in the audit log.');
                queryClient.invalidateQueries({ queryKey: ['admin-customer-detail'] });
                queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
                setRegistrationDate('');
                setRegistrationReason('');
              } catch (err) {
                toast.error('Update failed', (err as Error).message);
              } finally {
                setSavingRegistrationDate(false);
              }
            }}>Save correction</Button>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Transactions ({transactions.length})</h3>
        {transactions.length === 0 ? (
          <p className="text-sm text-slate-400">No transactions yet</p>
        ) : (
          <div className="space-y-1 max-h-64 overflow-y-auto scrollbar-thin">
            {transactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <div className="flex items-center gap-2">
                  <span className={cn('text-xs font-semibold', t.type === 'credit' ? 'text-success-600' : 'text-danger-600')}>{t.type === 'credit' ? '+' : '-'}{formatCurrency(t.amount)}</span>
                  <span className="text-sm text-slate-700 dark:text-slate-200 truncate">{t.narration || t.category}</span>
                </div>
                <span className="text-xs text-slate-400 capitalize">{t.category.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Funding modal */}
      {funding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setFunding(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative card p-6 max-w-md w-full">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">Fund Account</h3>
            <p className="text-sm text-slate-500 mb-4">Credit {customer.first_name} {customer.last_name}'s account</p>
            <div className="space-y-4">
              <Input label="Amount ($)" type="number" placeholder="0.00" value={fundAmount} onChange={(e) => setFundAmount(e.target.value)} />
              <Select label="Category" value={fundCategory} onChange={(e) => setFundCategory(e.target.value)}>
                <option value="deposit">Cash Deposit</option>
                <option value="transfer">Bank Transfer</option>
                <option value="salary">Salary</option>
                <option value="bonus">Bonus</option>
                <option value="adjustment">Adjustment</option>
              </Select>
              <Input label="Narration" placeholder="Reason for funding" value={fundNarration} onChange={(e) => setFundNarration(e.target.value)} />
              <div className="flex gap-3">
                <Button variant="secondary" fullWidth onClick={() => setFunding(false)}>Cancel</Button>
                <Button fullWidth loading={loading} onClick={handleFund}>Fund Account</Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

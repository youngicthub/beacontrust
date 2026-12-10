import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight, ArrowDownLeft, Eye, EyeOff, Copy, CreditCard,
  ArrowLeftRight, Download, Plus, TrendingUp, TrendingDown, Wallet,
  PiggyBank, Send, Bell, Users, Shield,
} from 'lucide-react';
import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, CartesianGrid,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCard, SkeletonRow } from '@/components/ui/Skeleton';
import { useAuth } from '@/context/AuthContext';
import { useAccount, useTransactions } from '@/hooks/useCustomerData';
import { useNotifications } from '@/hooks/useNotifications';
import { useToast } from '@/context/ToastContext';
import { formatCurrency, formatDate, timeAgo, cn } from '@/lib/utils';
import { IMAGES } from '@/lib/constants';
import type { Customer } from '@/types';

const quickActions = [
  { label: 'Transfer', icon: Send, to: '/app/transfers', color: 'bg-brand-600' },
  { label: 'Beneficiaries', icon: Users, to: '/app/beneficiaries', color: 'bg-success-600' },
  { label: 'Statements', icon: Download, to: '/app/statements', color: 'bg-warning-600' },
  { label: 'Cards', icon: CreditCard, to: '/app/cards', color: 'bg-brand-500' },
];

export function CustomerDashboard() {
  const { user } = useAuth();
  const { data: account, isLoading: accLoading } = useAccount();
  const { data: transactions = [], isLoading: txnLoading } = useTransactions(10);
  const { notifications } = useNotifications();
  const customer = user?.profile as Customer | null;
  const [showBalance, setShowBalance] = useState(true);
  const toast = useToast();
  const navigate = useNavigate();

  const isPending = customer?.status === 'pending';

  const copyAccountNumber = () => {
    if (account?.account_number) {
      navigator.clipboard.writeText(account.account_number);
      toast.success('Copied', 'Account number copied to clipboard');
    }
  };

  // Chart data
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dayTxns = transactions.filter((t) => {
      const td = new Date(t.created_at);
      return td.toDateString() === d.toDateString();
    });
    const credits = dayTxns.filter((t) => t.type === 'credit').reduce((s, t) => s + Number(t.amount), 0);
    const debits = dayTxns.filter((t) => t.type === 'debit').reduce((s, t) => s + Number(t.amount), 0);
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), credits, debits };
  });

  const categoryData = transactions.reduce((acc, t) => {
    const cat = t.category;
    if (!acc[cat]) acc[cat] = 0;
    acc[cat] += Number(t.amount);
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryData).slice(0, 6).map(([name, value]) => ({ name, value }));
  const pieColors = ['#0284c7', '#38bdf8', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  if (isPending) {
    return <PendingDashboard customer={customer} />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Welcome back, {customer?.first_name}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here is your account overview for today.</p>
      </motion.div>

      {/* Balance cards */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Main balance card */}
        {accLoading ? (
          <SkeletonCard className="lg:col-span-2" />
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="lg:col-span-2">
            <div className="relative overflow-hidden rounded-2xl bg-brand-gradient-soft text-white p-6 shadow-xl">
              <div className="absolute inset-0 bg-mesh opacity-40" />
              <div className="relative">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-brand-200">Available Balance</p>
                    <div className="mt-1.5 flex items-center gap-3">
                      <h3 className="font-display text-3xl font-bold">
                        {showBalance ? formatCurrency(account?.available_balance || 0) : '$ • • • • • •'}
                      </h3>
                      <button onClick={() => setShowBalance(!showBalance)} className="text-brand-200 hover:text-white">
                        {showBalance ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm">
                    <Wallet className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-brand-200">Account Number</p>
                    <button onClick={copyAccountNumber} className="mt-1 flex items-center gap-2 font-mono text-sm font-semibold hover:bg-white/10 px-2 py-1 rounded-lg transition-colors">
                      {account?.account_number || '—'}
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-brand-200">Customer ID</p>
                    <p className="mt-1 font-mono text-sm font-semibold">{customer?.customer_id || '—'}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Side balances */}
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-5">
          {accLoading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : (
            <>
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <Wallet className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-400">Ledger</span>
                </div>
                <p className="mt-3 text-xs text-slate-500">Ledger Balance</p>
                <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                  {showBalance ? formatCurrency(account?.ledger_balance || 0) : '$ • • • •'}
                </p>
              </Card>
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-50 dark:bg-success-700/20 text-success-600">
                    <PiggyBank className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-400">Savings</span>
                </div>
                <p className="mt-3 text-xs text-slate-500">Savings Balance</p>
                <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                  {showBalance ? formatCurrency(account?.savings_balance || 0) : '$ • • • •'}
                </p>
              </Card>
            </>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickActions.map((action, i) => (
          <motion.button
            key={action.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => navigate(action.to)}
            className="card card-hover p-4 flex flex-col items-center gap-2 text-center"
          >
            <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl text-white', action.color)}>
              <action.icon className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{action.label}</span>
          </motion.button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Spending chart */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Weekly Activity</h3>
              <p className="text-xs text-slate-500">Credits vs debits over the last 7 days</p>
            </div>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-success-500" />Credits</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-danger-500" />Debits</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={last7Days}>
              <defs>
                <linearGradient id="colorCredit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorDebit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                formatter={((v: unknown) => formatCurrency(Number(v))) as never}
              />
              <Area type="monotone" dataKey="credits" stroke="#10B981" strokeWidth={2} fill="url(#colorCredit)" />
              <Area type="monotone" dataKey="debits" stroke="#EF4444" strokeWidth={2} fill="url(#colorDebit)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Category breakdown */}
        <Card className="p-5">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Spending by Category</h3>
          <p className="text-xs text-slate-500 mb-4">Where your money went</p>
          {pieData.length === 0 ? (
            <EmptyState icon={<TrendingDown className="h-6 w-6" />} title="No data yet" description="Your spending breakdown will appear here." />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                </Pie>
                <Tooltip formatter={((v: unknown) => formatCurrency(Number(v))) as never} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="mt-3 space-y-1.5">
            {pieData.slice(0, 4).map((d, i) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 capitalize text-slate-600 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: pieColors[i] }} />
                  {d.name.replace('_', ' ')}
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(d.value)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent transactions + notifications */}
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Recent Transactions</h3>
            <Button to="/app/statements" variant="ghost" size="sm" rightIcon={<ArrowUpRight className="h-4 w-4" />}>View all</Button>
          </div>
          {txnLoading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <SkeletonRow key={i} />)}</div>
          ) : transactions.length === 0 ? (
            <EmptyState icon={<ArrowLeftRight className="h-6 w-6" />} title="No transactions yet" description="Your transactions will appear here once you start banking." />
          ) : (
            <div className="space-y-1">
              {transactions.slice(0, 7).map((t) => (
                <div key={t.id} className="flex items-center gap-3 py-2.5 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', t.type === 'credit' ? 'bg-success-50 dark:bg-success-700/20 text-success-600' : 'bg-danger-50 dark:bg-danger-700/20 text-danger-600')}>
                    {t.type === 'credit' ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{t.narration || t.category}</p>
                    <p className="text-xs text-slate-500">{formatDate(t.created_at, true)}</p>
                  </div>
                  <div className="text-right">
                    <p className={cn('text-sm font-semibold', t.type === 'credit' ? 'text-success-600' : 'text-slate-900 dark:text-white')}>
                      {t.type === 'credit' ? '+' : '-'}{formatCurrency(t.amount)}
                    </p>
                    <p className="text-xs text-slate-400 capitalize">{t.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Notifications</h3>
            <Bell className="h-5 w-5 text-slate-400" />
          </div>
          {notifications.length === 0 ? (
            <EmptyState icon={<Bell className="h-6 w-6" />} title="No notifications" description="You are all caught up." />
          ) : (
            <div className="space-y-2">
              {notifications.slice(0, 5).map((n) => (
                <div key={n.id} className={cn('p-3 rounded-xl border', n.is_read ? 'border-slate-100 dark:border-slate-800' : 'border-brand-100 dark:border-brand-800 bg-brand-50/50 dark:bg-brand-900/10')}>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{n.message}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{timeAgo(n.created_at)}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Monthly bar chart */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Monthly Analytics</h3>
            <p className="text-xs text-slate-500">Credit and debit volumes over the last 6 months</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={[
            { month: 'Feb', credits: 420000, debits: 280000 },
            { month: 'Mar', credits: 510000, debits: 340000 },
            { month: 'Apr', credits: 380000, debits: 410000 },
            { month: 'May', credits: 620000, debits: 290000 },
            { month: 'Jun', credits: 480000, debits: 370000 },
            { month: 'Jul', credits: 540000, debits: 320000 },
          ]}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip formatter={((v: unknown) => formatCurrency(Number(v))) as never} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            <Bar dataKey="credits" fill="#10B981" radius={[6, 6, 0, 0]} />
            <Bar dataKey="debits" fill="#38bdf8" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function PendingDashboard({ customer }: { customer: Customer | null }) {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Welcome, {customer?.first_name}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your application is under review.</p>
      </motion.div>

      <Card className="p-8 text-center overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 to-transparent dark:from-brand-900/20" />
        <div className="relative">
          <div className="mx-auto h-32 w-32 rounded-2xl overflow-hidden mb-4 ring-4 ring-white dark:ring-slate-800 shadow-lg">
            <img src={IMAGES.skyline2} alt="Welcome" className="h-full w-full object-cover" />
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-warning-50 dark:bg-warning-700/20 text-warning-600 mb-3">
            <Shield className="h-6 w-6" />
          </div>
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">Account Pending Approval</h3>
          <p className="mt-2 max-w-md mx-auto text-sm text-slate-500 dark:text-slate-400">
            Thank you for opening an account with Beacon Trust. Our team is reviewing your application.
            You will be notified once your account is approved. In the meantime, you can:
          </p>
          <div className="mt-6 grid sm:grid-cols-3 gap-3 max-w-lg mx-auto">
            <Button to="/app/profile" variant="secondary" size="sm">Edit Profile</Button>
            <Button to="/app/profile" variant="secondary" size="sm">Upload KYC</Button>
            <Button to="/app/support" variant="secondary" size="sm">Contact Support</Button>
          </div>
        </div>
      </Card>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: Shield, title: 'Profile Status', value: 'Pending Review', color: 'text-warning-600 bg-warning-50 dark:bg-warning-700/20' },
          { icon: TrendingUp, title: 'Available Balance', value: '$0.00', color: 'text-slate-600 bg-slate-100 dark:bg-slate-800' },
          { icon: CreditCard, title: 'Account Number', value: 'Not assigned', color: 'text-slate-600 bg-slate-100 dark:bg-slate-800' },
        ].map((s) => (
          <Card key={s.title} className="p-5">
            <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl mb-3', s.color)}>
              <s.icon className="h-5 w-5" />
            </div>
            <p className="text-xs text-slate-500">{s.title}</p>
            <p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">{s.value}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

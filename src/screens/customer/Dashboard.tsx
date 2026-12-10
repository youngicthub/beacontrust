import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Eye, EyeOff, Copy, CreditCard,
  Download, Plus, TrendingUp, TrendingDown, Wallet,
  PiggyBank, Send, Bell, Users, Shield, Banknote, ArrowDownLeft, ArrowUpRight, Sparkles, MessageCircle, UserRound, ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, CartesianGrid,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/AppButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCard } from '@/components/ui/AppSkeleton';
import { useAuth } from '@/context/AuthContext';
import { useAccount, useTransactions } from '@/hooks/useCustomerData';
import { useNotifications } from '@/hooks/useNotifications';
import { useToast } from '@/context/ToastContext';
import { formatCurrency, timeAgo, cn, maskAccountNumber } from '@/lib/utils';
import { IMAGES } from '@/lib/constants';
import type { Customer } from '@/types';

const quickActions = [
  { label: 'Transfer', icon: Send, to: '/app/transfers', color: 'bg-brand-600' },
  { label: 'Beneficiaries', icon: Users, to: '/app/beneficiaries', color: 'bg-success-600' },
  { label: 'Statements', icon: Download, to: '/app/statements', color: 'bg-warning-600' },
  { label: 'Cards', icon: CreditCard, to: '/app/cards', color: 'bg-brand-500' },
  { label: 'Loans', icon: Banknote, to: '/app/loans', color: 'bg-violet-600' },
];

export function CustomerDashboard() {
  const { user } = useAuth();
  const { data: account, isLoading: accLoading } = useAccount();
  const { data: transactions = [] } = useTransactions(10);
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
  const totalCredits = transactions.filter((t) => t.type === 'credit').reduce((sum, t) => sum + Number(t.amount), 0);
  const totalDebits = transactions.filter((t) => t.type === 'debit').reduce((sum, t) => sum + Number(t.amount), 0);

  if (isPending) {
    return <PendingDashboard customer={customer} />;
  }

  return (
    <>
    <MobileDashboard customer={customer} account={account} showBalance={showBalance} setShowBalance={setShowBalance} copyAccountNumber={copyAccountNumber} navigate={navigate} />
    <div className="hidden space-y-6 lg:block">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Personal banking</p><h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Welcome back, {customer?.first_name}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here is your account overview for today.</p></div>
          <div className="flex items-center gap-2 text-xs text-slate-500"><Sparkles className="h-4 w-4 text-warning-500" /> Your money, made simpler</div>
        </div>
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
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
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

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-900/20"><ArrowDownLeft className="h-4 w-4" /></div><div><p className="text-xs text-slate-500">Recent credits</p><p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">{formatCurrency(totalCredits)}</p></div></div></Card>
        <Card className="p-4"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-danger-50 text-danger-600 dark:bg-danger-900/20"><ArrowUpRight className="h-4 w-4" /></div><div><p className="text-xs text-slate-500">Recent spending</p><p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">{formatCurrency(totalDebits)}</p></div></div></Card>
        <Card className="p-4"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/20"><Shield className="h-4 w-4" /></div><div><p className="text-xs text-slate-500">Account protection</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{customer?.login_enabled ? 'Login protected' : 'Login restricted'}</p></div></div></Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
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

      {/* Notifications */}
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-1 p-5">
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
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4"><div><h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Recent activity</h3><p className="text-xs text-slate-500">Your latest account movements</p></div><Button to="/app/statements" variant="ghost" size="sm">View statements</Button></div>
          {transactions.length === 0 ? <EmptyState icon={<Wallet className="h-6 w-6" />} title="No activity yet" description="Your recent transactions will appear here." /> : <div className="space-y-2">{transactions.slice(0, 5).map((t) => <div key={t.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-slate-800/50"><div className={cn('flex h-9 w-9 items-center justify-center rounded-xl', t.type === 'credit' ? 'bg-success-50 text-success-600' : 'bg-danger-50 text-danger-600')}>{t.type === 'credit' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-900 dark:text-white">{t.narration || t.category}</p><p className="text-xs text-slate-500">{timeAgo(t.effective_at || t.created_at)}</p></div><p className={cn('text-sm font-semibold', t.type === 'credit' ? 'text-success-600' : 'text-slate-900 dark:text-white')}>{t.type === 'credit' ? '+' : '-'}{formatCurrency(Number(t.amount))}</p></div>)}</div>}
        </Card>
      </div>

      {/* Monthly bar chart */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Monthly Analytics</h3>
            <p className="text-xs text-slate-500">A quick guide to your next best banking actions</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={[{ month: 'Credits', value: totalCredits }, { month: 'Spending', value: totalDebits }, { month: 'Balance', value: Number(account?.available_balance || 0) }]}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip formatter={((v: unknown) => formatCurrency(Number(v))) as never} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            <Bar dataKey="value" fill="#0284c7" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
    </>
  );
}

function MobileDashboard({
  customer, account, showBalance, setShowBalance, copyAccountNumber, navigate,
}: {
  customer: Customer | null;
  account: { account_number?: string | null; available_balance?: number } | null | undefined;
  showBalance: boolean;
  setShowBalance: (value: boolean) => void;
  copyAccountNumber: () => void;
  navigate: (to: string) => void;
}) {
  const firstName = customer?.first_name || 'there';
  return <div className="space-y-6 lg:hidden">
    <div className="flex items-center justify-between pt-1">
      <div className="flex items-center gap-5 text-slate-700 dark:text-slate-200">
        <button onClick={() => navigate('/app/notifications')} aria-label="Messages"><MessageCircle className="h-6 w-6" /></button>
        <button onClick={() => navigate('/app/cards')} aria-label="Cards"><CreditCard className="h-6 w-6" /></button>
      </div>
      <button onClick={() => navigate('/app/profile')} className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" aria-label="Profile"><UserRound className="h-5 w-5" /><span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-brand-600 ring-2 ring-slate-50 dark:ring-slate-950" /></button>
    </div>
    <div>
      <h2 className="text-[2rem] font-semibold tracking-tight text-slate-950 dark:text-white">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {firstName}</h2>
      <p className="mt-1 text-base text-slate-600 dark:text-slate-400">{new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })}</p>
    </div>
    <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 scrollbar-thin">
      <button onClick={() => navigate('/app/transfers')} className="flex h-12 min-w-20 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-2xl text-brand-700 shadow-sm dark:border-slate-700 dark:bg-slate-900">+</button>
      {[['Deposit checks', '/app/statements'], ['Pay bills', '/app/transfers'], ['See bill activity', '/app/statements']].map(([label, to]) => <button key={label} onClick={() => navigate(to)} className="h-12 shrink-0 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-brand-800 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-brand-300">{label}</button>)}
    </div>
    <button onClick={() => navigate('/app/statements')} className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <span className="text-4xl">💡</span><span className="flex-1"><span className="block text-lg font-semibold text-slate-900 dark:text-white">Today's Snapshot</span><span className="mt-1 block max-w-[230px] text-sm leading-5 text-slate-500">Insights about your money, at-a-glance</span></span><ChevronRight className="h-5 w-5 text-slate-900 dark:text-white" />
    </button>
    <div>
      <div className="mb-3 flex items-center justify-between"><h3 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Accounts</h3><button onClick={() => navigate('/app/statements')} className="text-2xl leading-none text-slate-500">···</button></div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-[#173f82] px-5 py-4 text-lg font-semibold text-white">Bank accounts (1)</div>
        <div className="p-5">
          <button onClick={copyAccountNumber} className="flex w-full items-center gap-1 text-left text-base font-medium text-slate-800 dark:text-slate-200">TOTAL CHECKING ({maskAccountNumber(account?.account_number || '—')}) <ChevronRight className="h-4 w-4" /></button>
          <div className="mt-5 flex items-end justify-between"><div className="text-xs text-slate-400">Available balance</div><div className="flex items-center gap-2"><span className="text-3xl font-medium text-slate-950 dark:text-white">{showBalance ? formatCurrency(account?.available_balance || 0) : '$ • • • •'}</span><button onClick={() => setShowBalance(!showBalance)} aria-label="Toggle balance"><Eye className="h-4 w-4 text-slate-500" /></button></div></div>
        </div>
        <button onClick={() => navigate('/app/beneficiaries')} className="flex w-full items-center justify-between border-t border-slate-200 px-5 py-4 text-left text-base font-semibold text-slate-900 dark:border-slate-800 dark:text-white">Link external accounts <ChevronRight className="h-5 w-5" /></button>
      </div>
    </div>
    <div><h3 className="mb-4 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Open an account</h3><div className="grid grid-cols-4 gap-3">{[[CreditCard, 'Cards', '/app/cards'], [Banknote, 'Loans', '/app/loans'], [PiggyBank, 'Savings', '/app/statements'], [Wallet, 'More', '/app/profile']].map(([Icon, label, to]) => <button key={label as string} onClick={() => navigate(to as string)} className="flex flex-col items-center gap-2 text-center text-xs font-medium text-slate-600 dark:text-slate-300"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-brand-700 dark:bg-brand-900/30"><Icon className="h-6 w-6" /></span>{label as string}</button>)}</div></div>
  </div>;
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

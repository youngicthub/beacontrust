import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, UserCheck, UserX, Shield, TrendingUp, TrendingDown, ArrowLeftRight,
  Globe, Clock, Wallet, DollarSign, Activity, AlertCircle,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip,
  BarChart, Bar, CartesianGrid, PieChart, Pie, Cell,
} from 'recharts';
import { Card } from '@/components/ui/AppCard';
import { Button } from '@/components/ui/AppButton';
import { Avatar } from '@/components/ui/AppAvatar';
import { CustomerStatusBadge, TxnStatusBadge } from '@/components/ui/AppBadge';
import { SkeletonCard } from '@/components/ui/AppSkeleton';
import { useAdminStats, useAdminCustomers, useAdminTransactions } from '@/hooks/useAdminData';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import type { Admin } from '@/types';

const statCards = [
  { key: 'totalCustomers', label: 'Total Customers', icon: Users, color: 'bg-brand-50 dark:bg-brand-900/30 text-brand-600' },
  { key: 'pendingApprovals', label: 'Pending Approvals', icon: UserCheck, color: 'bg-warning-50 dark:bg-warning-700/20 text-warning-600' },
  { key: 'activeAccounts', label: 'Active Accounts', icon: Shield, color: 'bg-success-50 dark:bg-success-700/20 text-success-600' },
  { key: 'suspendedAccounts', label: 'Suspended', icon: UserX, color: 'bg-warning-50 dark:bg-warning-700/20 text-warning-600' },
  { key: 'blockedAccounts', label: 'Blocked', icon: AlertCircle, color: 'bg-danger-50 dark:bg-danger-700/20 text-danger-600' },
  { key: 'todayRegistrations', label: "Today's Registrations", icon: Clock, color: 'bg-brand-50 dark:bg-brand-900/30 text-brand-600' },
];

export function AdminDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading } = useAdminStats();
  const { data: customers = [] } = useAdminCustomers();
  const { data: transactions = [] } = useAdminTransactions();
  const navigate = useNavigate();
  const admin = user?.profile as Admin | null;

  const monthlyData = [
    { month: 'Feb', deposits: 4200000, withdrawals: 2800000, transfers: 1500000 },
    { month: 'Mar', deposits: 5100000, withdrawals: 3400000, transfers: 2200000 },
    { month: 'Apr', deposits: 3800000, withdrawals: 4100000, transfers: 1800000 },
    { month: 'May', deposits: 6200000, withdrawals: 2900000, transfers: 3100000 },
    { month: 'Jun', deposits: 4800000, withdrawals: 3700000, transfers: 2400000 },
    { month: 'Jul', deposits: 5400000, withdrawals: 3200000, transfers: 2800000 },
  ];

  const statusData = [
    { name: 'Active', value: stats?.activeAccounts || 0, color: '#10B981' },
    { name: 'Pending', value: stats?.pendingApprovals || 0, color: '#F59E0B' },
    { name: 'Suspended', value: stats?.suspendedAccounts || 0, color: '#F59E0B' },
    { name: 'Blocked', value: stats?.blockedAccounts || 0, color: '#EF4444' },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Welcome, {admin?.full_name?.split(' ')[0] || 'Admin'}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Beacon Trust administration overview</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {isLoading ? (
          [...Array(6)].map((_, i) => <SkeletonCard key={i} />)
        ) : (
          statCards.map((s, i) => (
            <motion.div key={s.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="p-4">
                <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl mb-3', s.color)}>
                  <s.icon className="h-5 w-5" />
                </div>
                <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">{(stats as unknown as Record<string, number>)?.[s.key] || 0}</p>
                <p className="mt-0.5 text-xs text-slate-500">{s.label}</p>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Financial stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Deposits', value: stats?.totalDeposits || 0, icon: TrendingUp, color: 'text-success-600' },
          { label: 'Total Withdrawals', value: stats?.totalWithdrawals || 0, icon: TrendingDown, color: 'text-danger-600' },
          { label: 'Total Transfers', value: stats?.totalTransfers || 0, icon: ArrowLeftRight, color: 'text-brand-600' },
          { label: 'Revenue (est.)', value: stats?.revenue || 0, icon: DollarSign, color: 'text-success-600' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="p-5">
              <div className="flex items-center justify-between mb-2">
                <s.icon className={cn('h-5 w-5', s.color)} />
                <span className="text-xs text-slate-400">{s.label}</span>
              </div>
              <p className="font-display text-xl font-bold text-slate-900 dark:text-white">{formatCurrency(s.value)}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">Financial Activity</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="aDep" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10B981" stopOpacity={0.3} /><stop offset="95%" stopColor="#10B981" stopOpacity={0} /></linearGradient>
                <linearGradient id="aWd" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} /><stop offset="95%" stopColor="#EF4444" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000000}M`} />
              <Tooltip formatter={((v: unknown) => formatCurrency(Number(v))) as never} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey="deposits" stroke="#10B981" strokeWidth={2} fill="url(#aDep)" />
              <Area type="monotone" dataKey="withdrawals" stroke="#EF4444" strokeWidth={2} fill="url(#aWd)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">Customer Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {statusData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-1.5">
            {statusData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                  {d.name}
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">{d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent customers + transactions */}
      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Recent Customers</h3>
            <Button to="/admin/customers" variant="ghost" size="sm">View all</Button>
          </div>
          <div className="space-y-2">
            {customers.slice(0, 6).map((c) => (
              <div key={c.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer" onClick={() => navigate(`/admin/customers/${c.id}`)}>
                <Avatar firstName={c.first_name} lastName={c.last_name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{c.first_name} {c.last_name}</p>
                  <p className="text-xs text-slate-500 truncate">@{c.username} · {formatDate(c.created_at)}</p>
                </div>
                <CustomerStatusBadge status={c.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Recent Transactions</h3>
            <Button to="/admin/transactions" variant="ghost" size="sm">View all</Button>
          </div>
          <div className="space-y-2">
            {transactions.slice(0, 6).map((t) => (
              <div key={t.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', t.type === 'credit' ? 'bg-success-50 dark:bg-success-700/20 text-success-600' : 'bg-danger-50 dark:bg-danger-700/20 text-danger-600')}>
                  {t.type === 'credit' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{t.narration || t.category}</p>
                  <p className="text-xs text-slate-500 truncate font-mono">{t.reference}</p>
                </div>
                <div className="text-right">
                  <p className={cn('text-sm font-semibold', t.type === 'credit' ? 'text-success-600' : 'text-slate-900 dark:text-white')}>
                    {t.type === 'credit' ? '+' : '-'}{formatCurrency(t.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Pending alerts */}
      {(stats?.pendingApprovals || 0) > 0 && (
        <Card className="p-5 border-warning-200 dark:border-warning-700/30 bg-warning-50/30 dark:bg-warning-700/5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning-100 dark:bg-warning-700/20 text-warning-600">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-slate-900 dark:text-white">{stats?.pendingApprovals} pending account approval{stats?.pendingApprovals !== 1 ? 's' : ''}</p>
              <p className="text-xs text-slate-500">Review and approve customer applications</p>
            </div>
            <Button to="/admin/approvals" variant="primary" size="sm">Review now</Button>
          </div>
        </Card>
      )}
    </div>
  );
}

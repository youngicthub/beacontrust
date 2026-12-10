import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ArrowLeftRight, Users, FileText, Settings, User,
  LogOut, Menu, X, Sun, Moon, Shield, Globe, HelpCircle, CreditCard, Banknote,
  MessageCircle, LineChart,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { CustomerStatusBadge } from '@/components/ui/Badge';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';
import type { Customer } from '@/types';

const navItems = [
  { label: 'Dashboard', to: '/app', icon: LayoutDashboard, end: true },
  { label: 'Transfers', to: '/app/transfers', icon: ArrowLeftRight },
  { label: 'Beneficiaries', to: '/app/beneficiaries', icon: Users },
  { label: 'Cards', to: '/app/cards', icon: CreditCard },
  { label: 'Loans', to: '/app/loans', icon: Banknote },
  { label: 'Statements', to: '/app/statements', icon: FileText },
  { label: 'Profile', to: '/app/profile', icon: User },
  { label: 'Settings', to: '/app/settings', icon: Settings },
  { label: 'Support', to: '/app/support', icon: HelpCircle },
];

export function CustomerLayout() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const customer = user?.profile as Customer | null;

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const isPending = customer?.status === 'pending';
  const isHome = location.pathname === '/app';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 flex-col fixed inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 no-print">
        <div className="flex h-16 items-center px-5 border-b border-slate-100 dark:border-slate-800">
          <Logo size="sm" />
        </div>
        <nav className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              <span className="flex-1">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800">
            {customer && <Avatar firstName={customer.first_name} lastName={customer.last_name} size="sm" src={customer.avatar_url} />}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{customer ? `${customer.first_name} ${customer.last_name}` : 'User'}</p>
              <p className="text-xs text-slate-500 truncate">{customer?.username}</p>
            </div>
          </div>
          <button onClick={handleSignOut} className="mt-2 flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-700/10 transition-colors">
            <LogOut className="h-5 w-5" /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden no-print">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="absolute left-0 top-0 h-full w-72 bg-white dark:bg-slate-900 shadow-2xl flex flex-col">
              <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100 dark:border-slate-800">
                <Logo size="sm" />
                <button onClick={() => setMobileOpen(false)} className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                {navItems.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMobileOpen(false)} className={({ isActive }) => cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors', isActive ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800')}>
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                  </NavLink>
                ))}
              </nav>
              <div className="p-3 border-t border-slate-100 dark:border-slate-800">
                <button onClick={handleSignOut} className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-700/10"><LogOut className="h-5 w-5" /> Sign out</button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top bar */}
        <header className={cn('sticky top-0 z-30 glass border-b border-slate-200/50 dark:border-slate-800/50 no-print', isHome && 'hidden lg:block')}>
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="lg:hidden h-9 w-9 flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"><Menu className="h-5 w-5" /></button>
              <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-white hidden sm:block">
                {navItems.find((n) => n.to === location.pathname || (n.to !== '/app' && location.pathname.startsWith(n.to)))?.label || 'Dashboard'}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              {customer && <CustomerStatusBadge status={customer.status} />}
              <button onClick={toggleTheme} className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="Toggle theme">
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {isPending && (
            <div className="bg-warning-50 dark:bg-warning-700/10 border-t border-warning-100 dark:border-warning-700/20 px-4 sm:px-6 py-2.5 flex items-center gap-2">
              <Shield className="h-4 w-4 text-warning-600 shrink-0" />
              <p className="text-xs text-warning-700 dark:text-warning-500">Your account is pending approval. You can update your profile and upload KYC documents. Banking features will be available once approved.</p>
            </div>
          )}
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-8">
          <Outlet />
        </main>
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/95 lg:hidden">
          {[[LayoutDashboard, 'Accounts', '/app'], [ArrowLeftRight, 'Pay & transfer', '/app/transfers'], [LineChart, 'Plan & track', '/app/statements'], [User, 'Profile', '/app/profile']].map(([Icon, label, to]) => <NavLink key={label as string} to={to as string} end={to === '/app'} className={({ isActive }) => cn('flex min-h-14 flex-col items-center gap-1 text-[11px] font-medium', isActive ? 'text-brand-700 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400')}><Icon className="h-6 w-6" />{label as string}</NavLink>)}
        </nav>
      </div>
    </div>
  );
}

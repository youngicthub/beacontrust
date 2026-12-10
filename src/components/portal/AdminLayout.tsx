import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, UserCheck, Users, ArrowLeftRight, Wallet, ScrollText,
  Settings, LogOut, Menu, X, Sun, Moon, Shield, Globe, HelpCircle, FileCheck, BadgeCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';
import type { Admin } from '@/types';

const navItems = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Approvals', to: '/admin/approvals', icon: UserCheck },
  { label: 'Applications', to: '/admin/applications', icon: FileCheck },
  { label: 'KYC Review', to: '/admin/kyc', icon: BadgeCheck },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Transactions', to: '/admin/transactions', icon: ArrowLeftRight },
  { label: 'Funding', to: '/admin/funding', icon: Wallet },
  { label: 'Transfers', to: '/admin/international', icon: Globe },
  { label: 'Audit Logs', to: '/admin/audit', icon: ScrollText },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export function AdminLayout() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const admin = user?.profile as Admin | null;

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <aside className="hidden lg:flex w-64 flex-col fixed inset-y-0 bg-slate-900 dark:bg-slate-950 border-r border-slate-800 no-print">
        <div className="flex h-16 items-center px-5 border-b border-slate-800">
          <Logo size="sm" variant="light" />
        </div>
        <div className="px-3 py-2">
          <span className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-600/20 text-brand-400 text-xs font-semibold">
            <Shield className="h-3.5 w-3.5" /> Admin Portal
          </span>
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
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-800">
            {admin && <Avatar firstName={admin.full_name.split(' ')[0]} lastName={admin.full_name.split(' ')[1] || 'A'} size="sm" />}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{admin?.full_name || 'Admin'}</p>
              <p className="text-xs text-slate-400 truncate capitalize">{admin?.role || 'admin'}</p>
            </div>
          </div>
          <button onClick={handleSignOut} className="mt-2 flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-danger-400 hover:bg-danger-500/10 transition-colors">
            <LogOut className="h-5 w-5" /> Sign out
          </button>
        </div>
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden no-print">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="absolute left-0 top-0 h-full w-72 bg-slate-900 flex flex-col">
              <div className="flex h-16 items-center justify-between px-5 border-b border-slate-800">
                <Logo size="sm" variant="light" />
                <button onClick={() => setMobileOpen(false)} className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800"><X className="h-5 w-5" /></button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                {navItems.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMobileOpen(false)} className={({ isActive }) => cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors', isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white')}>
                    <item.icon className="h-5 w-5 shrink-0" />
                    {item.label}
                  </NavLink>
                ))}
              </nav>
              <div className="p-3 border-t border-slate-800">
                <button onClick={handleSignOut} className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-danger-400 hover:bg-danger-500/10"><LogOut className="h-5 w-5" /> Sign out</button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 glass border-b border-slate-200/50 dark:border-slate-800/50 no-print">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="lg:hidden h-9 w-9 flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"><Menu className="h-5 w-5" /></button>
              <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-white hidden sm:block">
                {navItems.find((n) => n.to === location.pathname || (n.to !== '/admin' && location.pathname.startsWith(n.to)))?.label || 'Dashboard'}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/" className="text-sm text-slate-500 hover:text-brand-600 transition-colors hidden sm:block">View site</Link>
              <button onClick={toggleTheme} className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="Toggle theme">
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

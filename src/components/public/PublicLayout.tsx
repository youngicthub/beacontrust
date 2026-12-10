import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, ArrowRight, Shield, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/AppButton';
import { useTheme } from '@/context/ThemeContext';
import { BANK_INFO } from '@/lib/constants';
import { cn } from '@/lib/utils';

const navLinks = [
  { label: 'Personal', to: '/personal' },
  { label: 'Business', to: '/business' },
  { label: 'Cards', to: '/cards' },
  { label: 'Loans', to: '/loans' },
  { label: 'Investments', to: '/investments' },
  { label: 'About', to: '/about' },
  { label: 'Support', to: '/support' },
];

export function PublicLayout() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Top bar */}
      <div className="hidden lg:block bg-brand-900 text-brand-100 text-xs">
        <div className="mx-auto max-w-7xl px-6 py-2 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{BANK_INFO.phone}</span>
            <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{BANK_INFO.email}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5" />Internationally Regulated</span>
            <Link to="/login" className="hover:text-white transition-colors">Customer Login</Link>
            <Link to="/admin/login" className="hover:text-white transition-colors">Admin</Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className={cn(
        'sticky top-0 z-40 transition-all duration-300 no-print',
        scrolled ? 'glass shadow-sm' : 'bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800'
      )}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Logo size="md" />
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => cn(
                    'px-3.5 py-2 text-sm font-medium rounded-lg transition-colors',
                    isActive ? 'text-brand-600 bg-brand-50 dark:bg-brand-900/30' : 'text-slate-600 dark:text-slate-300 hover:text-brand-600 hover:bg-slate-50 dark:hover:bg-slate-800'
                  )}
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <Button to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">Sign in</Button>
              <Button to="/register" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />} className="hidden sm:inline-flex">
                Open Account
              </Button>
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden h-9 w-9 flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden no-print">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 h-full w-80 max-w-[85%] bg-white dark:bg-slate-900 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
                <Logo size="sm" />
                <button onClick={() => setMobileOpen(false)} className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) => cn(
                      'block px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                      isActive ? 'text-brand-600 bg-brand-50 dark:bg-brand-900/30' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    )}
                  >
                    {link.label}
                  </NavLink>
                ))}
                <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <Button to="/login" variant="secondary" fullWidth>Sign in</Button>
                  <Button to="/register" fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>Open Account</Button>
                </div>
              </nav>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="flex-1">
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  );
}

function PublicFooter() {
  return (
    <footer className="bg-brand-950 text-slate-300 no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          <div className="col-span-2 lg:col-span-1">
            <Logo variant="light" size="md" />
            <p className="mt-4 text-sm text-slate-400 max-w-xs">
              Modern digital banking built for individuals, families, and businesses across Africa and beyond.
            </p>
            <div className="mt-5 flex gap-2">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          <FooterCol title="Banking" links={[
            { label: 'Personal Banking', to: '/personal' },
            { label: 'Business Banking', to: '/business' },
            { label: 'Savings Accounts', to: '/personal' },
            { label: 'Current Accounts', to: '/personal' },
            { label: 'Mobile Banking', to: '/mobile' },
          ]} />
          <FooterCol title="Products" links={[
            { label: 'Debit Cards', to: '/cards' },
            { label: 'Credit Cards', to: '/cards' },
            { label: 'Loans', to: '/loans' },
            { label: 'Investments', to: '/investments' },
            { label: 'International', to: '/international' },
          ]} />
          <FooterCol title="Company" links={[
            { label: 'About Us', to: '/about' },
            { label: 'Careers', to: '/careers' },
            { label: 'Blog', to: '/blog' },
            { label: 'Contact', to: '/contact' },
            { label: 'Support', to: '/support' },
          ]} />
          <FooterCol title="Legal" links={[
            { label: 'Privacy Policy', to: '/privacy' },
            { label: 'Terms & Conditions', to: '/terms' },
            { label: 'Cookie Policy', to: '/cookies' },
            { label: 'FAQs', to: '/faqs' },
          ]} />
        </div>
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 text-xs text-slate-400">
            <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{BANK_INFO.address}</span>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} {BANK_INFO.name}. All rights reserved. An international banking institution.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-white">{title}</h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link to={link.to} className="text-sm text-slate-400 hover:text-white transition-colors">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

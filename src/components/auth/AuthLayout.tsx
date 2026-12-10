import { Outlet, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, ArrowRight, CheckCircle2, TrendingUp, Lock } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/AppButton';
import { useTheme } from '@/context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  sideImage: string;
}

export function AuthLayout({ title, subtitle, sideImage }: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950">
      {/* Left side - form */}
      <div className="flex-1 flex flex-col">
        <header className="flex items-center justify-between p-6">
          <Logo size="md" />
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link to="/" className="text-sm font-medium text-slate-500 hover:text-brand-600 transition-colors">Back to home</Link>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">{title}</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
            <div className="mt-8">
              <Outlet />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right side - branding */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[40%] relative bg-brand-gradient-soft text-white overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        <div className="relative flex flex-col justify-between p-12 w-full">
          <div>
            <h2 className="font-display text-4xl font-bold leading-tight text-balance">
              Banking that moves with you.
            </h2>
            <p className="mt-4 text-brand-100 text-lg max-w-md">
              Join 2.4 million customers who trust Beacon Trust with their money.
            </p>
          </div>
          <div className="relative rounded-3xl overflow-hidden shadow-2xl my-8">
            <img src={sideImage} alt="Banking" className="w-full h-64 object-cover" />
          </div>
          <div className="space-y-4">
            {[
              { icon: Lock, text: 'Bank-grade security on every transaction' },
              { icon: TrendingUp, text: 'Instant transfers to any bank, 24/7' },
              { icon: Shield, text: 'Globally regulated · International banking' },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm">
                  <f.icon className="h-5 w-5" />
                </div>
                <span className="text-sm text-brand-100">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

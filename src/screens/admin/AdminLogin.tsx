import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Shield, Eye, EyeOff, AtSign, KeyRound, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { adminEmail } from '@/lib/auth';

const schema = z.object({
  username: z.string().min(1, 'Enter your admin email'),
  password: z.string().min(1, 'Enter your password'),
});

type FormData = z.infer<typeof schema>;

const inputBase =
  'block w-full rounded-xl border bg-white dark:bg-slate-900 py-3 pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder-slate-400 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-brand-500';
const inputError = 'border-danger-400 focus:ring-danger-400';
const inputNormal = 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600';

export function AdminLoginPage() {
  const { signIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const email =
        data.username.toLowerCase() === 'admin' ? adminEmail() : data.username;
      const { error } = await signIn(email, data.password);
      if (error) throw new Error(error);
      toast.success('Welcome', 'Signed in to admin portal');
      navigate('/admin');
    } catch (err) {
      toast.error('Sign in failed', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-950 via-brand-900 to-slate-900 p-4">
      {/* Background decorative circles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-brand-600/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-20 h-80 w-80 rounded-full bg-brand-400/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative w-full max-w-md"
      >
        <div className="rounded-2xl bg-white dark:bg-slate-900 shadow-2xl shadow-black/30 p-8 border border-white/10">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <Logo size="lg" />

            <div className="mt-5 flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-900/40 border border-brand-100 dark:border-brand-800/40 text-brand-700 dark:text-brand-400 text-xs font-semibold tracking-wide">
              <Shield className="h-3.5 w-3.5" />
              ADMIN PORTAL
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
              Administrator Sign In
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Restricted access — authorised personnel only
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email / Username */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <AtSign className="h-4 w-4" />
                </span>
                <input
                  {...register('username')}
                  placeholder="admin@beacontrust.online"
                  autoComplete="username"
                  className={`${inputBase} ${errors.username ? inputError : inputNormal}`}
                />
              </div>
              {errors.username && (
                <p className="mt-1 text-xs text-danger-600 dark:text-danger-400">
                  {errors.username.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <KeyRound className="h-4 w-4" />
                </span>
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  className={`${inputBase} pr-12 ${errors.password ? inputError : inputNormal}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-danger-600 dark:text-danger-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-900/30 transition-all hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Authenticating…
                </>
              ) : (
                <>
                  Access Admin Dashboard
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Security notice */}
          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 p-3.5">
            <Shield className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              All admin sessions are logged and monitored. Unauthorised access attempts will be reported.
            </p>
          </div>

          <div className="mt-5 text-center">
            <Link
              to="/login"
              className="text-sm text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
            >
              ← Customer sign in
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

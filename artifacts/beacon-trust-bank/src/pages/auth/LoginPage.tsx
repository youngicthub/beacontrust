import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, AtSign, KeyRound, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/AppInput';
import { Button } from '@/components/ui/AppButton';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const schema = z.object({
  identifier: z.string().min(1, 'Enter your username or account number'),
  password: z.string().min(1, 'Enter your password'),
  rememberMe: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const { signIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { rememberMe: false },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const { error, role } = await signIn(data.identifier.trim(), data.password);
      if (error) throw new Error(error);
      toast.success('Welcome back', 'You have signed in successfully');
      navigate(role === 'admin' ? '/admin' : '/app');
    } catch (err) {
      toast.error('Sign in failed', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Security badge */}
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 font-medium border border-success-100 dark:border-success-800/30">
          <span className="w-1.5 h-1.5 rounded-full bg-success-500 animate-pulse" />
          256-bit SSL secured
        </span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Identifier */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Username or Account Number
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <AtSign className="h-4 w-4" />
            </span>
            <input
              {...register('identifier')}
              autoComplete="username"
              placeholder="e.g. john.doe or 3049028471"
              className={`block w-full rounded-xl border bg-white dark:bg-slate-900 py-3 pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder-slate-400 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-brand-500 dark:focus:ring-brand-400 ${
                errors.identifier
                  ? 'border-danger-400 focus:ring-danger-400'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            />
          </div>
          {errors.identifier && (
            <p className="text-xs text-danger-600 dark:text-danger-400">{errors.identifier.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <KeyRound className="h-4 w-4" />
            </span>
            <input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              className={`block w-full rounded-xl border bg-white dark:bg-slate-900 py-3 pl-10 pr-12 text-sm text-slate-900 dark:text-white placeholder-slate-400 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-brand-500 dark:focus:ring-brand-400 ${
                errors.password
                  ? 'border-danger-400 focus:ring-danger-400'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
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
            <p className="text-xs text-danger-600 dark:text-danger-400">{errors.password.message}</p>
          )}
        </div>

        {/* Remember me */}
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            {...register('rememberMe')}
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          <span className="text-sm text-slate-600 dark:text-slate-400">Remember this device</span>
        </label>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="relative flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-brand-200 dark:shadow-none transition-all hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Signing in…
            </>
          ) : (
            <>
              Sign in to your account
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200 dark:border-slate-700" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-slate-50 dark:bg-slate-950 px-3 text-slate-400">
            New customer?
          </span>
        </div>
      </div>

      <Link
        to="/register"
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 shadow-sm transition hover:bg-slate-50 dark:hover:bg-slate-800"
      >
        Open a free account
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

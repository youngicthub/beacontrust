import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Eye, EyeOff, User, Phone, KeyRound, Hash,
  MapPin, Briefcase, Globe, CheckCircle2, ArrowRight, ArrowLeft,
  ChevronRight, Mail,
} from 'lucide-react';
import { Button } from '@/components/ui/AppButton';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import { api, saveToken } from '@/lib/apiClient';
import { isValidUsername } from '@/lib/auth';
import { hashPin } from '@/lib/utils';

/* ── Validation schema ── */
const schema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    middleName: z.string().optional(),
    email: z.string().email('Enter a valid email address'),
    phoneNumber: z.string().min(7, 'Enter a valid phone number'),
    gender: z.string().min(1, 'Select your gender'),
    dateOfBirth: z.string().min(1, 'Date of birth is required'),
    username: z
      .string()
      .min(3, 'At least 3 characters')
      .refine(isValidUsername, 'Letters, numbers, dots, hyphens only'),
    password: z.string().min(8, 'At least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    pin: z.string().length(4, 'PIN must be 4 digits').regex(/^\d{4}$/, 'Digits only'),
    confirmPin: z.string().length(4, 'Confirm your PIN'),
    nationality: z.string().min(1, 'Nationality is required'),
    residentialAddress: z.string().min(5, 'Enter your full address'),
    occupation: z.string().min(1, 'Occupation is required'),
    acceptTerms: z
      .literal(true)
      .refine((v) => v === true, 'You must accept the terms'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((d) => d.pin === d.confirmPin, {
    message: 'PINs do not match',
    path: ['confirmPin'],
  });

type FormData = z.infer<typeof schema>;

/* ── Steps config ── */
const STEPS = [
  { label: 'Personal', description: 'Your basic information' },
  { label: 'Security', description: 'Credentials & PIN' },
  { label: 'Details', description: 'Complete your profile' },
];

/* ── Tiny shared input styles ── */
const inputBase =
  'block w-full rounded-xl border bg-white dark:bg-slate-900 py-3 px-3.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-brand-500';
const inputError = 'border-danger-400 focus:ring-danger-400';
const inputNormal =
  'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600';
const iconLeft = 'pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400';

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-danger-600 dark:text-danger-400">{msg}</p>;
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
      {children}
    </label>
  );
}

export function RegisterPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { acceptTerms: false as unknown as true },
    mode: 'onBlur',
  });

  /* Fields per step for partial validation */
  const stepFields: (keyof FormData)[][] = [
    ['firstName', 'lastName', 'email', 'phoneNumber', 'gender', 'dateOfBirth'],
    ['username', 'password', 'confirmPassword', 'pin', 'confirmPin'],
    ['nationality', 'residentialAddress', 'occupation', 'acceptTerms'],
  ];

  const nextStep = async () => {
    const valid = await trigger(stepFields[step]);
    if (valid) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const username = data.username.toLowerCase().trim();
      const pinHash = await hashPin(data.pin);
      const regData = await api.post<{ token?: string }>('/auth/register', {
        username,
        email: data.email.toLowerCase().trim(),
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        middleName: data.middleName || null,
        phoneNumber: data.phoneNumber,
        gender: data.gender,
        dateOfBirth: data.dateOfBirth,
        nationality: data.nationality,
        residentialAddress: data.residentialAddress,
        occupation: data.occupation,
        pinHash,
      });
      if (regData?.token) saveToken(regData.token);
      setSuccess(true);
    } catch (err) {
      const msg = (err as Error).message;
      if (msg.includes('duplicate') || msg.includes('unique') || msg.includes('already') || msg.includes('taken')) {
        toast.error('Already registered', 'That username or email is already in use. Please choose another.');
      } else {
        toast.error('Registration failed', msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center gap-0">
          {STEPS.map((s, i) => (
            <div key={s.label} className="flex items-center flex-1 last:flex-none">
              {/* Circle */}
              <button
                type="button"
                onClick={() => i < step && setStep(i)}
                className={`relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-all ${
                  i < step
                    ? 'border-brand-600 bg-brand-600 text-white cursor-pointer hover:opacity-80'
                    : i === step
                    ? 'border-brand-600 bg-white dark:bg-slate-900 text-brand-600 shadow-md shadow-brand-100 dark:shadow-none'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-400 cursor-default'
                }`}
              >
                {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </button>
              {/* Connector */}
              {i < STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-1 transition-all ${
                    i < step ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Step {step + 1} of {STEPS.length}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{STEPS[step].description}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* ── Step 1: Personal Info ── */}
        {step === 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>First Name</Label>
                <input
                  {...register('firstName')}
                  placeholder="John"
                  className={`${inputBase} ${errors.firstName ? inputError : inputNormal}`}
                />
                <FieldError msg={errors.firstName?.message} />
              </div>
              <div>
                <Label>Last Name</Label>
                <input
                  {...register('lastName')}
                  placeholder="Doe"
                  className={`${inputBase} ${errors.lastName ? inputError : inputNormal}`}
                />
                <FieldError msg={errors.lastName?.message} />
              </div>
            </div>

            <div>
              <Label>Middle Name <span className="text-slate-400 font-normal">(optional)</span></Label>
              <input
                {...register('middleName')}
                placeholder="Michael"
                className={`${inputBase} ${inputNormal}`}
              />
            </div>

            <div>
              <Label>Email Address</Label>
              <div className="relative">
                <span className={iconLeft}><Mail className="h-4 w-4" /></span>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="john@example.com"
                  autoComplete="email"
                  className={`${inputBase} pl-10 ${errors.email ? inputError : inputNormal}`}
                />
              </div>
              <FieldError msg={errors.email?.message} />
            </div>

            <div>
              <Label>Phone Number</Label>
              <div className="relative">
                <span className={iconLeft}><Phone className="h-4 w-4" /></span>
                <input
                  {...register('phoneNumber')}
                  type="tel"
                  placeholder="+234 800 000 0000"
                  className={`${inputBase} pl-10 ${errors.phoneNumber ? inputError : inputNormal}`}
                />
              </div>
              <FieldError msg={errors.phoneNumber?.message} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Gender</Label>
                <select
                  {...register('gender')}
                  className={`${inputBase} ${errors.gender ? inputError : inputNormal} appearance-none`}
                >
                  <option value="" disabled>Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                <FieldError msg={errors.gender?.message} />
              </div>
              <div>
                <Label>Date of Birth</Label>
                <input
                  {...register('dateOfBirth')}
                  type="date"
                  className={`${inputBase} ${errors.dateOfBirth ? inputError : inputNormal}`}
                />
                <FieldError msg={errors.dateOfBirth?.message} />
              </div>
            </div>
          </div>
        )}

        {/* ── Step 2: Security ── */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <Label>Username</Label>
              <div className="relative">
                <span className={iconLeft}><User className="h-4 w-4" /></span>
                <input
                  {...register('username')}
                  placeholder="john.doe"
                  autoComplete="username"
                  className={`${inputBase} pl-10 ${errors.username ? inputError : inputNormal}`}
                />
              </div>
              <p className="mt-1 text-xs text-slate-400">Used to sign in. Letters, numbers, dots and hyphens only.</p>
              <FieldError msg={errors.username?.message} />
            </div>

            <div>
              <Label>Password</Label>
              <div className="relative">
                <span className={iconLeft}><KeyRound className="h-4 w-4" /></span>
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  className={`${inputBase} pl-10 pr-12 ${errors.password ? inputError : inputNormal}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <FieldError msg={errors.password?.message} />
            </div>

            <div>
              <Label>Confirm Password</Label>
              <div className="relative">
                <span className={iconLeft}><KeyRound className="h-4 w-4" /></span>
                <input
                  {...register('confirmPassword')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  className={`${inputBase} pl-10 ${errors.confirmPassword ? inputError : inputNormal}`}
                />
              </div>
              <FieldError msg={errors.confirmPassword?.message} />
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Transaction PIN
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>4-Digit PIN</Label>
                  <div className="relative">
                    <span className={iconLeft}><Hash className="h-4 w-4" /></span>
                    <input
                      {...register('pin')}
                      type={showPin ? 'text' : 'password'}
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      className={`${inputBase} pl-10 pr-12 ${errors.pin ? inputError : inputNormal}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin(!showPin)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <FieldError msg={errors.pin?.message} />
                </div>
                <div>
                  <Label>Confirm PIN</Label>
                  <div className="relative">
                    <span className={iconLeft}><Hash className="h-4 w-4" /></span>
                    <input
                      {...register('confirmPin')}
                      type={showPin ? 'text' : 'password'}
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      className={`${inputBase} pl-10 ${errors.confirmPin ? inputError : inputNormal}`}
                    />
                  </div>
                  <FieldError msg={errors.confirmPin?.message} />
                </div>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                Your PIN authorises all transfers and payments.
              </p>
            </div>
          </div>
        )}

        {/* ── Step 3: Additional Details ── */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <Label>Nationality</Label>
              <div className="relative">
                <span className={iconLeft}><Globe className="h-4 w-4" /></span>
                <input
                  {...register('nationality')}
                  placeholder="e.g. American"
                  className={`${inputBase} pl-10 ${errors.nationality ? inputError : inputNormal}`}
                />
              </div>
              <FieldError msg={errors.nationality?.message} />
            </div>

            <div>
              <Label>Residential Address</Label>
              <div className="relative">
                <span className={iconLeft}><MapPin className="h-4 w-4" /></span>
                <input
                  {...register('residentialAddress')}
                  placeholder="House number, street, city, state"
                  className={`${inputBase} pl-10 ${errors.residentialAddress ? inputError : inputNormal}`}
                />
              </div>
              <FieldError msg={errors.residentialAddress?.message} />
            </div>

            <div>
              <Label>Occupation</Label>
              <div className="relative">
                <span className={iconLeft}><Briefcase className="h-4 w-4" /></span>
                <input
                  {...register('occupation')}
                  placeholder="e.g. Software Engineer"
                  className={`${inputBase} pl-10 ${errors.occupation ? inputError : inputNormal}`}
                />
              </div>
              <FieldError msg={errors.occupation?.message} />
            </div>

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                {...register('acceptTerms')}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                I have read and agree to the{' '}
                <Link to="/terms" className="text-brand-600 font-medium hover:underline">Terms &amp; Conditions</Link>
                {' '}and{' '}
                <Link to="/privacy" className="text-brand-600 font-medium hover:underline">Privacy Policy</Link>
              </span>
            </label>
            {errors.acceptTerms && (
              <FieldError msg={errors.acceptTerms.message} />
            )}
          </div>
        )}

        {/* ── Navigation buttons ── */}
        <div className={`mt-6 flex gap-3 ${step > 0 ? 'justify-between' : 'justify-end'}`}>
          {step > 0 && (
            <button
              type="button"
              onClick={prevStep}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 shadow-sm transition hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          )}

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-brand-200 dark:shadow-none transition hover:bg-brand-700 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            >
              Continue <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-brand-200 dark:shadow-none transition hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Creating account…
                </>
              ) : (
                <>
                  Create my account <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:underline">
          Sign in
        </Link>
      </p>

      {/* Success modal */}
      <Modal open={success} onClose={() => navigate('/login')} size="sm" title="Account Created">
        <div className="text-center py-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 dark:bg-success-700/20 text-success-600 mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Welcome to Beacon Trust!
          </h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Your account has been created and is ready to use. Sign in with your username and password to access your dashboard.
          </p>
          <Button to="/login" fullWidth className="mt-6">
            Sign in now
          </Button>
        </div>
      </Modal>
    </>
  );
}

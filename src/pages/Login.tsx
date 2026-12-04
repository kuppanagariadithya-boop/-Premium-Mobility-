import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { LogIn, KeyRound, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const loginSchema = z.object({
  email: z.string().trim().email('Valid email address is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginValues = z.infer<typeof loginSchema>;

export function Login() {
  useDocumentMeta({
    title: 'Sign In | Code with Adithya',
    description: 'Sign in to your Code with Adithya account to manage your rental booking requests.',
    canonicalPath: '/login',
  });

  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  // Password reset state
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devTokenNotice, setDevTokenNotice] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onLogin = async (values: LoginValues) => {
    setSubmitting(true);
    try {
      const user = await login(values.email, values.password);
      toast.success(`Welcome back, ${user.full_name}`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authService.forgotPassword(resetEmail);
      toast.success(res.message);
      if (res.dev_reset_token) {
        setDevTokenNotice(res.dev_reset_token);
        setResetToken(res.dev_reset_token);
      }
      setMode('reset');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Unable to initiate password reset.');
    }
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authService.resetPassword(resetToken, newPassword);
      toast.success(res.message);
      setDevTokenNotice('');
      setMode('login');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  };

  return (
    <div className="pt-32 pb-24 bg-[#101114] min-h-screen flex items-center">
      <div className="cwa-container max-w-md">
        <div className="cwa-card-dark rounded-2xl p-7 sm:p-9 space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto h-12 w-12 rounded-xl bg-[#FF6B35]/15 text-[#FF6B35] flex items-center justify-center">
              {mode === 'login' ? <LogIn className="w-6 h-6" /> : <KeyRound className="w-6 h-6" />}
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              {mode === 'login'
                ? 'Sign In to Your Account'
                : mode === 'forgot'
                ? 'Reset Password'
                : 'Set New Password'}
            </h1>
            <p className="text-xs text-[#A1A5AD]">
              {mode === 'login'
                ? 'Access your booking requests, profile, or fleet management console.'
                : 'Enter your registered email to issue a reset token.'}
            </p>
          </div>

          {mode === 'login' && (
            <form onSubmit={handleSubmit(onLogin)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="lg-email" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                  Email Address
                </label>
                <input
                  id="lg-email"
                  type="email"
                  {...register('email')}
                  placeholder="you@example.com"
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                />
                {errors.email && (
                  <p className="text-xs text-rose-400">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="lg-pass" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs text-[#FF6B35] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="lg-pass"
                  type="password"
                  {...register('password')}
                  placeholder="••••••••"
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                />
                {errors.password && (
                  <p className="text-xs text-rose-400">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cwa-btn-primary w-full py-3 text-sm"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="fp-email" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                  Account Email
                </label>
                <input
                  id="fp-email"
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <button type="submit" className="cwa-btn-primary w-full py-3 text-sm">
                Request Reset Token
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-xs text-[#A1A5AD] hover:text-white"
              >
                Back to Sign In
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleCompleteReset} className="space-y-4">
              {devTokenNotice && (
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200 break-all">
                  Local Dev Reset Token: <strong>{devTokenNotice}</strong>
                </div>
              )}
              <div className="space-y-1.5">
                <label htmlFor="rs-token" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                  Reset Token
                </label>
                <input
                  id="rs-token"
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="rs-pass" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                  New Password (8+ characters)
                </label>
                <input
                  id="rs-pass"
                  type="password"
                  minLength={8}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <button type="submit" className="cwa-btn-primary w-full py-3 text-sm">
                Update Password
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-xs text-[#A1A5AD] hover:text-white"
              >
                Back to Sign In
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-white/10 text-center space-y-3 text-xs text-[#A1A5AD]">
            <p>
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-[#FF6B35] font-semibold hover:underline">
                Create Account
              </Link>
            </p>
            <p>
              Prefer not to register?{' '}
              <Link to="/booking" className="text-white font-medium hover:underline">
                Submit a Guest Booking Request
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


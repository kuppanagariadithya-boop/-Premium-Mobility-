import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { UserPlus, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
    email: z.string().trim().email('Valid email address is required'),
    phone: z.string().trim().min(8, 'Valid phone number is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export function Register() {
  useDocumentMeta({
    title: 'Create Account | Code with Adithya',
    description: 'Register a customer account with Code with Adithya to track rental requests.',
    canonicalPath: '/register',
  });

  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    setSubmitting(true);
    try {
      await registerAccount({
        full_name: values.full_name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });
      toast.success('Account created successfully.');
      navigate('/dashboard');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-32 pb-24 bg-[#101114] min-h-screen flex items-center">
      <div className="cwa-container max-w-md">
        <div className="cwa-card-dark rounded-2xl p-7 sm:p-9 space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto h-12 w-12 rounded-xl bg-[#FF6B35]/15 text-[#FF6B35] flex items-center justify-center">
              <UserPlus className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white">Create Your Account</h1>
            <p className="text-xs text-[#A1A5AD]">
              Save your contact preferences and track every booking request in one place.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="rg-name" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                Full Name
              </label>
              <input
                id="rg-name"
                type="text"
                {...register('full_name')}
                className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
              />
              {errors.full_name && (
                <p className="text-xs text-rose-400">{errors.full_name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rg-email" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                Email Address
              </label>
              <input
                id="rg-email"
                type="email"
                {...register('email')}
                className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
              />
              {errors.email && (
                <p className="text-xs text-rose-400">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rg-phone" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                Phone Number
              </label>
              <input
                id="rg-phone"
                type="tel"
                {...register('phone')}
                className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
              />
              {errors.phone && (
                <p className="text-xs text-rose-400">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rg-pass" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                Password
              </label>
              <input
                id="rg-pass"
                type="password"
                {...register('password')}
                placeholder="Minimum 8 characters"
                className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
              />
              {errors.password && (
                <p className="text-xs text-rose-400">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rg-cpass" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                Confirm Password
              </label>
              <input
                id="rg-cpass"
                type="password"
                {...register('confirmPassword')}
                className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
              />
              {errors.confirmPassword && (
                <p className="text-xs text-rose-400">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="cwa-btn-primary w-full py-3 text-sm"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 text-center text-xs text-[#A1A5AD]">
            Already registered?{' '}
            <Link to="/login" className="text-[#FF6B35] font-semibold hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}


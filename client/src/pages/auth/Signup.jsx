import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const signupSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[\W_]/, 'Password must contain a special character'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const calculatePasswordStrength = (password) => {
  if (!password) return { label: '', color: 'bg-transparent', width: 'w-0' };
  let score = 0;
  if (password.length > 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[\W_]/.test(password)) score += 1;

  if (score <= 2) return { label: 'Weak', color: 'bg-[var(--color-alert)]', width: 'w-1/4' };
  if (score === 3) return { label: 'Fair', color: 'bg-yellow-500', width: 'w-2/4' };
  if (score === 4) return { label: 'Strong', color: 'bg-[var(--color-live)]', width: 'w-3/4' };
  return { label: 'Very Strong', color: 'bg-[var(--color-pitch-dark)]', width: 'w-full' };
};

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(signupSchema)
  });

  const password = watch('password', '');
  const strength = calculatePasswordStrength(password);

  const onSubmit = async (data) => {
    try {
      setServerError('');
      await signup({ name: data.name, email: data.email, password: data.password });
      navigate('/my-teams', { replace: true });
    } catch (error) {
      setServerError(error.response?.data?.error || 'Failed to sign up');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-[var(--color-surface)] rounded-xl shadow-card p-8 border border-[var(--color-border)]">
        <div>
          <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-[var(--color-pitch-dark)]">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
            Or{' '}
            <Link to="/login" className="font-medium text-[var(--color-pitch)] hover:text-[var(--color-pitch-dark)] transition-colors">
              sign in to your existing account
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {serverError && (
            <div className="p-3 bg-[var(--color-alert-bg)] border border-[var(--color-alert)] text-[var(--color-alert)] rounded-md text-sm">
              {serverError}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-primary)]">Full Name</label>
              <input
                {...register('name')}
                type="text"
                className={`mt-1 block w-full rounded-md border ${errors.name ? 'border-[var(--color-alert)]' : 'border-[var(--color-border)]'} px-3 py-2 text-[var(--color-text-primary)] focus:border-[var(--color-gold)] focus:outline-none focus:ring-1 focus:ring-[var(--color-gold)]`}
              />
              {errors.name && <p className="mt-1 text-sm text-[var(--color-alert)]">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-primary)]">Email address</label>
              <input
                {...register('email')}
                type="email"
                className={`mt-1 block w-full rounded-md border ${errors.email ? 'border-[var(--color-alert)]' : 'border-[var(--color-border)]'} px-3 py-2 text-[var(--color-text-primary)] focus:border-[var(--color-gold)] focus:outline-none focus:ring-1 focus:ring-[var(--color-gold)]`}
              />
              {errors.email && <p className="mt-1 text-sm text-[var(--color-alert)]">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-primary)]">Password</label>
              <input
                {...register('password')}
                type="password"
                className={`mt-1 block w-full rounded-md border ${errors.password ? 'border-[var(--color-alert)]' : 'border-[var(--color-border)]'} px-3 py-2 text-[var(--color-text-primary)] focus:border-[var(--color-gold)] focus:outline-none focus:ring-1 focus:ring-[var(--color-gold)]`}
              />
              {password && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--color-text-muted)]">Password strength</span>
                    <span className="text-[var(--color-text-secondary)] font-medium">{strength.label}</span>
                  </div>
                  <div className="w-full h-1.5 bg-[var(--color-border)] rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-300 ${strength.color} ${strength.width}`}></div>
                  </div>
                </div>
              )}
              {errors.password && <p className="mt-1 text-sm text-[var(--color-alert)]">{errors.password.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-primary)]">Confirm Password</label>
              <input
                {...register('confirmPassword')}
                type="password"
                className={`mt-1 block w-full rounded-md border ${errors.confirmPassword ? 'border-[var(--color-alert)]' : 'border-[var(--color-border)]'} px-3 py-2 text-[var(--color-text-primary)] focus:border-[var(--color-gold)] focus:outline-none focus:ring-1 focus:ring-[var(--color-gold)]`}
              />
              {errors.confirmPassword && <p className="mt-1 text-sm text-[var(--color-alert)]">{errors.confirmPassword.message}</p>}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full justify-center rounded-md border border-transparent bg-[var(--color-pitch-dark)] py-2 px-4 text-sm font-medium text-[var(--color-text-inverse)] shadow-sm hover:bg-[var(--color-pitch)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:ring-offset-2 disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? 'Creating account...' : 'Sign up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;

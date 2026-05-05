import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data) => {
    try {
      setServerError('');
      await login(data);
      const returnUrl = searchParams.get('return') || '/my-teams';
      navigate(returnUrl, { replace: true });
    } catch (error) {
      setServerError(error.response?.data?.error || 'Failed to login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-[var(--color-surface)] rounded-xl shadow-card p-8 border border-[var(--color-border)]">
        <div>
          <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-[var(--color-pitch-dark)]">
            Welcome back
          </h2>
          <p className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
            Or{' '}
            <Link to="/signup" className="font-medium text-[var(--color-pitch)] hover:text-[var(--color-pitch-dark)] transition-colors">
              create a new account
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
              {errors.password && <p className="mt-1 text-sm text-[var(--color-alert)]">{errors.password.message}</p>}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 rounded border-[var(--color-border)] text-[var(--color-pitch)] focus:ring-[var(--color-pitch)]"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-[var(--color-text-secondary)]">
                Remember me
              </label>
            </div>

            <div className="text-sm">
              <Link to="/forgot-password" className="font-medium text-[var(--color-pitch)] hover:text-[var(--color-pitch-dark)]">
                Forgot your password?
              </Link>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full justify-center rounded-md border border-transparent bg-[var(--color-pitch-dark)] py-2 px-4 text-sm font-medium text-[var(--color-text-inverse)] shadow-sm hover:bg-[var(--color-pitch)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:ring-offset-2 disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;

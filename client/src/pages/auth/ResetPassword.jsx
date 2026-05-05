import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../../services/api';

const resetPasswordSchema = z.object({
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[\W_]/, 'Password must contain a special character'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(resetPasswordSchema)
  });

  const onSubmit = async (data) => {
    try {
      setServerError('');
      const response = await api.post(`/auth/reset-password/${token}`, { password: data.password });
      setSuccessMessage(response.data.message);
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 2000);
    } catch (error) {
      setServerError(error.response?.data?.error || 'Failed to reset password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-[var(--color-surface)] rounded-xl shadow-card p-8 border border-[var(--color-border)]">
        <div>
          <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-[var(--color-pitch-dark)]">
            Set new password
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {serverError && (
            <div className="p-3 bg-[var(--color-alert-bg)] border border-[var(--color-alert)] text-[var(--color-alert)] rounded-md text-sm">
              {serverError}
            </div>
          )}
          {successMessage && (
            <div className="p-3 bg-[var(--color-live-bg)] border border-[var(--color-live)] text-[var(--color-pitch-dark)] rounded-md text-sm text-center">
              {successMessage} Redirecting to login...
            </div>
          )}
          
          {!successMessage && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-primary)]">New Password</label>
                <input
                  {...register('password')}
                  type="password"
                  className={`mt-1 block w-full rounded-md border ${errors.password ? 'border-[var(--color-alert)]' : 'border-[var(--color-border)]'} px-3 py-2 text-[var(--color-text-primary)] focus:border-[var(--color-gold)] focus:outline-none focus:ring-1 focus:ring-[var(--color-gold)]`}
                />
                {errors.password && <p className="mt-1 text-sm text-[var(--color-alert)]">{errors.password.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-primary)]">Confirm New Password</label>
                <input
                  {...register('confirmPassword')}
                  type="password"
                  className={`mt-1 block w-full rounded-md border ${errors.confirmPassword ? 'border-[var(--color-alert)]' : 'border-[var(--color-border)]'} px-3 py-2 text-[var(--color-text-primary)] focus:border-[var(--color-gold)] focus:outline-none focus:ring-1 focus:ring-[var(--color-gold)]`}
                />
                {errors.confirmPassword && <p className="mt-1 text-sm text-[var(--color-alert)]">{errors.confirmPassword.message}</p>}
              </div>
            </div>
          )}

          <div>
            {!successMessage && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full justify-center rounded-md border border-transparent bg-[var(--color-pitch-dark)] py-2 px-4 text-sm font-medium text-[var(--color-text-inverse)] shadow-sm hover:bg-[var(--color-pitch)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:ring-offset-2 disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? 'Resetting...' : 'Reset Password'}
              </button>
            )}
          </div>
          
          <div className="text-sm text-center mt-4">
            <Link to="/login" className="font-medium text-[var(--color-pitch)] hover:text-[var(--color-pitch-dark)]">
              Back to login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;

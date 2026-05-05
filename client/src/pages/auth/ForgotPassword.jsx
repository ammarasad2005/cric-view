import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

const ForgotPassword = () => {
  const [statusMessage, setStatusMessage] = useState('');
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(forgotPasswordSchema)
  });

  const onSubmit = async (data) => {
    try {
      setStatusMessage('');
      const response = await api.post('/auth/forgot-password', data);
      setStatusMessage(response.data.message);
    } catch (error) {
      // The server is designed to return the same success message regardless,
      // but catch block catches true server errors (e.g., 500).
      setStatusMessage('An error occurred. Please try again later.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-[var(--color-surface)] rounded-xl shadow-card p-8 border border-[var(--color-border)]">
        <div>
          <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-[var(--color-pitch-dark)]">
            Reset password
          </h2>
          <p className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
            Enter your email to receive a reset link
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {statusMessage && (
            <div className="p-3 bg-[var(--color-live-bg)] border border-[var(--color-live)] text-[var(--color-pitch-dark)] rounded-md text-sm text-center">
              {statusMessage}
            </div>
          )}
          
          {!statusMessage && (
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
            </div>
          )}

          <div>
            {!statusMessage ? (
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full justify-center rounded-md border border-transparent bg-[var(--color-pitch-dark)] py-2 px-4 text-sm font-medium text-[var(--color-text-inverse)] shadow-sm hover:bg-[var(--color-pitch)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:ring-offset-2 disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? 'Sending link...' : 'Send reset link'}
              </button>
            ) : (
              <Link
                to="/login"
                className="flex w-full justify-center rounded-md border border-[var(--color-border-strong)] bg-transparent py-2 px-4 text-sm font-medium text-[var(--color-pitch-dark)] hover:bg-[var(--color-surface-alt)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:ring-offset-2 transition-colors"
              >
                Return to login
              </Link>
            )}
          </div>
          
          {!statusMessage && (
            <div className="text-sm text-center mt-4">
              <Link to="/login" className="font-medium text-[var(--color-pitch)] hover:text-[var(--color-pitch-dark)]">
                Back to login
              </Link>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;

import React, { useState } from 'react';
import { RetroWindow, RetroButton, RetroInput } from './RetroComponents';
import { authApi } from '../services/apiClient';

interface ForgotPasswordModalProps {
  onClose: () => void;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const response = await authApi.forgotPassword({ email });
      setSuccess(true);
      setError(null);
    } catch (err: any) {
      // Show generic error message
      setError(err.response?.data?.error || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-md">
        <RetroWindow title="Forgot Password" onClose={onClose}>
          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm mb-4">
                Enter your email address and we'll send you a link to reset your password.
              </p>

              <div>
                <label htmlFor="email" className="block text-sm font-bold mb-2">
                  Email Address
                </label>
                <RetroInput
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  disabled={loading}
                  className="w-full"
                  autoFocus
                />
              </div>

              {error && (
                <div className="bg-red-100 border-2 border-red-500 p-2 text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-2 justify-end">
                <RetroButton
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  variant="primary"
                  className="!bg-gray-300 !text-black !border-t-white !border-l-white !border-b-gray-600 !border-r-gray-600"
                >
                  Cancel
                </RetroButton>
                <RetroButton
                  type="submit"
                  disabled={loading}
                  variant="primary"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </RetroButton>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="bg-green-100 border-2 border-green-500 p-4 text-sm">
                <p className="font-bold mb-2">Check your email</p>
                <p>
                  If that email is registered, you will receive a password reset link shortly.
                </p>
              </div>

              <RetroButton
                onClick={onClose}
                variant="primary"
                className="w-full"
              >
                Close
              </RetroButton>
            </div>
          )}
        </RetroWindow>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { RetroWindow, RetroButton, RetroInput } from './RetroComponents';
import { authApi } from '../services/apiClient';

interface ResetPasswordModalProps {
  email: string;
  token: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const ResetPasswordModal: React.FC<ResetPasswordModalProps> = ({
  email,
  token,
  onClose,
  onSuccess,
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!newPassword || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await authApi.resetPassword({
        email,
        token,
        newPassword,
      });

      // Success! Call the onSuccess callback
      onSuccess();
    } catch (err: any) {
      setError(
        err.response?.data?.error || 'Failed to reset password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-md">
        <RetroWindow title="Reset Password" onClose={onClose}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm mb-4">
              Enter your new password below.
            </p>

            <div>
              <label htmlFor="email-display" className="block text-sm font-bold mb-2">
                Email
              </label>
              <RetroInput
                id="email-display"
                type="email"
                value={email}
                disabled
                className="w-full bg-gray-100"
              />
            </div>

            <div>
              <label htmlFor="new-password" className="block text-sm font-bold mb-2">
                New Password
              </label>
              <RetroInput
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                disabled={loading}
                className="w-full"
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className="block text-sm font-bold mb-2">
                Confirm Password
              </label>
              <RetroInput
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                disabled={loading}
                className="w-full"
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
                {loading ? 'Resetting...' : 'Reset Password'}
              </RetroButton>
            </div>
          </form>
        </RetroWindow>
      </div>
    </div>
  );
};

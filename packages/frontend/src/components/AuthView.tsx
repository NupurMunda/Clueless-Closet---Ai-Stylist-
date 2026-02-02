import React, { useState } from 'react';
import { RetroButton, RetroInput, RetroWindow } from './RetroComponents';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import { User, Mail, Lock } from 'lucide-react';

interface AuthViewProps {
  onLogin: (credentials: { email: string; password: string }) => Promise<void>;
  onRegister: (data: { username: string; email: string; password: string }) => Promise<void>;
}

export const AuthView: React.FC<AuthViewProps> = ({ onLogin, onRegister }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await onLogin({ email, password });
      } else {
        if (!username) {
          setError('Username is required');
          setLoading(false);
          return;
        }
        await onRegister({ username, email, password });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Authentication failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <RetroWindow
        title={isLogin ? "Sign In to Cher's Closet" : "Join Cher's Closet"}
        className="w-full max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-bold mb-1 font-serif">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <RetroInput
                  type="text"
                  placeholder="Your fabulous name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-bold mb-1 font-serif">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <RetroInput
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-1 font-serif">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <RetroInput
                type="password"
                placeholder={isLogin ? "Enter password" : "At least 6 characters"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10"
                required
                minLength={6}
              />
            </div>
            {isLogin && (
              <div className="mt-1 text-right">
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-sm text-win-blue hover:underline font-serif"
                >
                  Forgot Password?
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-100 border-2 border-red-500 p-3 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <RetroButton
              type="submit"
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </RetroButton>

            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="w-full text-center text-sm text-win-blue hover:underline font-serif"
            >
              {isLogin
                ? "Don't have an account? Sign up!"
                : 'Already have an account? Sign in!'}
            </button>
          </div>
        </form>
      </RetroWindow>

      {showForgotPassword && (
        <ForgotPasswordModal onClose={() => setShowForgotPassword(false)} />
      )}
    </div>
  );
};

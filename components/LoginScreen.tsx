import React, { useState } from 'react';
import { RocketIcon } from './icons/RocketIcon';

interface LoginScreenProps {
  onLogin: (email: string, password: string, rememberMe: boolean) => boolean;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate network delay
    setTimeout(() => {
      const success = onLogin(email, password, rememberMe);
      if (!success) {
        setError('Invalid email or password. Please try again.');
        setIsLoading(false);
      }
      // On success, the parent component will unmount this screen
    }, 500);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900 p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center items-center gap-3 mb-6">
          <RocketIcon className="w-10 h-10 text-indigo-600" />
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Clarity</h1>
        </div>
        <div className="bg-white dark:bg-slate-800/50 p-8 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700/50">
          <h2 className="text-2xl font-semibold text-center text-slate-800 dark:text-slate-100 mb-1">Welcome Back</h2>
          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-6">Log in to continue to your dashboard.</p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-700/50 p-3 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border-transparent"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-700/50 p-3 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border-transparent"
                placeholder="••••••••"
              />
            </div>

            {error && <p className="text-xs text-rose-600 dark:text-rose-400 text-center">{error}</p>}

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-600 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">
                  Remember me
                </label>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
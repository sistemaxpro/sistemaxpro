import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Button from './Button';
import Input from './Input';

const LoginForm = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { signIn, signUp } = useAuth();

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        await signUp(email, password, fullName);
      } else {
        await signIn(email, password);
      }
      onSuccess?.();
    } catch (err) {
      setError(err?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const applyDemoCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        {isSignUp ? 'Create Account' : 'Sign In'}
      </h2>
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        {isSignUp && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <Input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e?.target?.value)}
              placeholder="Enter your full name"
              required={isSignUp}
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e?.target?.value)}
            placeholder="Enter your email"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e?.target?.value)}
            placeholder="Enter your password"
            required
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In')}
        </Button>
      </form>
      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => setIsSignUp(!isSignUp)}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          {isSignUp ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
        </button>
      </div>
      {/* Demo Credentials Section */}
      {!isSignUp && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Demo Credentials:</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-600">
                <div className="font-medium">Admin: admin@sifen.py</div>
                <div>Password: sifen123</div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyDemoCredentials('admin@sifen.py', 'sifen123')}
              >
                Use
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-600">
                <div className="font-medium">Company: empresa@sifen.py</div>
                <div>Password: empresa123</div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyDemoCredentials('empresa@sifen.py', 'empresa123')}
              >
                Use
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginForm;

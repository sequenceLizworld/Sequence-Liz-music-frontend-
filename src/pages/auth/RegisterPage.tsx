import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Music2 } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { apiRequest } from '../../lib/apiClient';
import { useAuth } from '../../store/authStore';
import { env } from '../../config/env';

type RegistrationTab = 'LISTENER' | 'ARTIST';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithEmail } = useAuth();

  const [tab, setTab] = useState<RegistrationTab>('LISTENER');
  const [displayName, setDisplayName] = useState('');
  const [accountType, setAccountType] = useState('SOLO_ARTIST');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!acceptedTerms) {
      setError('You must accept the Terms and Conditions to register.');
      return;
    }

    setSubmitting(true);
    try {
      if (tab === 'LISTENER') {
        await apiRequest('/auth/register/listener', {
          method: 'POST',
          body: JSON.stringify({
            displayName: displayName.trim(),
            email: email.trim(),
            password,
            acceptedTerms: true,
          }),
        });
      } else {
        await apiRequest('/auth/register/artist', {
          method: 'POST',
          body: JSON.stringify({
            artistDisplayName: displayName.trim(),
            email: email.trim(),
            password,
            accountType,
            acceptedTerms: true,
          }),
        });
      }

      await loginWithEmail(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-400 mx-auto">
            <Music2 className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            Join {env.appName}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            Choose your account experience to get started
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 space-y-5">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-950 border border-zinc-800">
            <button
              type="button"
              onClick={() => setTab('LISTENER')}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                tab === 'LISTENER'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Listener Account
            </button>
            <button
              type="button"
              onClick={() => setTab('ARTIST')}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                tab === 'ARTIST'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Artist / Creator
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label={tab === 'LISTENER' ? 'Display Name' : 'Artist Display Name'}
              type="text"
              required
              placeholder={tab === 'LISTENER' ? 'Your display name' : 'Your stage or creator name'}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              leftAddon={<User className="h-4 w-4" />}
            />

            {tab === 'ARTIST' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-200">
                  Artist / Creator Account Type
                </label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value="SOLO_ARTIST">Solo Artist</option>
                  <option value="BAND_GROUP">Band / Music Group</option>
                  <option value="PRODUCER_BEATMAKER">Producer / Beatmaker</option>
                  <option value="RECORD_LABEL">Record Label / Management</option>
                  <option value="CREATOR">SEQUENCE FAMILY Creator</option>
                </select>
              </div>
            )}

            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftAddon={<Mail className="h-4 w-4" />}
            />

            <Input
              label="Password (Min 10 chars, upper, lower & number)"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftAddon={<Lock className="h-4 w-4" />}
              rightAddon={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-zinc-400 hover:text-zinc-100 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />

            <Input
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leftAddon={<Lock className="h-4 w-4" />}
              rightAddon={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  className="text-zinc-400 hover:text-zinc-100 focus:outline-none"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />

            <label className="flex items-start gap-2.5 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 rounded border-zinc-700 accent-amber-500"
              />
              <span>
                I have read and accept the <strong>Terms and Conditions</strong> and royalty/platform
                policies of {env.appName}.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-50 flex items-center justify-center gap-2 transition"
            >
              <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-zinc-800 text-center text-xs text-zinc-400">
            Already have an account?{' '}
            <Link to="/login" className="text-amber-400 font-medium hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

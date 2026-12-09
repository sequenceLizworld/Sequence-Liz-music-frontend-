import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Mail, Lock, KeyRound, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { apiRequest } from '../../lib/apiClient';
import { useAuth } from '../../store/authStore';
import { env } from '../../config/env';

export const ClaimSuperAdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithEmail } = useAuth();

  const [checking, setChecking] = useState(true);
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [claimSecret, setClaimSecret] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest<{ superAdminExists: boolean }>('/auth/bootstrap-status')
      .then((res) => {
        if (res.superAdminExists) setAlreadyClaimed(true);
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-xs text-zinc-400">
        Verifying Super Admin initialization status...
      </div>
    );
  }

  if (alreadyClaimed) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await apiRequest('/auth/claim-super-admin', {
        method: 'POST',
        body: JSON.stringify({
          displayName: displayName.trim(),
          email: email.trim(),
          password,
          claimSecret,
        }),
      });

      setClaimSecret('');
      await loginWithEmail(email, password);
      setPassword('');
      navigate('/', { replace: true });
    } catch (err) {
      setClaimSecret('');
      setError(err instanceof Error ? err.message : 'Super Admin claim failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-500/40 px-3 py-1 text-xs font-semibold text-sky-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>One-Time Super Admin Initialization</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-100">
            Claim {env.appName} Super Admin
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            Activate the single protected Super Admin account using your backend{' '}
            <code className="text-sky-400">SUPER_ADMIN_CLAIM_SECRET</code>. Once claimed, this setup
            route locks permanently.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Super Admin Display Name"
            required
            placeholder="Platform Owner"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            leftAddon={<User className="h-4 w-4" />}
          />

          <Input
            label="Owner Email Address"
            type="email"
            required
            placeholder="owner@sequencelizmusic.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftAddon={<Mail className="h-4 w-4" />}
          />

          <Input
            label="Super Admin Password (Min 12 chars)"
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="Strong password (upper, lower & number)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftAddon={<Lock className="h-4 w-4" />}
            rightAddon={
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-zinc-400 hover:text-zinc-100"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          <Input
            label="Server Claim Secret (SUPER_ADMIN_CLAIM_SECRET)"
            type={showSecret ? 'text' : 'password'}
            required
            placeholder="Paste backend SUPER_ADMIN_CLAIM_SECRET"
            value={claimSecret}
            onChange={(e) => setClaimSecret(e.target.value)}
            leftAddon={<KeyRound className="h-4 w-4" />}
            rightAddon={
              <button
                type="button"
                onClick={() => setShowSecret((p) => !p)}
                aria-label={showSecret ? 'Hide secret' : 'Show secret'}
                className="text-zinc-400 hover:text-zinc-100"
              >
                {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span>{submitting ? 'Initializing...' : 'Claim Super Admin & Enter'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="pt-3 border-t border-zinc-800 text-xs text-zinc-400 flex justify-between">
          <span>Already initialized?</span>
          <Link to="/login" className="text-amber-400 hover:underline font-medium">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

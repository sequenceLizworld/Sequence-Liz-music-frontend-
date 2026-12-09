import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Eye, EyeOff, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../store/authStore';
import { apiRequest, BackendApiError } from '../../services/apiClient';

interface BootstrapStatusResponse {
  superAdminExists: boolean;
  claimAvailable: boolean;
}

interface ClaimSuperAdminResponse {
  user: {
    id: string;
    email: string;
    displayName: string;
    role: 'SUPER_ADMIN';
  };
  claimedAt: string;
}

export const ClaimSuperAdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshProfile } = useAuth();

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [claimAvailable, setClaimAvailable] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [claimSecret, setClaimSecret] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [claimedSuccess, setClaimedSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await apiRequest<BootstrapStatusResponse>('/auth/bootstrap-status');
        if (active) {
          setClaimAvailable(status.claimAvailable && !status.superAdminExists);
        }
      } catch (err) {
        if (active) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Unable to verify platform Super Admin bootstrap status.'
          );
        }
      } finally {
        if (active) {
          setCheckingStatus(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isAuthenticated || !user) {
      setErrorMessage('Please sign in to your account before claiming Super Admin ownership.');
      return;
    }

    if (!password.trim() || !claimSecret.trim()) {
      setErrorMessage('Both your current account password and the Super Admin claim secret are required.');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest<ClaimSuperAdminResponse>('/auth/claim-super-admin', {
        method: 'POST',
        requireAuth: true,
        body: {
          password,
          claimSecret: claimSecret.trim(),
        },
      });

      setPassword('');
      setClaimSecret('');
      setClaimedSuccess(true);
      await refreshProfile();
    } catch (err) {
      if (err instanceof BackendApiError) {
        setErrorMessage(err.message);
        if (err.code === 'SUPER_ADMIN_ALREADY_CLAIMED') {
          setClaimAvailable(false);
        }
      } else {
        setErrorMessage('An unexpected error occurred while claiming Super Admin ownership.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingStatus) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center text-sm text-zinc-400">
          Verifying platform ownership lock status...
        </div>
      </div>
    );
  }

  if (claimedSuccess || user?.role === 'SUPER_ADMIN') {
    return (
      <div className="max-w-lg mx-auto my-12 p-8 rounded-2xl bg-zinc-900/90 border border-emerald-500/30 text-zinc-100">
        <div className="flex items-center gap-3 text-emerald-400 mb-4">
          <CheckCircle2 className="w-7 h-7" />
          <h1 className="text-xl font-bold">Super Admin Ownership Active</h1>
        </div>
        <p className="text-sm text-zinc-300 leading-relaxed mb-6">
          This account now holds the permanent, single-owner <strong>SUPER_ADMIN</strong> governance
          role for <strong>SEQUENCE LIZ MUSIC</strong>. Future ownership claims are permanently locked.
        </p>
        <button
          type="button"
          onClick={() => navigate('/admin')}
          className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold transition"
        >
          Open Super Admin Governance Console
        </button>
      </div>
    );
  }

  if (claimAvailable === false) {
    return (
      <div className="max-w-lg mx-auto my-12 p-8 rounded-2xl bg-zinc-900/90 border border-zinc-800 text-zinc-100">
        <div className="flex items-center gap-3 text-amber-400 mb-4">
          <Lock className="w-6 h-6" />
          <h1 className="text-xl font-bold">Super Admin Ownership Already Claimed</h1>
        </div>
        <p className="text-sm text-zinc-400 leading-relaxed mb-6">
          SEQUENCE LIZ MUSIC enforces a strict single-owner governance model. Platform Super Admin
          ownership has already been claimed and cannot be transferred or claimed again.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center w-full py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium transition"
        >
          Return to Home
        </Link>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="max-w-lg mx-auto my-12 p-8 rounded-2xl bg-zinc-900/90 border border-zinc-800 text-zinc-100">
        <div className="flex items-center gap-3 text-amber-400 mb-4">
          <ShieldCheck className="w-7 h-7" />
          <h1 className="text-xl font-bold">Sign In Required to Claim Ownership</h1>
        </div>
        <p className="text-sm text-zinc-400 leading-relaxed mb-6">
          For security, you must first register and sign in to your owner account before claiming
          the one-time <strong>SUPER_ADMIN</strong> role.
        </p>
        <div className="flex gap-3">
          <Link
            to="/login"
            state={{ from: '/claim-super-admin' }}
            className="flex-1 text-center py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold transition"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="flex-1 text-center py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium transition"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto my-12 p-8 rounded-2xl bg-zinc-900/90 border border-zinc-800 text-zinc-100">
      <div className="flex items-center gap-3 text-amber-400 mb-2">
        <ShieldCheck className="w-7 h-7" />
        <h1 className="text-xl font-bold">Claim Super Admin Ownership</h1>
      </div>
      <p className="text-sm text-zinc-400 mb-6">
        Signed in as <span className="text-zinc-200 font-medium">{user.email}</span>. This action
        permanently assigns the single platform <strong>SUPER_ADMIN</strong> role to your account.
      </p>

      {errorMessage && (
        <div className="mb-5 p-4 rounded-xl bg-red-950/60 border border-red-500/40 flex items-start gap-3 text-sm text-red-200">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
            Current Account Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              placeholder="Enter your account password"
              className="w-full px-4 py-3 pr-11 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
            Server Super Admin Claim Secret
          </label>
          <div className="relative">
            <input
              type={showSecret ? 'text' : 'password'}
              value={claimSecret}
              onChange={(e) => setClaimSecret(e.target.value)}
              autoComplete="off"
              required
              placeholder="Paste your 32+ character server claim secret"
              className="w-full px-4 py-3 pr-11 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={() => setShowSecret((prev) => !prev)}
              aria-label={showSecret ? 'Hide claim secret' : 'Show claim secret'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
            >
              {showSecret ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold transition"
        >
          {submitting ? 'Verifying & Claiming Ownership...' : 'Claim Permanent Super Admin Role'}
        </button>
      </form>
    </div>
  );
};

export default ClaimSuperAdminPage;

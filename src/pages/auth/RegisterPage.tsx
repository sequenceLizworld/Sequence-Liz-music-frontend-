import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Music2, UserPlus, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { apiRequest, BackendApiError } from '../../services/apiClient';
import { useAuth } from '../../store/authStore';

type AccountCategory = 'LISTENER' | 'ARTIST';
type ArtistSubtype =
  | 'SOLO_ARTIST'
  | 'BAND_GROUP'
  | 'PRODUCER_BEATMAKER'
  | 'RECORD_LABEL'
  | 'CREATOR';

const ARTIST_SUBTYPES: Array<{ value: ArtistSubtype; label: string }> = [
  { value: 'SOLO_ARTIST', label: 'Solo Artist' },
  { value: 'BAND_GROUP', label: 'Band / Collective' },
  { value: 'PRODUCER_BEATMAKER', label: 'Producer / Beatmaker' },
  { value: 'RECORD_LABEL', label: 'Record Label' },
  { value: 'CREATOR', label: 'Music Creator' },
];

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const [category, setCategory] = useState<AccountCategory>('LISTENER');
  const [artistSubtype, setArtistSubtype] = useState<ArtistSubtype>('SOLO_ARTIST');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!acceptedTerms) {
      setErrorMessage('You must explicitly accept the Terms and Conditions to create an account.');
      return;
    }

    if (
      password.length < 10 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setErrorMessage(
        'Password must be at least 10 characters and include uppercase, lowercase, and a number.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const trimmedName = displayName.trim();

      const body =
        category === 'LISTENER'
          ? {
              displayName: trimmedName,
              email: normalizedEmail,
              password,
              accountType: 'LISTENER',
              acceptedTerms: true as const,
            }
          : {
              artistDisplayName: trimmedName,
              email: normalizedEmail,
              password,
              accountType: artistSubtype,
              acceptedTerms: true as const,
            };

      await apiRequest('/auth/register', {
        method: 'POST',
        body,
      });

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (signInError) {
        navigate('/login', {
          state: { message: 'Account created successfully. Please sign in.' },
        });
        return;
      }

      await refreshProfile();
      navigate(category === 'ARTIST' ? '/artist/studio' : '/');
    } catch (err) {
      if (err instanceof BackendApiError) {
        const detailText = err.details?.[0]?.message;
        setErrorMessage(detailText ? `${err.message} (${detailText})` : err.message);
      } else {
        setErrorMessage('Registration failed. Please verify your details and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 p-8 rounded-2xl bg-zinc-900/90 border border-zinc-800 text-zinc-100">
      <div className="flex items-center gap-2.5 text-amber-400 mb-2">
        <Music2 className="w-6 h-6" />
        <span className="text-xs font-bold uppercase tracking-widest">SEQUENCE LIZ MUSIC</span>
      </div>
      <h1 className="text-2xl font-bold mb-1">Create Your Account</h1>
      <p className="text-sm text-zinc-400 mb-6">
        Join as a Listener or Creator to stream and publish independent music.
      </p>

      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-950 border border-zinc-800 mb-6">
        <button
          type="button"
          onClick={() => setCategory('LISTENER')}
          className={`py-2.5 rounded-lg text-sm font-semibold transition ${
            category === 'LISTENER'
              ? 'bg-amber-500 text-zinc-950'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Listener
        </button>
        <button
          type="button"
          onClick={() => setCategory('ARTIST')}
          className={`py-2.5 rounded-lg text-sm font-semibold transition ${
            category === 'ARTIST'
              ? 'bg-amber-500 text-zinc-950'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Artist / Creator
        </button>
      </div>

      {errorMessage && (
        <div className="mb-5 p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 flex items-start gap-2.5 text-sm text-red-200">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {category === 'ARTIST' && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Creator Account Type
            </label>
            <select
              value={artistSubtype}
              onChange={(e) => setArtistSubtype(e.target.value as ArtistSubtype)}
              className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-amber-500"
            >
              {ARTIST_SUBTYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            {category === 'ARTIST' ? 'Artist / Stage Name' : 'Display Name'}
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            minLength={2}
            maxLength={80}
            placeholder={category === 'ARTIST' ? 'e.g. Eko Brass Collective' : 'Your display name'}
            className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={10}
              autoComplete="new-password"
              placeholder="Min 10 chars, upper, lower & number"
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

        <label className="flex items-start gap-3 pt-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-1 rounded border-zinc-700 bg-zinc-950 text-amber-500 focus:ring-amber-500"
          />
          <span className="text-xs text-zinc-400 leading-relaxed">
            I explicitly agree to the SEQUENCE LIZ MUSIC Terms of Service and Creator Licensing
            Guidelines.
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold flex items-center justify-center gap-2 transition"
        >
          <UserPlus className="w-4 h-4" />
          {submitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-400">
        Already have an account?{' '}
        <Link to="/login" className="text-amber-400 hover:underline font-medium">
          Sign In
        </Link>
      </p>
    </div>
  );
};

export default RegisterPage;

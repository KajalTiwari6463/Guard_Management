"use client";

// app/auth/login/page.tsx
import { useState } from 'react';
import { useSupabase } from '@/lib/supabaseProvider';
import { useRouter } from 'next/navigation';
import { BottomNav } from '@/components/BottomNav';

export default function Login() {
  const { supabase } = useSupabase();
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const isEnvMissing =
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('example.supabase.co');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (isEnvMissing) {
      setError('Supabase is not connected yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local and restart npm run dev.');
      return;
    }
    setLoading(true);

    if (mode === 'signin') {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      if (data.user) {
        await supabase.from('owners').upsert({ id: data.user.id, email: data.user.email });
      }
      setLoading(false);
      router.push('/dashboard');
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      if (data.user) {
        await supabase.from('owners').upsert({ id: data.user.id, email: data.user.email });
      }
      setLoading(false);
      if (data.session) {
        router.push('/dashboard');
      } else {
        setInfo('Account created! Please check your email to confirm, then sign in.');
        setMode('signin');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 pb-24 bg-gray-50">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div className="text-center">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Guard Manager</p>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">
            {mode === 'signin' ? 'Agency Sign In' : 'Create Agency Account'}
          </h1>
        </div>

        {isEnvMissing && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3 space-y-1">
            <p className="font-semibold">Supabase not connected yet</p>
            <p>
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{' '}
              <code>.env.local</code> and restart <code>npm run dev</code>.
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`py-2 rounded-lg transition ${
              mode === 'signin' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`py-2 rounded-lg transition ${
              mode === 'signup' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
            <input
              type="email"
              placeholder="owner@agency.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Password</label>
            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {error && <p className="text-red-600 text-xs bg-red-50 p-2.5 rounded-xl">{error}</p>}
          {info && <p className="text-emerald-700 text-xs bg-emerald-50 p-2.5 rounded-xl">{info}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl shadow-sm transition"
          >
            {loading ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
      <BottomNav />
    </div>
  );
}

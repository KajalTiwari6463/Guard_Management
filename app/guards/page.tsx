"use client";

// app/guards/page.tsx
import { useEffect, useState } from 'react';
import { useSupabase } from '@/lib/supabaseProvider';
import { GuardCard } from '@/components/GuardCard';
import { BottomNav } from '@/components/BottomNav';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { SignInPrompt } from '@/components/SignInPrompt';
import Link from 'next/link';

export default function GuardList() {
  const { supabase, session } = useSupabase();
  const [guards, setGuards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    const fetchGuards = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('guards')
        .select('*, sites(name)')
        .eq('company_id', session.user.id)
        .order('created_at', { ascending: false });
      if (!error) setGuards(data || []);
      setLoading(false);
    };
    fetchGuards();
  }, [session, supabase]);

  const filtered = guards.filter((g) => {
    const matchesSearch =
      g.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      g.phone?.includes(search);
    const matchesFilter = filter === 'all' || g.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Security Guards</h1>
            <p className="text-xs text-gray-500">{guards.length} guards in database</p>
          </div>
          {session && (
            <Link
              href="/guards/add"
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2 px-4 rounded-xl shadow-sm transition"
            >
              + Add Guard
            </Link>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {!session ? (
          <SignInPrompt title="Sign in to view your Guards" />
        ) : (
          <>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                placeholder="Search by name or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex bg-white border border-gray-200 rounded-xl p-1 gap-1">
                {(['all', 'active', 'inactive'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition ${
                      filter === status ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-12">
                <LoadingSpinner />
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-500 text-sm">
                No guards found. Tap <strong>+ Add Guard</strong> to add your first guard.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filtered.map((g) => (
                  <GuardCard
                    key={g.id}
                    id={g.id}
                    name={g.full_name}
                    photoUrl={g.photo_url}
                    phone={g.phone}
                    siteName={g.sites?.name}
                    status={g.status}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

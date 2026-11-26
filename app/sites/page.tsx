"use client";

// app/sites/page.tsx
import { useEffect, useState } from 'react';
import { useSupabase } from '@/lib/supabaseProvider';
import { BottomNav } from '@/components/BottomNav';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { SignInPrompt } from '@/components/SignInPrompt';

export default function SitesPage() {
  const { supabase, session } = useSupabase();
  const [sites, setSites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    contact_person: '',
    contact_phone: '',
    address: '',
    guards_required: '2',
  });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    const fetchSites = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('sites')
        .select('*')
        .eq('company_id', session.user.id)
        .order('created_at', { ascending: false });
      if (!error) setSites(data || []);
      setLoading(false);
    };
    fetchSites();
  }, [session, supabase]);

  const handleAddSite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setMsg('');
    const { data, error } = await supabase
      .from('sites')
      .insert({
        company_id: session.user.id,
        name: form.name,
        contact_person: form.contact_person || null,
        contact_phone: form.contact_phone || null,
        address: form.address || null,
        guards_required: Number(form.guards_required) || 1,
      })
      .select()
      .single();
    if (error) {
      setMsg(error.message);
    } else if (data) {
      setSites([data, ...sites]);
      setForm({ name: '', contact_person: '', contact_phone: '', address: '', guards_required: '2' });
      setShowAdd(false);
      setMsg('Site saved to database!');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Client Sites</h1>
            <p className="text-xs text-gray-500">{sites.length} locations in database</p>
          </div>
          {session && (
            <button
              onClick={() => setShowAdd(!showAdd)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2 px-4 rounded-xl shadow-sm transition"
            >
              {showAdd ? 'Cancel' : '+ Add Site'}
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {!session ? (
          <SignInPrompt title="Sign in to manage Client Sites" />
        ) : (
          <>
            {msg && (
              <div className="bg-blue-50 border border-blue-200 text-blue-800 text-sm p-3 rounded-xl">
                {msg}
              </div>
            )}

            {showAdd && (
              <form onSubmit={handleAddSite} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
                <h2 className="font-semibold text-gray-800 text-sm">New Client Site</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Site Name (e.g. Tech Park Gate A)"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="p-2.5 border border-gray-200 rounded-xl text-sm"
                  />
                  <input
                    placeholder="Client / Contact Person"
                    value={form.contact_person}
                    onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                    className="p-2.5 border border-gray-200 rounded-xl text-sm"
                  />
                  <input
                    placeholder="Contact Phone"
                    value={form.contact_phone}
                    onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                    className="p-2.5 border border-gray-200 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="Guards Required"
                    value={form.guards_required}
                    onChange={(e) => setForm({ ...form, guards_required: e.target.value })}
                    className="p-2.5 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <input
                  placeholder="Site Address"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full p-2.5 border border-gray-200 rounded-xl text-sm"
                />
                <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-xl text-sm">
                  Save Site
                </button>
              </form>
            )}

            {loading ? (
              <div className="py-12">
                <LoadingSpinner />
              </div>
            ) : sites.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-500 text-sm">
                No sites added yet. Tap <strong>+ Add Site</strong> to create your first client site.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {sites.map((site) => (
                  <div key={site.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{site.name}</h3>
                        <p className="text-xs text-blue-600 font-medium">
                          {site.contact_person || 'No contact person'}
                          {site.contact_phone ? ` • ${site.contact_phone}` : ''}
                        </p>
                      </div>
                      <span className="bg-purple-50 text-purple-700 border border-purple-200 text-xs font-semibold px-2.5 py-1 rounded-full shrink-0">
                        {site.guards_required || 1} Guards
                      </span>
                    </div>
                    {site.address && <p className="text-xs text-gray-500">{site.address}</p>}
                  </div>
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

"use client";

// app/guards/add/page.tsx
import { useState, useEffect } from 'react';
import { useSupabase } from '@/lib/supabaseProvider';
import { useRouter } from 'next/navigation';
import { BottomNav } from '@/components/BottomNav';
import Link from 'next/link';

export default function AddGuard() {
  const { supabase, session } = useSupabase();
  const router = useRouter();
  const [sites, setSites] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    aadhaar_number: '',
    address: '',
    emergency_contact: '',
    joining_date: '',
    monthly_salary: '',
    site_id: '',
    status: 'active',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!session) return;
    supabase
      .from('sites')
      .select('id, name')
      .eq('company_id', session.user.id)
      .then(({ data }) => setSites(data || []));
  }, [session, supabase]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      setError('Please sign in first to save a new guard to Supabase.');
      return;
    }
    setSaving(true);
    setError('');
    const { error } = await supabase.from('guards').insert({
      company_id: session.user.id,
      ...form,
      site_id: form.site_id || null,
      monthly_salary: Number(form.monthly_salary),
    });
    setSaving(false);
    if (error) setError(error.message);
    else router.push('/guards');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <Link href="/guards" className="text-sm text-blue-600 font-medium hover:underline">
            &larr; Back
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Add New Guard</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
              <input name="full_name" placeholder="e.g. Rajesh Kumar" value={form.full_name} onChange={handleChange} required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Mobile Number</label>
              <input name="phone" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Aadhaar / ID Number</label>
              <input name="aadhaar_number" placeholder="12-digit Aadhaar" value={form.aadhaar_number} onChange={handleChange} className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Emergency Contact</label>
              <input name="emergency_contact" placeholder="Family phone number" value={form.emergency_contact} onChange={handleChange} className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Joining Date</label>
              <input type="date" name="joining_date" value={form.joining_date} onChange={handleChange} className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Monthly Salary (Rs.) *</label>
              <input name="monthly_salary" placeholder="e.g. 15000" type="number" value={form.monthly_salary} onChange={handleChange} required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Assigned Site</label>
              <select name="site_id" value={form.site_id} onChange={handleChange} className="w-full p-2.5 border border-gray-200 rounded-xl text-sm bg-white">
                <option value="">Select Site (optional)</option>
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="w-full p-2.5 border border-gray-200 rounded-xl text-sm bg-white">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Full Address</label>
            <input name="address" placeholder="House No, Street, City" value={form.address} onChange={handleChange} className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" />
          </div>

          {error && <p className="text-red-600 text-sm bg-red-50 p-2.5 rounded-xl">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl shadow-sm transition"
          >
            {saving ? 'Saving...' : 'Save Guard'}
          </button>
        </form>
      </main>
      <BottomNav />
    </div>
  );
}

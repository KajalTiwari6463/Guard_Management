// components/GuardDetails.tsx
"use client";

import { useSupabase } from '@/lib/supabaseProvider';
import { useEffect, useState } from 'react';
import { LoadingSpinner } from '@/components/LoadingSpinner';

interface Guard {
  id: string;
  full_name: string;
  phone?: string;
  photo_url?: string;
  aadhaar_number?: string;
  address?: string;
  emergency_contact?: string;
  joining_date?: string;
  monthly_salary?: number;
  status?: string;
  site_id?: string;
}

export const GuardDetails = ({ guardId }: { guardId: string }) => {
  const { supabase, session } = useSupabase();
  const [guard, setGuard] = useState<Guard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    const fetchGuard = async () => {
      const { data, error } = await supabase
        .from('guards')
        .select('*')
        .eq('id', guardId)
        .single();
      if (!error) setGuard(data as Guard);
      setLoading(false);
    };
    fetchGuard();
  }, [session, guardId]);

  if (loading) return <LoadingSpinner />;
  if (!guard) return <p className="text-red-600">Guard not found.</p>;

  return (
    <div className="bg-white rounded-xl shadow p-4 mb-4">
      <h2 className="text-xl font-bold mb-2">{guard.full_name}</h2>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <p><strong>Phone:</strong> {guard.phone || '—'}</p>
        <p><strong>Status:</strong> {guard.status}</p>
        <p><strong>Aadhaar:</strong> {guard.aadhaar_number || '—'}</p>
        <p><strong>Monthly Salary:</strong> Rs. {guard.monthly_salary?.toLocaleString('en-IN') || '—'}</p>
        <p><strong>Joining Date:</strong> {guard.joining_date || '—'}</p>
        <p><strong>Emergency Contact:</strong> {guard.emergency_contact || '—'}</p>
        <p><strong>Address:</strong> {guard.address || '—'}</p>
      </div>
    </div>
  );
};

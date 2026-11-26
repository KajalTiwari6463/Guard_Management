// app/guards/[id]/page.tsx
"use client";

import { useState } from 'react';
import { GuardDetails } from '@/components/GuardDetails';
import { BottomNav } from '@/components/BottomNav';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useSupabase } from '@/lib/supabaseProvider';
import { useEffect } from 'react';

// Simple tab component
const TabButton = ({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) => (
  <button
    className={`px-4 py-2 rounded-t ${active ? 'bg-white text-blue-600' : 'bg-gray-200 text-gray-600'}`}
    onClick={onClick}
  >
    {label}
  </button>
);

export default function GuardProfile({ params }: { params: { id: string } }) {
  const { supabase, session } = useSupabase();
  const [activeTab, setActiveTab] = useState<'details' | 'attendance' | 'advances' | 'salary'>('details');
  const [attendance, setAttendance] = useState<any[]>([]);
  const [advances, setAdvances] = useState<any[]>([]);
  const [salary, setSalary] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    const fetchAll = async () => {
      const companyId = session.user.id;
      const guardId = params.id;
      const [{ data: att }, { data: adv }, { data: sal }] = await Promise.all([
        supabase.from('attendance').select('*').eq('company_id', companyId).eq('guard_id', guardId),
        supabase.from('advances').select('*').eq('company_id', companyId).eq('guard_id', guardId),
        supabase.from('salary_records').select('*').eq('company_id', companyId).eq('guard_id', guardId),
      ]);
      setAttendance(att || []);
      setAdvances(adv || []);
      setSalary(sal || []);
      setLoading(false);
    };
    fetchAll();
  }, [session, params.id]);

  if (!session) return <p className="p-4">Please log in.</p>;

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <GuardDetails guardId={params.id} />

      <div className="border-b border-gray-300 mb-4">
        <div className="flex">
          <TabButton active={activeTab === 'details'} onClick={() => setActiveTab('details')} label="Details" />
          <TabButton active={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} label="Attendance" />
          <TabButton active={activeTab === 'advances'} onClick={() => setActiveTab('advances')} label="Advances" />
          <TabButton active={activeTab === 'salary'} onClick={() => setActiveTab('salary')} label="Salary" />
        </div>
      </div>

      {loading && <LoadingSpinner />}

      {!loading && activeTab === 'attendance' && (
        <div className="p-4">
          <h3 className="text-lg font-semibold mb-2">Attendance History</h3>
          {attendance.length === 0 ? (
            <p>No attendance records.</p>
          ) : (
            <table className="w-full table-auto">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">Date</th>
                  <th className="p-2 text-left">Status</th>
                  <th className="p-2 text-left">Overtime hrs</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((a) => (
                  <tr key={a.id} className="border-t">
                    <td className="p-2">{a.date}</td>
                    <td className="p-2 capitalize">{a.status}</td>
                    <td className="p-2">{a.overtime_hours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {!loading && activeTab === 'advances' && (
        <div className="p-4">
          <h3 className="text-lg font-semibold mb-2">Advance History</h3>
          {advances.length === 0 ? (
            <p>No advances recorded.</p>
          ) : (
            <table className="w-full table-auto">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">Date</th>
                  <th className="p-2 text-left">Amount</th>
                  <th className="p-2 text-left">Note</th>
                </tr>
              </thead>
              <tbody>
                {advances.map((a) => (
                  <tr key={a.id} className="border-t">
                    <td className="p-2">{a.date}</td>
                    <td className="p-2">Rs. {Number(a.amount).toLocaleString('en-IN')}</td>
                    <td className="p-2">{a.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {!loading && activeTab === 'salary' && (
        <div className="p-4">
          <h3 className="text-lg font-semibold mb-2">Salary Records</h3>
          {salary.length === 0 ? (
            <p>No salary records.</p>
          ) : (
            <table className="w-full table-auto">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">Month</th>
                  <th className="p-2 text-left">Net Pay</th>
                  <th className="p-2 text-left">PDF</th>
                </tr>
              </thead>
              <tbody>
                {salary.map((s) => (
                  <tr key={s.id} className="border-t">
                    <td className="p-2">{new Date(s.month).toLocaleString('default', { month: 'short', year: 'numeric' })}</td>
                    <td className="p-2">Rs. {Number(s.net_pay).toLocaleString('en-IN')}</td>
                    <td className="p-2">
                      {s.pdf_url ? (
                        <a href={s.pdf_url} target="_blank" className="text-blue-600 underline">View</a>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <BottomNav />
    </div>
  );
}

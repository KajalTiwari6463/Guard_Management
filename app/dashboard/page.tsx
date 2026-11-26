"use client";

import Link from 'next/link';
import { StatCard } from '@/components/StatCard';
import { BottomNav } from '@/components/BottomNav';
import { SignInPrompt } from '@/components/SignInPrompt';
import { useSupabase } from '@/lib/supabaseProvider';
import { useEffect, useState } from 'react';
import { LoadingSpinner } from '@/components/LoadingSpinner';

interface DutyItem {
  id: string;
  status: string;
  overtime_hours: number;
  guards?: { full_name?: string; sites?: { name?: string } | null } | null;
}

export default function Dashboard() {
  const { supabase, session } = useSupabase();
  const [stats, setStats] = useState({ guards: 0, present: 0, absent: 0, salary: 0 });
  const [todayRoster, setTodayRoster] = useState<DutyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const companyId = session.user.id;
        const today = new Date().toISOString().split('T')[0];

        const [
          { count: guards },
          { count: present },
          { count: absent },
          { data: salaryRows },
          { data: rosterRows },
        ] = await Promise.all([
          supabase.from('guards').select('id', { count: 'exact', head: true }).eq('company_id', companyId),
          supabase.from('attendance').select('id', { count: 'exact', head: true }).eq('company_id', companyId).eq('date', today).eq('status', 'present'),
          supabase.from('attendance').select('id', { count: 'exact', head: true }).eq('company_id', companyId).eq('date', today).eq('status', 'absent'),
          supabase.from('salary_records').select('net_pay').eq('company_id', companyId),
          supabase
            .from('attendance')
            .select('id, status, overtime_hours, guards(full_name, sites(name))')
            .eq('company_id', companyId)
            .eq('date', today)
            .limit(8),
        ]);

        const totalSalary = (salaryRows ?? []).reduce((acc, row) => acc + Number(row.net_pay || 0), 0);
        setStats({ guards: guards ?? 0, present: present ?? 0, absent: absent ?? 0, salary: totalSalary });
        setTodayRoster((rosterRows as DutyItem[]) ?? []);
        setError(null);
      } catch (e) {
        console.error(e);
        setError('Failed to load dashboard data from Supabase.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [session, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-blue-700 text-white px-4 pt-5 pb-7 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-blue-200 uppercase tracking-wider font-medium">Security Agency</p>
            <h1 className="text-2xl font-bold mt-0.5">Guard Manager</h1>
          </div>
          {!session ? (
            <Link
              href="/auth/login"
              className="bg-white text-blue-700 text-sm font-semibold px-4 py-2 rounded-xl shadow-sm hover:bg-blue-50 transition"
            >
              Sign In
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-xs bg-blue-600 border border-blue-500 px-3 py-1.5 rounded-full">
                {session.user.email}
              </span>
              <button
                onClick={handleSignOut}
                className="text-xs bg-blue-800 hover:bg-blue-900 px-3 py-1.5 rounded-xl font-medium transition"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 -mt-4 space-y-5">
        {!session ? (
          <SignInPrompt title="Sign in to view your live Dashboard" />
        ) : (
          <>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
                {error}
              </div>
            )}

            <section className="grid gap-3 grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Guards"
                value={stats.guards}
                subtitle="In database"
                accent="blue"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                }
              />
              <StatCard
                title="Present Today"
                value={stats.present}
                subtitle="On duty"
                accent="green"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                }
              />
              <StatCard
                title="Absent Today"
                value={stats.absent}
                subtitle="Marked absent"
                accent="red"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86l-8.4 14.53A1 1 0 002.75 20h18.5a1 1 0 00.86-1.61l-8.4-14.53a1 1 0 00-1.72 0z" />
                  </svg>
                }
              />
              <StatCard
                title="Salary Payable"
                value={`Rs. ${Number(stats.salary).toLocaleString('en-IN')}`}
                subtitle="Recorded slips"
                accent="amber"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V7m0 9v1" />
                  </svg>
                }
              />
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <h2 className="text-sm font-semibold text-gray-800 mb-3">Quick Actions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <Link href="/attendance" className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-center text-sm font-medium transition">
                  Mark Attendance
                </Link>
                <Link href="/guards/add" className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-center text-sm font-medium transition">
                  + Add Guard
                </Link>
                <Link href="/sites" className="p-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-center text-sm font-medium transition">
                  Manage Sites
                </Link>
                <Link href="/salary" className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-center text-sm font-medium transition">
                  Run Payroll
                </Link>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-800">Today&apos;s Duty Roster</h2>
                <Link href="/attendance" className="text-xs font-medium text-blue-600 hover:underline">
                  Mark / Edit
                </Link>
              </div>
              {todayRoster.length === 0 ? (
                <p className="text-sm text-gray-500 py-4 text-center">
                  No attendance marked for today yet.
                </p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {todayRoster.map((item) => (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">
                          {item.guards?.full_name || 'Guard'}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {item.guards?.sites?.name || 'Unassigned Site'}
                          {item.overtime_hours > 0 ? ` • OT: ${item.overtime_hours}h` : ''}
                        </p>
                      </div>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize shrink-0 ${
                          item.status === 'present'
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.status === 'half_day'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {item.status.replace('_', '-')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

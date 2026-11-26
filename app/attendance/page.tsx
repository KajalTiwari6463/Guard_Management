"use client";

// app/attendance/page.tsx
import { useEffect, useState } from 'react';
import { useSupabase } from '@/lib/supabaseProvider';
import { BottomNav } from '@/components/BottomNav';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { SignInPrompt } from '@/components/SignInPrompt';

type AttendanceStatus = 'present' | 'absent' | 'half_day';

interface GuardAttendanceRow {
  id?: string;
  guard_id: string;
  full_name: string;
  site_name?: string;
  status: AttendanceStatus;
  overtime_hours: number;
}

export default function AttendancePage() {
  const { supabase, session } = useSupabase();
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [rows, setRows] = useState<GuardAttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    const fetchAttendance = async () => {
      setLoading(true);
      const companyId = session.user.id;
      const [{ data: guards }, { data: existing }] = await Promise.all([
        supabase.from('guards').select('id, full_name, sites(name)').eq('company_id', companyId).eq('status', 'active'),
        supabase.from('attendance').select('id, guard_id, status, overtime_hours').eq('company_id', companyId).eq('date', date),
      ]);

      const existingMap = new Map((existing || []).map((e) => [e.guard_id, e]));
      const merged: GuardAttendanceRow[] = (guards || []).map((g: any) => {
        const rec = existingMap.get(g.id);
        return {
          id: rec?.id,
          guard_id: g.id,
          full_name: g.full_name,
          site_name: g.sites?.name,
          status: (rec?.status as AttendanceStatus) || 'present',
          overtime_hours: Number(rec?.overtime_hours || 0),
        };
      });
      setRows(merged);
      setLoading(false);
    };
    fetchAttendance();
  }, [session, date, supabase]);

  const updateRow = (guardId: string, patch: Partial<GuardAttendanceRow>) => {
    setRows((prev) => prev.map((r) => (r.guard_id === guardId ? { ...r, ...patch } : r)));
  };

  const handleSave = async () => {
    if (!session) return;
    setSaving(true);
    setMessage('');

    const companyId = session.user.id;
    // Delete existing records for this date & company, then insert fresh rows
    await supabase.from('attendance').delete().eq('company_id', companyId).eq('date', date);

    const payload = rows.map((r) => ({
      company_id: companyId,
      guard_id: r.guard_id,
      date,
      status: r.status,
      overtime_hours: r.overtime_hours,
    }));

    const { error } = await supabase.from('attendance').insert(payload);
    setSaving(false);
    setMessage(error ? error.message : `Attendance saved for ${date}!`);
  };

  const counts = {
    present: rows.filter((r) => r.status === 'present').length,
    half_day: rows.filter((r) => r.status === 'half_day').length,
    absent: rows.filter((r) => r.status === 'absent').length,
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Daily Attendance</h1>
            <p className="text-xs text-gray-500">Tap status to mark shift</p>
          </div>
          {session && (
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
            />
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {!session ? (
          <SignInPrompt title="Sign in to mark Attendance" />
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                <p className="text-lg font-bold text-emerald-700">{counts.present}</p>
                <p className="text-xs text-emerald-600 font-medium">Present</p>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                <p className="text-lg font-bold text-amber-700">{counts.half_day}</p>
                <p className="text-xs text-amber-600 font-medium">Half-Day</p>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                <p className="text-lg font-bold text-rose-700">{counts.absent}</p>
                <p className="text-xs text-rose-600 font-medium">Absent</p>
              </div>
            </div>

            {message && (
              <div className="bg-blue-50 border border-blue-200 text-blue-800 text-sm p-3 rounded-xl">
                {message}
              </div>
            )}

            {loading ? (
              <div className="py-12">
                <LoadingSpinner />
              </div>
            ) : rows.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-sm text-gray-500">
                No active guards in database. Add guards first to mark attendance.
              </div>
            ) : (
              <div className="space-y-3">
                {rows.map((row) => (
                  <div key={row.guard_id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-gray-900">{row.full_name}</p>
                        {row.site_name && <p className="text-xs text-gray-500">Site: {row.site_name}</p>}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <label className="text-xs text-gray-500">OT (hrs):</label>
                        <input
                          type="number"
                          min="0"
                          max="12"
                          value={row.overtime_hours}
                          onChange={(e) => updateRow(row.guard_id, { overtime_hours: Number(e.target.value) })}
                          className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-sm text-center"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { key: 'present', label: 'Present', active: 'bg-emerald-600 text-white border-emerald-600' },
                          { key: 'half_day', label: 'Half-Day', active: 'bg-amber-500 text-white border-amber-500' },
                          { key: 'absent', label: 'Absent', active: 'bg-rose-600 text-white border-rose-600' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => updateRow(row.guard_id, { status: opt.key })}
                          className={`py-2 rounded-xl text-xs font-semibold border transition ${
                            row.status === opt.key
                              ? opt.active
                              : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3.5 rounded-2xl shadow-sm transition"
                >
                  {saving ? 'Saving Attendance...' : 'Save Attendance'}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

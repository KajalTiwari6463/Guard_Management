"use client";

// app/salary/page.tsx
import { useEffect, useState } from 'react';
import { useSupabase } from '@/lib/supabaseProvider';
import { BottomNav } from '@/components/BottomNav';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { SignInPrompt } from '@/components/SignInPrompt';
import { jsPDF } from 'jspdf';

interface SalaryRow {
  guard_id: string;
  full_name: string;
  phone?: string;
  base_salary: number;
  days_present: number;
  half_days: number;
  overtime_pay: number;
  advances: number;
  net_pay: number;
}

export default function SalaryPage() {
  const { supabase, session } = useSupabase();
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [rows, setRows] = useState<SalaryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    const fetchSalary = async () => {
      setLoading(true);
      const companyId = session.user.id;
      const startDate = `${month}-01`;
      const [y, m] = month.split('-').map(Number);
      const daysInMonth = new Date(y, m, 0).getDate();
      const endDate = `${month}-${String(daysInMonth).padStart(2, '0')}`;

      const [{ data: guards }, { data: attRows }, { data: advRows }] = await Promise.all([
        supabase.from('guards').select('id, full_name, phone, monthly_salary').eq('company_id', companyId),
        supabase
          .from('attendance')
          .select('guard_id, status, overtime_hours')
          .eq('company_id', companyId)
          .gte('date', startDate)
          .lte('date', endDate),
        supabase
          .from('advances')
          .select('guard_id, amount')
          .eq('company_id', companyId)
          .gte('date', startDate)
          .lte('date', endDate),
      ]);

      const calculated: SalaryRow[] = (guards || []).map((g: any) => {
        const base = Number(g.monthly_salary || 0);
        const dailyRate = base / 30;
        const hourlyRate = dailyRate / 8;

        const guardAtt = (attRows || []).filter((a: any) => a.guard_id === g.id);
        const daysPresent = guardAtt.filter((a: any) => a.status === 'present').length;
        const halfDays = guardAtt.filter((a: any) => a.status === 'half_day').length;
        const otHours = guardAtt.reduce((s: number, a: any) => s + Number(a.overtime_hours || 0), 0);
        const overtimePay = Math.round(otHours * hourlyRate);

        const advances = (advRows || [])
          .filter((adv: any) => adv.guard_id === g.id)
          .reduce((s: number, adv: any) => s + Number(adv.amount || 0), 0);

        const earned = Math.round((daysPresent + halfDays * 0.5) * dailyRate) + overtimePay;
        const netPay = Math.max(0, earned - advances);

        return {
          guard_id: g.id,
          full_name: g.full_name,
          phone: g.phone,
          base_salary: base,
          days_present: daysPresent,
          half_days: halfDays,
          overtime_pay: overtimePay,
          advances,
          net_pay: netPay,
        };
      });
      setRows(calculated);
      setLoading(false);
    };
    fetchSalary();
  }, [session, month, supabase]);

  const totalPayroll = rows.reduce((sum, r) => sum + r.net_pay, 0);

  const downloadSlip = (row: SalaryRow) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Guard Manager - Salary Slip', 20, 20);
    doc.setFontSize(12);
    doc.text(`Month: ${month}`, 20, 32);
    doc.text(`Guard Name: ${row.full_name}`, 20, 42);
    doc.text(`Base Salary: Rs. ${row.base_salary.toLocaleString('en-IN')}`, 20, 56);
    doc.text(`Days Present: ${row.days_present} (Half-days: ${row.half_days})`, 20, 66);
    doc.text(`Overtime Pay: + Rs. ${row.overtime_pay.toLocaleString('en-IN')}`, 20, 76);
    doc.text(`Advances Deducted: - Rs. ${row.advances.toLocaleString('en-IN')}`, 20, 86);
    doc.setFontSize(14);
    doc.text(`Net Payable: Rs. ${row.net_pay.toLocaleString('en-IN')}`, 20, 102);
    doc.save(`salary-slip-${row.full_name.replace(/\s+/g, '-').toLowerCase()}-${month}.pdf`);
  };

  const whatsappUrl = (row: SalaryRow) => {
    const text = encodeURIComponent(
      `Salary Slip (${month})\nGuard: ${row.full_name}\nPresent: ${row.days_present} days (Half: ${row.half_days})\nOvertime: Rs. ${row.overtime_pay}\nAdvances Deducted: Rs. ${row.advances}\nNet Payable: Rs. ${row.net_pay}`
    );
    const phone = (row.phone || '').replace(/\D/g, '');
    return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Payroll & Salary</h1>
            <p className="text-xs text-gray-500">Live calculation from attendance & advances</p>
          </div>
          {session && (
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
            />
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {!session ? (
          <SignInPrompt title="Sign in to calculate Payroll" />
        ) : (
          <>
            <div className="bg-blue-700 text-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs text-blue-200 uppercase font-medium">Total Net Payable ({month})</p>
                <p className="text-2xl font-bold mt-0.5">Rs. {totalPayroll.toLocaleString('en-IN')}</p>
              </div>
              <span className="bg-blue-600 px-3 py-1.5 rounded-xl text-xs font-medium">
                {rows.length} Guards
              </span>
            </div>

            {loading ? (
              <div className="py-12">
                <LoadingSpinner />
              </div>
            ) : rows.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-sm text-gray-500">
                No guards found in database.
              </div>
            ) : (
              <div className="space-y-3">
                {rows.map((row) => (
                  <div key={row.guard_id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{row.full_name}</h3>
                        <p className="text-xs text-gray-500">
                          Base: Rs. {row.base_salary.toLocaleString('en-IN')} &bull; Present: {row.days_present}d
                          {row.half_days > 0 ? ` + ${row.half_days} half` : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">Net Pay</p>
                        <p className="text-lg font-bold text-emerald-700">Rs. {row.net_pay.toLocaleString('en-IN')}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 rounded-xl p-2.5">
                      <div>Overtime: <span className="font-semibold text-emerald-700">+ Rs. {row.overtime_pay}</span></div>
                      <div>Advances: <span className="font-semibold text-rose-600">- Rs. {row.advances}</span></div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => downloadSlip(row)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2.5 rounded-xl transition"
                      >
                        Download PDF Slip
                      </button>
                      <a
                        href={whatsappUrl(row)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2.5 rounded-xl text-center transition"
                      >
                        Share WhatsApp
                      </a>
                    </div>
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

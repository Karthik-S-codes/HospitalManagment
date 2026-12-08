import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Stethoscope,
  Building2,
  CalendarClock,
  IndianRupee,
  Clock3,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import { dashboardApi } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { ErrorState, LoadingState } from '../components/PageState';

const STATUS_COLORS = {
  Completed: '#0d9488',
  Scheduled: '#2563eb',
  Cancelled: '#e11d48'
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await dashboardApi.getStats();
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <LoadingState label="Fetching live hospital statistics from MySQL..." />;
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;
  if (!data) return null;

  const { counts, recentAppointments, appointmentStatusStats, departmentStats } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Patients"
          value={counts.total_patients}
          subtitle="Registered in Patient table"
          icon={Users}
          accent="blue"
        />
        <StatCard
          title="Total Doctors"
          value={counts.total_doctors}
          subtitle="Active specialists across departments"
          icon={Stethoscope}
          accent="teal"
        />
        <StatCard
          title="Total Departments"
          value={counts.total_departments}
          subtitle="Specialized medical units"
          icon={Building2}
          accent="indigo"
        />
        <StatCard
          title="Total Appointments"
          value={counts.total_appointments}
          subtitle="Scheduled, completed & cancelled"
          icon={CalendarClock}
          accent="blue"
        />
        <StatCard
          title="Total Revenue (Paid)"
          value={`₹${Number(counts.total_revenue).toLocaleString('en-IN')}`}
          subtitle="Collected from successful payments"
          icon={IndianRupee}
          accent="emerald"
        />
        <StatCard
          title="Pending Payments"
          value={`${counts.pending_payments_count} (₹${Number(counts.pending_payments_amount).toLocaleString('en-IN')})`}
          subtitle={`${counts.low_stock_medicines} low-stock medicine(s) alert`}
          icon={counts.pending_payments_count > 0 ? Clock3 : AlertTriangle}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">Appointment Status Breakdown</h2>
            <p className="text-xs text-slate-500">Live distribution via GROUP BY status</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={appointmentStatusStats}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {appointmentStatusStats.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLORS[entry.name] || '#64748b'}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={32} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Department-wise Doctors & Appointments
            </h2>
            <p className="text-xs text-slate-500">
              Aggregated across Department, Doctor & Appointment tables
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentStats} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="doctors" name="Doctors" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="appointments" name="Appointments" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Appointments</h2>
            <p className="text-xs text-slate-500">Latest visits joined across Patient, Doctor & Department</p>
          </div>
          <Link
            to="/appointments"
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-3.5">ID</th>
                <th scope="col" className="px-6 py-3.5">Patient</th>
                <th scope="col" className="px-6 py-3.5">Doctor</th>
                <th scope="col" className="px-6 py-3.5">Department</th>
                <th scope="col" className="px-6 py-3.5">Date & Time</th>
                <th scope="col" className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentAppointments.map((appt) => (
                <tr key={appt.appointment_id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-500">
                    #{appt.appointment_id}
                  </td>
                  <td className="px-6 py-3.5 font-medium text-slate-900">{appt.patient_name}</td>
                  <td className="px-6 py-3.5 text-slate-700">{appt.doctor_name}</td>
                  <td className="px-6 py-3.5 text-slate-600">{appt.dept_name}</td>
                  <td className="px-6 py-3.5 text-slate-600 tabular-nums">
                    {appt.appointment_date} • {String(appt.appointment_time).slice(0, 5)}
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={appt.status} />
                  </td>
                </tr>
              ))}
              {recentAppointments.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No appointments recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

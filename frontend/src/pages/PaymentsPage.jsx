import { useCallback, useEffect, useState } from 'react';
import { CreditCard, IndianRupee, Plus, Search, Trash2 } from 'lucide-react';
import { appointmentApi, paymentApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import StatCard from '../components/StatCard';
import ModalDialog from '../components/ModalDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/PageState';

const METHODS = ['UPI', 'Card', 'Cash'];
const STATUSES = ['Pending', 'Paid', 'Failed'];

const INITIAL_FORM = {
  appointment_id: '',
  amount: '',
  payment_method: 'UPI',
  payment_status: 'Paid'
};

export default function PaymentsPage() {
  const { showToast } = useToast();
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({ total_revenue: 0, pending_amount: 0, paid_count: 0, pending_count: 0 });
  const [appointments, setAppointments] = useState([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    appointmentApi.getAll().then(setAppointments).catch(() => {});
  }, []);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      const res = await paymentApi.getAll(params);
      setPayments(res.data);
      setSummary(res.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(fetchPayments, 200);
    return () => clearTimeout(t);
  }, [fetchPayments]);

  const openCreate = () => {
    const firstAppt = appointments[0];
    setForm({
      ...INITIAL_FORM,
      appointment_id: firstAppt?.appointment_id || '',
      amount: firstAppt?.consultation_fee ? String(firstAppt.consultation_fee) : ''
    });
    setModalOpen(true);
  };

  const handleAppointmentSelect = (apptId) => {
    const found = appointments.find((a) => String(a.appointment_id) === String(apptId));
    setForm((prev) => ({
      ...prev,
      appointment_id: apptId,
      amount: found?.consultation_fee ? String(found.consultation_fee) : prev.amount
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await paymentApi.create(form);
      showToast(res.message);
      setModalOpen(false);
      fetchPayments();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (id, payment_status) => {
    try {
      const res = await paymentApi.updateStatus(id, { payment_status });
      showToast(res.message);
      fetchPayments();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const res = await paymentApi.remove(deleteTarget.payment_id);
      showToast(res.message);
      setDeleteTarget(null);
      fetchPayments();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Revenue Collected"
          value={`₹${Number(summary.total_revenue || 0).toLocaleString('en-IN')}`}
          subtitle={`${summary.paid_count || 0} completed payment(s)`}
          icon={IndianRupee}
          accent="emerald"
        />
        <StatCard
          title="Pending Collections"
          value={`₹${Number(summary.pending_amount || 0).toLocaleString('en-IN')}`}
          subtitle={`${summary.pending_count || 0} pending invoice(s)`}
          icon={CreditCard}
          accent="amber"
        />
        <StatCard
          title="Total Transactions"
          value={payments.length}
          subtitle="Demo billing ledger (MySQL Payment table)"
          icon={CreditCard}
          accent="blue"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient, doctor, appt ID..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by payment status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Record Payment
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchPayments} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payment records found"
          description="Generate a payment record for an appointment."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Payment ID</th>
                  <th scope="col" className="px-5 py-3.5">Appointment</th>
                  <th scope="col" className="px-5 py-3.5">Patient & Doctor</th>
                  <th scope="col" className="px-5 py-3.5">Amount</th>
                  <th scope="col" className="px-5 py-3.5">Method</th>
                  <th scope="col" className="px-5 py-3.5">Date</th>
                  <th scope="col" className="px-5 py-3.5">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((pay) => (
                  <tr key={pay.payment_id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">
                      #{pay.payment_id}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-700">
                      Appt #{pay.appointment_id}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">{pay.patient_name}</div>
                      <div className="text-xs text-slate-500">{pay.doctor_name}</div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-900 tabular-nums">
                      ₹{Number(pay.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-4 text-slate-700">{pay.payment_method}</td>
                    <td className="px-5 py-4 text-slate-600 tabular-nums">{pay.payment_date}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={pay.payment_status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <select
                          aria-label={`Change status for payment #${pay.payment_id}`}
                          value={pay.payment_status}
                          onChange={(e) => handleStatusUpdate(pay.payment_id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pay)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete payment #${pay.payment_id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Generate Payment Record"
        subtitle="Academic billing demonstration (no external payment gateway)."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="pay_appt" className="block text-sm font-medium text-slate-700">
              Appointment <span className="text-rose-500">*</span>
            </label>
            <select
              id="pay_appt"
              required
              value={form.appointment_id}
              onChange={(e) => handleAppointmentSelect(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Select appointment</option>
              {appointments.map((a) => (
                <option key={a.appointment_id} value={a.appointment_id}>
                  Appt #{a.appointment_id} — {a.patient_name} ({a.doctor_name})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pay_amount" className="block text-sm font-medium text-slate-700">
              Amount (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              id="pay_amount"
              type="number"
              min="1"
              step="0.01"
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="pay_method" className="block text-sm font-medium text-slate-700">
                Payment Method
              </label>
              <select
                id="pay_method"
                value={form.payment_method}
                onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pay_status" className="block text-sm font-medium text-slate-700">
                Payment Status
              </label>
              <select
                id="pay_status"
                value={form.payment_status}
                onChange={(e) => setForm({ ...form, payment_status: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Create Payment'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Payment Record"
        message={`Delete payment #${deleteTarget?.payment_id} (₹${deleteTarget?.amount})?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, Plus, Search, Trash2, XCircle } from 'lucide-react';
import { appointmentApi, doctorApi, patientApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import ModalDialog from '../components/ModalDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/PageState';

const INITIAL_FORM = {
  patient_id: '',
  doctor_id: '',
  appointment_date: new Date().toISOString().slice(0, 10),
  appointment_time: '10:00',
  reason: ''
};

export default function AppointmentsPage() {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [confirmAction, setConfirmAction] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    Promise.all([patientApi.getAll(), doctorApi.getAll()])
      .then(([p, d]) => {
        setPatients(p);
        setDoctors(d);
      })
      .catch(() => {});
  }, []);

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (dateFilter) params.date = dateFilter;
      if (statusFilter) params.status = statusFilter;
      const data = await appointmentApi.getAll(params);
      setAppointments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, dateFilter, statusFilter]);

  useEffect(() => {
    const t = setTimeout(fetchAppointments, 200);
    return () => clearTimeout(t);
  }, [fetchAppointments]);

  const openBookModal = () => {
    setForm({
      ...INITIAL_FORM,
      patient_id: patients[0]?.patient_id || '',
      doctor_id: doctors[0]?.doctor_id || ''
    });
    setModalOpen(true);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await appointmentApi.create(form);
      showToast(res.message);
      setModalOpen(false);
      fetchAppointments();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      const res = await appointmentApi.updateStatus(id, status);
      showToast(res.message);
      fetchAppointments();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    try {
      setProcessing(true);
      if (confirmAction.type === 'delete') {
        const res = await appointmentApi.remove(confirmAction.appt.appointment_id);
        showToast(res.message);
      } else if (confirmAction.type === 'cancel') {
        const res = await appointmentApi.updateStatus(
          confirmAction.appt.appointment_id,
          'Cancelled'
        );
        showToast(res.message);
      }
      setConfirmAction(null);
      fetchAppointments();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient, doctor, reason..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <input
            type="date"
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          />
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          {(dateFilter || statusFilter || search) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDateFilter('');
                setStatusFilter('');
              }}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={openBookModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Book Appointment
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchAppointments} />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No appointments found"
          description="Book a new appointment or clear your filters."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3.5">ID</th>
                  <th scope="col" className="px-5 py-3.5">Patient</th>
                  <th scope="col" className="px-5 py-3.5">Doctor & Dept</th>
                  <th scope="col" className="px-5 py-3.5">Schedule</th>
                  <th scope="col" className="px-5 py-3.5">Reason</th>
                  <th scope="col" className="px-5 py-3.5">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <tr key={a.appointment_id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">
                      #{a.appointment_id}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">{a.patient_name}</div>
                      <div className="text-xs text-slate-500">{a.patient_phone}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-slate-800">{a.doctor_name}</div>
                      <div className="text-xs text-teal-700">{a.dept_name}</div>
                    </td>
                    <td className="px-5 py-4 text-slate-700 tabular-nums">
                      <div>{a.appointment_date}</div>
                      <div className="text-xs text-slate-500">
                        {String(a.appointment_time).slice(0, 5)}
                      </div>
                    </td>
                    <td className="max-w-xs px-5 py-4 text-slate-600">{a.reason}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        {a.status === 'Scheduled' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(a.appointment_id, 'Completed')}
                              title="Mark Completed"
                              className="rounded-lg p-2 text-teal-600 hover:bg-teal-50"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: 'cancel', appt: a })}
                              title="Cancel Appointment"
                              className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmAction({ type: 'delete', appt: a })}
                          title="Delete Appointment"
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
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
        title="Book New Appointment"
        subtitle="Connects Patient (1:N) and Doctor (1:N) in the Appointment table."
      >
        <form onSubmit={handleBook} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="appt_patient" className="block text-sm font-medium text-slate-700">
              Patient <span className="text-rose-500">*</span>
            </label>
            <select
              id="appt_patient"
              required
              value={form.patient_id}
              onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Select patient</option>
              {patients.map((p) => (
                <option key={p.patient_id} value={p.patient_id}>
                  #{p.patient_id} — {p.patient_name} ({p.phone})
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="appt_doctor" className="block text-sm font-medium text-slate-700">
              Doctor <span className="text-rose-500">*</span>
            </label>
            <select
              id="appt_doctor"
              required
              value={form.doctor_id}
              onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Select doctor</option>
              {doctors.map((d) => (
                <option key={d.doctor_id} value={d.doctor_id}>
                  {d.doctor_name} — {d.dept_name} (₹{d.consultation_fee})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="appt_date" className="block text-sm font-medium text-slate-700">
              Date <span className="text-rose-500">*</span>
            </label>
            <input
              id="appt_date"
              type="date"
              required
              value={form.appointment_date}
              onChange={(e) => setForm({ ...form, appointment_date: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="appt_time" className="block text-sm font-medium text-slate-700">
              Time <span className="text-rose-500">*</span>
            </label>
            <input
              id="appt_time"
              type="time"
              required
              value={form.appointment_time}
              onChange={(e) => setForm({ ...form, appointment_time: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="appt_reason" className="block text-sm font-medium text-slate-700">
              Reason for Visit <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="appt_reason"
              rows={2}
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Describe symptoms or consultation purpose..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2 sm:col-span-2">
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
              {saving ? 'Booking...' : 'Book Appointment'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.type === 'cancel' ? 'Cancel Appointment' : 'Delete Appointment'}
        message={
          confirmAction?.type === 'cancel'
            ? `Cancel appointment #${confirmAction?.appt?.appointment_id} for ${confirmAction?.appt?.patient_name}?`
            : `Delete appointment #${confirmAction?.appt?.appointment_id}? Linked medical records, prescriptions, and payments will also be deleted.`
        }
        confirmLabel={confirmAction?.type === 'cancel' ? 'Cancel Appointment' : 'Delete'}
        loading={processing}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}

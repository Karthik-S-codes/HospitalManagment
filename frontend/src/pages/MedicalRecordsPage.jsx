import { useCallback, useEffect, useState } from 'react';
import { FileHeart, Plus, Search, Trash2 } from 'lucide-react';
import { appointmentApi, medicalRecordApi, patientApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import ModalDialog from '../components/ModalDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/PageState';

const INITIAL_FORM = {
  appointment_id: '',
  diagnosis: '',
  symptoms: '',
  treatment: '',
  notes: ''
};

export default function MedicalRecordsPage() {
  const { showToast } = useToast();
  const [records, setRecords] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);

  const [patientFilter, setPatientFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadReferenceData = useCallback(async () => {
    try {
      const [appts, pats] = await Promise.all([appointmentApi.getAll(), patientApi.getAll()]);
      setAppointments(appts);
      setPatients(pats);
    } catch {
      // handled in main loader if needed
    }
  }, []);

  useEffect(() => {
    loadReferenceData();
  }, [loadReferenceData]);

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (patientFilter) params.patient_id = patientFilter;
      if (search.trim()) params.search = search.trim();
      const data = await medicalRecordApi.getAll(params);
      setRecords(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [patientFilter, search]);

  useEffect(() => {
    const t = setTimeout(fetchRecords, 200);
    return () => clearTimeout(t);
  }, [fetchRecords]);

  // Filter out appointments that already have a 1:1 medical record
  const recordedApptIds = new Set(records.map((r) => r.appointment_id));
  const availableAppointments = appointments.filter(
    (a) => a.status !== 'Cancelled' && !recordedApptIds.has(a.appointment_id)
  );

  const openCreate = () => {
    setForm({
      ...INITIAL_FORM,
      appointment_id: availableAppointments[0]?.appointment_id || ''
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await medicalRecordApi.create(form);
      showToast(res.message);
      setModalOpen(false);
      await Promise.all([fetchRecords(), loadReferenceData()]);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const res = await medicalRecordApi.remove(deleteTarget.record_id);
      showToast(res.message);
      setDeleteTarget(null);
      fetchRecords();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search diagnosis, patient, doctor..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by patient"
            value={patientFilter}
            onChange={(e) => setPatientFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Patients</option>
            {patients.map((p) => (
              <option key={p.patient_id} value={p.patient_id}>
                {p.patient_name}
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
          Add Medical Record
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRecords} />
      ) : records.length === 0 ? (
        <EmptyState
          icon={FileHeart}
          title="No medical records found"
          description="Create a medical record for an appointment to track diagnosis and treatment."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {records.map((rec) => (
            <div
              key={rec.record_id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-slate-300"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">
                    Record #{rec.record_id} • Appt #{rec.appointment_id} (1:1)
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-slate-900">{rec.diagnosis}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Patient: <strong className="text-slate-700">{rec.patient_name}</strong> •{' '}
                    {rec.doctor_name} ({rec.dept_name})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(rec)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Delete record #${rec.record_id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3.5 text-sm">
                <div>
                  <span className="font-medium text-slate-700">Symptoms: </span>
                  <span className="text-slate-600">{rec.symptoms}</span>
                </div>
                <div>
                  <span className="font-medium text-slate-700">Treatment: </span>
                  <span className="text-slate-600">{rec.treatment}</span>
                </div>
                {rec.notes && (
                  <div>
                    <span className="font-medium text-slate-700">Notes: </span>
                    <span className="text-slate-600">{rec.notes}</span>
                  </div>
                )}
              </div>

              <div className="mt-3 text-right text-xs text-slate-400 tabular-nums">
                Recorded on {rec.record_date}
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Medical Record"
        subtitle="Enforces 1:1 relationship with Appointment (UNIQUE appointment_id) inside a transaction."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="mr_appt" className="block text-sm font-medium text-slate-700">
              Appointment <span className="text-rose-500">*</span>
            </label>
            <select
              id="mr_appt"
              required
              value={form.appointment_id}
              onChange={(e) => setForm({ ...form, appointment_id: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Select appointment without record</option>
              {availableAppointments.map((a) => (
                <option key={a.appointment_id} value={a.appointment_id}>
                  Appt #{a.appointment_id} — {a.patient_name} with {a.doctor_name} ({a.appointment_date})
                </option>
              ))}
            </select>
            {availableAppointments.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                All non-cancelled appointments already have a 1:1 medical record. Book a new appointment first.
              </p>
            )}
          </div>
          <div>
            <label htmlFor="mr_diagnosis" className="block text-sm font-medium text-slate-700">
              Diagnosis <span className="text-rose-500">*</span>
            </label>
            <input
              id="mr_diagnosis"
              required
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              placeholder="e.g. Acute Bronchitis"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="mr_symptoms" className="block text-sm font-medium text-slate-700">
              Symptoms <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="mr_symptoms"
              rows={2}
              required
              value={form.symptoms}
              onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="mr_treatment" className="block text-sm font-medium text-slate-700">
              Treatment Plan <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="mr_treatment"
              rows={2}
              required
              value={form.treatment}
              onChange={(e) => setForm({ ...form, treatment: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="mr_notes" className="block text-sm font-medium text-slate-700">
              Clinical Notes
            </label>
            <textarea
              id="mr_notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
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
              disabled={saving || availableAppointments.length === 0}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Medical Record'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Medical Record"
        message={`Delete medical record #${deleteTarget?.record_id} (${deleteTarget?.diagnosis})?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

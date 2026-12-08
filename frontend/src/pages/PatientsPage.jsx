import { useCallback, useEffect, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { patientApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import ModalDialog from '../components/ModalDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/PageState';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];

const INITIAL_FORM = {
  patient_name: '',
  age: '',
  gender: 'Male',
  phone: '',
  email: '',
  address: '',
  blood_group: 'O+'
};

export default function PatientsPage() {
  const { showToast } = useToast();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [patientDetails, setPatientDetails] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await patientApi.getAll(search);
      setPatients(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchPatients, 200);
    return () => clearTimeout(t);
  }, [fetchPatients]);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      patient_name: p.patient_name,
      age: String(p.age),
      gender: p.gender,
      phone: p.phone,
      email: p.email || '',
      address: p.address,
      blood_group: p.blood_group
    });
    setModalOpen(true);
  };

  const openDetails = async (patientId) => {
    try {
      setDetailModalOpen(true);
      setLoadingDetail(true);
      const data = await patientApi.getById(patientId);
      setPatientDetails(data);
    } catch (err) {
      showToast(err.message, 'error');
      setDetailModalOpen(false);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editing) {
        const res = await patientApi.update(editing.patient_id, form);
        showToast(res.message);
      } else {
        const res = await patientApi.create(form);
        showToast(res.message);
      }
      setModalOpen(false);
      fetchPatients();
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
      const res = await patientApi.remove(deleteTarget.patient_id);
      showToast(res.message);
      setDeleteTarget(null);
      fetchPatients();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, patient ID, or phone..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Register Patient
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchPatients} />
      ) : patients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No patients found"
          description="Register a new patient or adjust your search query."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3.5">ID</th>
                  <th scope="col" className="px-5 py-3.5">Patient Name</th>
                  <th scope="col" className="px-5 py-3.5">Age / Gender</th>
                  <th scope="col" className="px-5 py-3.5">Blood Group</th>
                  <th scope="col" className="px-5 py-3.5">Phone</th>
                  <th scope="col" className="px-5 py-3.5">Registered</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((p) => (
                  <tr key={p.patient_id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      #{p.patient_id}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{p.patient_name}</div>
                      <div className="text-xs text-slate-500">{p.email || 'No email'}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 tabular-nums">
                      {p.age} yrs • {p.gender}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                        {p.blood_group}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{p.phone}</td>
                    <td className="px-5 py-3.5 text-slate-600 tabular-nums">{p.registration_date}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openDetails(p.patient_id)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-teal-50 hover:text-teal-600"
                          aria-label={`View details for ${p.patient_name}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                          aria-label={`Edit ${p.patient_name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${p.patient_name}`}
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
        title={editing ? 'Edit Patient Information' : 'Register New Patient'}
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="patient_name" className="block text-sm font-medium text-slate-700">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="patient_name"
              required
              value={form.patient_name}
              onChange={(e) => setForm({ ...form, patient_name: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="age" className="block text-sm font-medium text-slate-700">
              Age <span className="text-rose-500">*</span>
            </label>
            <input
              id="age"
              type="number"
              min="0"
              max="150"
              required
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="gender" className="block text-sm font-medium text-slate-700">
              Gender <span className="text-rose-500">*</span>
            </label>
            <select
              id="gender"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="patient_phone" className="block text-sm font-medium text-slate-700">
              Phone <span className="text-rose-500">*</span>
            </label>
            <input
              id="patient_phone"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91-9XXXXXXXXX"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="blood_group" className="block text-sm font-medium text-slate-700">
              Blood Group <span className="text-rose-500">*</span>
            </label>
            <select
              id="blood_group"
              value={form.blood_group}
              onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="patient_email" className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="patient_email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="address" className="block text-sm font-medium text-slate-700">
              Address <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="address"
              rows={2}
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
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
              {saving ? 'Saving...' : editing ? 'Update Patient' : 'Register Patient'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={patientDetails ? `${patientDetails.patient_name} (ID #${patientDetails.patient_id})` : 'Patient Profile'}
        maxWidth="max-w-2xl"
      >
        {loadingDetail || !patientDetails ? (
          <LoadingState label="Loading patient history..." />
        ) : (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-slate-500">Age / Gender</p>
                <p className="font-semibold text-slate-900">
                  {patientDetails.age} yrs / {patientDetails.gender}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Blood Group</p>
                <p className="font-semibold text-rose-700">{patientDetails.blood_group}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="font-semibold text-slate-900">{patientDetails.phone}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Registered</p>
                <p className="font-semibold text-slate-900">{patientDetails.registration_date}</p>
              </div>
              <div className="col-span-2 sm:col-span-4">
                <p className="text-xs text-slate-500">Address</p>
                <p className="text-slate-800">{patientDetails.address}</p>
              </div>
            </div>

            <div>
              <h4 className="mb-2 font-semibold text-slate-900">
                Appointments ({patientDetails.appointments?.length || 0})
              </h4>
              {patientDetails.appointments?.length ? (
                <div className="space-y-2">
                  {patientDetails.appointments.map((a) => (
                    <div
                      key={a.appointment_id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {a.doctor_name} ({a.dept_name})
                        </p>
                        <p className="text-xs text-slate-500">
                          {a.appointment_date} • {a.reason}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No appointments booked yet.</p>
              )}
            </div>

            <div>
              <h4 className="mb-2 font-semibold text-slate-900">
                Medical Records ({patientDetails.medical_records?.length || 0})
              </h4>
              {patientDetails.medical_records?.length ? (
                <div className="space-y-2">
                  {patientDetails.medical_records.map((mr) => (
                    <div
                      key={mr.record_id}
                      className="rounded-xl border border-slate-200 bg-teal-50/40 p-3"
                    >
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-900">{mr.diagnosis}</span>
                        <span className="text-xs text-slate-500">{mr.record_date}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">Treatment: {mr.treatment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No medical records recorded.</p>
              )}
            </div>
          </div>
        )}
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Patient"
        message={`Deleting "${deleteTarget?.patient_name}" will cascade and remove their appointments, medical records, prescriptions, and payments. Continue?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

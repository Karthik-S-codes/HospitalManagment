import { useCallback, useEffect, useState } from 'react';
import { Mail, Pencil, Phone, Plus, Search, Stethoscope, Trash2 } from 'lucide-react';
import { departmentApi, doctorApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import ModalDialog from '../components/ModalDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/PageState';

const INITIAL_FORM = {
  doctor_name: '',
  specialization: '',
  phone: '',
  email: '',
  experience: '',
  consultation_fee: '',
  dept_id: ''
};

export default function DoctorsPage() {
  const { showToast } = useToast();
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    departmentApi.getAll().then(setDepartments).catch(() => {});
  }, []);

  const fetchDoctors = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (deptFilter) params.dept_id = deptFilter;
      const data = await doctorApi.getAll(params);
      setDoctors(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, deptFilter]);

  useEffect(() => {
    const t = setTimeout(fetchDoctors, 200);
    return () => clearTimeout(t);
  }, [fetchDoctors]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...INITIAL_FORM, dept_id: departments[0]?.dept_id || '' });
    setModalOpen(true);
  };

  const openEdit = (doc) => {
    setEditing(doc);
    setForm({
      doctor_name: doc.doctor_name,
      specialization: doc.specialization,
      phone: doc.phone,
      email: doc.email,
      experience: String(doc.experience),
      consultation_fee: String(doc.consultation_fee),
      dept_id: String(doc.dept_id)
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editing) {
        const res = await doctorApi.update(editing.doctor_id, form);
        showToast(res.message);
      } else {
        const res = await doctorApi.create(form);
        showToast(res.message);
      }
      setModalOpen(false);
      fetchDoctors();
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
      const res = await doctorApi.remove(deleteTarget.doctor_id);
      showToast(res.message);
      setDeleteTarget(null);
      fetchDoctors();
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
              placeholder="Search name or specialization..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <select
            aria-label="Filter by department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.dept_id} value={d.dept_id}>
                {d.dept_name}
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
          Add Doctor
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchDoctors} />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No doctors match your filters"
          description="Try clearing the department filter or add a new doctor."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Doctor</th>
                  <th scope="col" className="px-5 py-3.5">Department</th>
                  <th scope="col" className="px-5 py-3.5">Contact</th>
                  <th scope="col" className="px-5 py-3.5">Experience</th>
                  <th scope="col" className="px-5 py-3.5">Consultation Fee</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.map((doc) => (
                  <tr key={doc.doctor_id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">{doc.doctor_name}</div>
                      <div className="text-xs text-teal-700">{doc.specialization}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                        {doc.dept_name}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {doc.phone}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        {doc.email}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-700 tabular-nums">{doc.experience} yrs</td>
                    <td className="px-5 py-4 font-semibold text-slate-900 tabular-nums">
                      ₹{Number(doc.consultation_fee).toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(doc)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                          aria-label={`Edit ${doc.doctor_name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(doc)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${doc.doctor_name}`}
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
        title={editing ? 'Edit Doctor Details' : 'Add New Doctor'}
        subtitle="Assign doctor to an existing hospital department (1:N relationship)."
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="doctor_name" className="block text-sm font-medium text-slate-700">
              Doctor Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="doctor_name"
              required
              value={form.doctor_name}
              onChange={(e) => setForm({ ...form, doctor_name: e.target.value })}
              placeholder="e.g. Dr. Aditi Kulkarni"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="specialization" className="block text-sm font-medium text-slate-700">
              Specialization <span className="text-rose-500">*</span>
            </label>
            <input
              id="specialization"
              required
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              placeholder="e.g. Neurosurgeon"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="dept_id" className="block text-sm font-medium text-slate-700">
              Department <span className="text-rose-500">*</span>
            </label>
            <select
              id="dept_id"
              required
              value={form.dept_id}
              onChange={(e) => setForm({ ...form, dept_id: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.dept_id} value={d.dept_id}>
                  {d.dept_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="doc_phone" className="block text-sm font-medium text-slate-700">
              Phone <span className="text-rose-500">*</span>
            </label>
            <input
              id="doc_phone"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91-98XXXXXXXX"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="doc_email" className="block text-sm font-medium text-slate-700">
              Email <span className="text-rose-500">*</span>
            </label>
            <input
              id="doc_email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="doctor@medicarehospital.in"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="experience" className="block text-sm font-medium text-slate-700">
              Experience (Years) <span className="text-rose-500">*</span>
            </label>
            <input
              id="experience"
              type="number"
              min="0"
              required
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="consultation_fee" className="block text-sm font-medium text-slate-700">
              Consultation Fee (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              id="consultation_fee"
              type="number"
              min="0"
              step="0.01"
              required
              value={form.consultation_fee}
              onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })}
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
              {saving ? 'Saving...' : editing ? 'Update Doctor' : 'Add Doctor'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Doctor"
        message={`Are you sure you want to delete ${deleteTarget?.doctor_name}? Doctors with existing appointments cannot be removed.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Pill, Plus, Trash2, Zap } from 'lucide-react';
import { appointmentApi, medicineApi, prescriptionApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import ModalDialog from '../components/ModalDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/PageState';

const FREQUENCY_MULTIPLIER = {
  'Once daily': 1,
  'Twice daily': 2,
  'Three times daily': 3,
  'Once at night': 1,
  'Before breakfast': 1,
  'As needed': 1
};

const NEW_ITEM = () => ({
  medicine_id: '',
  dosage: '500 mg',
  frequency: 'Twice daily',
  duration_days: 5,
  quantity: 10
});

export default function PrescriptionsPage() {
  const { showToast } = useToast();
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [appointmentId, setAppointmentId] = useState('');
  const [instructions, setInstructions] = useState('');
  const [items, setItems] = useState([NEW_ITEM()]);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [pres, appts, meds] = await Promise.all([
        prescriptionApi.getAll(),
        appointmentApi.getAll(),
        medicineApi.getAll()
      ]);
      setPrescriptions(pres);
      setAppointments(appts);
      setMedicines(meds);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openCreate = () => {
    setAppointmentId(appointments[0]?.appointment_id || '');
    setInstructions('');
    const firstMed = medicines[0]?.medicine_id || '';
    setItems([{ ...NEW_ITEM(), medicine_id: firstMed }]);
    setModalOpen(true);
  };

  const updateItem = (idx, patch) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item, ...patch };
        if ('frequency' in patch || 'duration_days' in patch) {
          const perDay = FREQUENCY_MULTIPLIER[next.frequency] || 1;
          const days = Math.max(1, Number(next.duration_days) || 1);
          next.quantity = perDay * days;
        }
        return next;
      })
    );
  };

  const addItemRow = () => {
    const usedIds = new Set(items.map((it) => Number(it.medicine_id)));
    const nextMed = medicines.find((m) => !usedIds.has(m.medicine_id)) || medicines[0];
    setItems((prev) => [...prev, { ...NEW_ITEM(), medicine_id: nextMed?.medicine_id || '' }]);
  };

  const removeItemRow = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await prescriptionApi.create({
        appointment_id: appointmentId,
        instructions,
        items
      });
      showToast(res.message);
      setModalOpen(false);
      fetchAll();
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
      const res = await prescriptionApi.remove(deleteTarget.prescription_id);
      showToast(res.message);
      setDeleteTarget(null);
      fetchAll();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-teal-950">
              Automatic MySQL Stock Validation & Deduction Active
            </p>
            <p className="text-xs text-teal-800">
              Creating a prescription executes a transaction across Prescription & Prescription_Item.
              MySQL triggers block insufficient stock (SQLSTATE 45000) and automatically deduct Medicine.stock_quantity.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          New Prescription
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchAll} />
      ) : prescriptions.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No prescriptions issued yet"
          description="Create a prescription for an appointment and add medicines."
        />
      ) : (
        <div className="space-y-4">
          {prescriptions.map((pr) => (
            <div
              key={pr.prescription_id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-blue-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-blue-700">
                      RX #{pr.prescription_id}
                    </span>
                    <span className="text-xs text-slate-500">
                      Appointment #{pr.appointment_id} • {pr.prescription_date}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                    {pr.patient_name}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Prescribed by {pr.doctor_name} ({pr.dept_name})
                  </p>
                  {pr.instructions && (
                    <p className="mt-2 text-sm text-slate-700">
                      <span className="font-medium">Instructions:</span> {pr.instructions}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(pr)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Delete prescription #${pr.prescription_id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th scope="col" className="px-4 py-2.5">Medicine</th>
                      <th scope="col" className="px-4 py-2.5">Dosage</th>
                      <th scope="col" className="px-4 py-2.5">Frequency</th>
                      <th scope="col" className="px-4 py-2.5">Duration</th>
                      <th scope="col" className="px-4 py-2.5">Qty</th>
                      <th scope="col" className="px-4 py-2.5 text-right">Est. Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pr.items.map((item) => (
                      <tr key={`${pr.prescription_id}-${item.medicine_id}`}>
                        <td className="px-4 py-2.5 font-medium text-slate-900">
                          <span className="inline-flex items-center gap-1.5">
                            <Pill className="h-3.5 w-3.5 text-teal-600" />
                            {item.medicine_name}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">{item.dosage}</td>
                        <td className="px-4 py-2.5 text-slate-600">{item.frequency}</td>
                        <td className="px-4 py-2.5 text-slate-600 tabular-nums">
                          {item.duration_days} days
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-slate-900 tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-2.5 text-right font-medium text-slate-700 tabular-nums">
                          ₹{Number(item.subtotal).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Prescription"
        subtitle="Add one or more medicines. Stock is checked & deducted automatically by MySQL triggers."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="rx_appt" className="block text-sm font-medium text-slate-700">
                Appointment <span className="text-rose-500">*</span>
              </label>
              <select
                id="rx_appt"
                required
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">Select appointment</option>
                {appointments.map((a) => (
                  <option key={a.appointment_id} value={a.appointment_id}>
                    Appt #{a.appointment_id} — {a.patient_name} with {a.doctor_name} ({a.appointment_date})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="rx_instr" className="block text-sm font-medium text-slate-700">
                General Instructions
              </label>
              <input
                id="rx_instr"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Take medications after meals with water."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900">
                Prescribed Medicines ({items.length})
              </h4>
              <button
                type="button"
                onClick={addItemRow}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Medicine Row
              </button>
            </div>

            {items.map((item, idx) => {
              const selectedMed = medicines.find(
                (m) => Number(m.medicine_id) === Number(item.medicine_id)
              );
              const overStock =
                selectedMed && Number(item.quantity) > Number(selectedMed.stock_quantity);

              return (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-medium text-slate-600">Medicine</label>
                    <select
                      required
                      value={item.medicine_id}
                      onChange={(e) => updateItem(idx, { medicine_id: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm"
                    >
                      <option value="">Select medicine</option>
                      {medicines.map((m) => (
                        <option key={m.medicine_id} value={m.medicine_id}>
                          {m.medicine_name} (Stock: {m.stock_quantity})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600">Dosage</label>
                    <input
                      required
                      value={item.dosage}
                      onChange={(e) => updateItem(idx, { dosage: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600">Frequency</label>
                    <select
                      value={item.frequency}
                      onChange={(e) => updateItem(idx, { frequency: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm"
                    >
                      {Object.keys(FREQUENCY_MULTIPLIER).map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600">Days</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={item.duration_days}
                      onChange={(e) => updateItem(idx, { duration_days: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-end gap-1.5">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-600">Qty</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={item.quantity}
                        onChange={(e) => updateItem(idx, { quantity: e.target.value })}
                        className={`mt-1 w-full rounded-lg border bg-white px-2.5 py-1.5 text-sm ${
                          overStock ? 'border-rose-400 text-rose-700' : 'border-slate-200'
                        }`}
                      />
                    </div>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                        aria-label="Remove medicine row"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {overStock && (
                    <p className="text-xs font-medium text-rose-600 sm:col-span-12">
                      Note: Quantity ({item.quantity}) exceeds available stock ({selectedMed.stock_quantity}). Submitting will demonstrate Trigger 1 blocking this insert!
                    </p>
                  )}
                </div>
              );
            })}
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
              {saving ? 'Issuing Prescription...' : 'Issue Prescription'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Prescription"
        message={`Delete Prescription #${deleteTarget?.prescription_id} for ${deleteTarget?.patient_name}?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

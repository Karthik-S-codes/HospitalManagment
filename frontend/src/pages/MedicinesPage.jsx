import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Pencil, Pill, Plus, Search, Trash2 } from 'lucide-react';
import { medicineApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import ModalDialog from '../components/ModalDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/PageState';

const INITIAL_FORM = {
  medicine_name: '',
  manufacturer: '',
  price: '',
  stock_quantity: '',
  expiry_date: ''
};

export default function MedicinesPage() {
  const { showToast } = useToast();
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMedicines = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (lowStockOnly) params.low_stock = 'true';
      const data = await medicineApi.getAll(params);
      setMedicines(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, lowStockOnly]);

  useEffect(() => {
    const t = setTimeout(fetchMedicines, 200);
    return () => clearTimeout(t);
  }, [fetchMedicines]);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (m) => {
    setEditing(m);
    setForm({
      medicine_name: m.medicine_name,
      manufacturer: m.manufacturer,
      price: String(m.price),
      stock_quantity: String(m.stock_quantity),
      expiry_date: m.expiry_date
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editing) {
        const res = await medicineApi.update(editing.medicine_id, form);
        showToast(res.message);
      } else {
        const res = await medicineApi.create(form);
        showToast(res.message);
      }
      setModalOpen(false);
      fetchMedicines();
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
      const res = await medicineApi.remove(deleteTarget.medicine_id);
      showToast(res.message);
      setDeleteTarget(null);
      fetchMedicines();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search medicine or manufacturer..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setLowStockOnly((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
              lowStockOnly
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            {lowStockOnly ? 'Showing Low Stock (≤ 20)' : 'Show Low-Stock Only'}
          </button>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Medicine
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMedicines} />
      ) : medicines.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No medicines found"
          description="Adjust your search or low-stock filter, or add a new medicine."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Medicine</th>
                  <th scope="col" className="px-5 py-3.5">Manufacturer</th>
                  <th scope="col" className="px-5 py-3.5">Unit Price</th>
                  <th scope="col" className="px-5 py-3.5">Stock Qty</th>
                  <th scope="col" className="px-5 py-3.5">Expiry Date</th>
                  <th scope="col" className="px-5 py-3.5">Stock Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {medicines.map((m) => {
                  const isLow = Number(m.stock_quantity) <= 20;
                  return (
                    <tr key={m.medicine_id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-semibold text-slate-900">{m.medicine_name}</td>
                      <td className="px-5 py-4 text-slate-600">{m.manufacturer}</td>
                      <td className="px-5 py-4 font-medium text-slate-900 tabular-nums">
                        ₹{Number(m.price).toFixed(2)}
                      </td>
                      <td className="px-5 py-4 font-semibold tabular-nums text-slate-900">
                        {m.stock_quantity}
                      </td>
                      <td className="px-5 py-4 text-slate-600 tabular-nums">{m.expiry_date}</td>
                      <td className="px-5 py-4">
                        <StatusBadge
                          status={isLow ? 'LowStock' : 'InStock'}
                          label={isLow ? 'Low Stock' : 'In Stock'}
                        />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(m)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                            aria-label={`Edit ${m.medicine_name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(m)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ${m.medicine_name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Medicine' : 'Add Medicine to Inventory'}
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="med_name" className="block text-sm font-medium text-slate-700">
              Medicine Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="med_name"
              required
              value={form.medicine_name}
              onChange={(e) => setForm({ ...form, medicine_name: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="med_mfg" className="block text-sm font-medium text-slate-700">
              Manufacturer <span className="text-rose-500">*</span>
            </label>
            <input
              id="med_mfg"
              required
              value={form.manufacturer}
              onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="med_price" className="block text-sm font-medium text-slate-700">
              Price (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              id="med_price"
              type="number"
              min="0"
              step="0.01"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="med_stock" className="block text-sm font-medium text-slate-700">
              Stock Quantity <span className="text-rose-500">*</span>
            </label>
            <input
              id="med_stock"
              type="number"
              min="0"
              required
              value={form.stock_quantity}
              onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="med_expiry" className="block text-sm font-medium text-slate-700">
              Expiry Date <span className="text-rose-500">*</span>
            </label>
            <input
              id="med_expiry"
              type="date"
              required
              value={form.expiry_date}
              onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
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
              {saving ? 'Saving...' : editing ? 'Update Medicine' : 'Add Medicine'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Medicine"
        message={`Delete "${deleteTarget?.medicine_name}" from inventory? Medicines referenced in existing prescriptions cannot be deleted.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

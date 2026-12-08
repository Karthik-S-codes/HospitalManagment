import { useState } from 'react';
import { Download, Maximize2, Minimize2, Network } from 'lucide-react';

const RELATIONSHIPS = [
  {
    pair: 'Patient → Patient_Account',
    cardinality: '1 : 1',
    fk: 'Patient_Account.patient_id (UNIQUE FK)',
    note: 'Optional 1:1 portal account; each patient can have at most one account.'
  },
  {
    pair: 'Appointment → Medical_Record',
    cardinality: '1 : 1',
    fk: 'Medical_Record.appointment_id (UNIQUE FK)',
    note: 'Optional 1:1 clinical record created upon examination.'
  },
  {
    pair: 'Department → Doctor',
    cardinality: '1 : N',
    fk: 'Doctor.dept_id → Department.dept_id',
    note: 'Each department employs multiple doctors.'
  },
  {
    pair: 'Patient → Appointment',
    cardinality: '1 : N',
    fk: 'Appointment.patient_id → Patient.patient_id',
    note: 'A patient can book multiple appointments.'
  },
  {
    pair: 'Doctor → Appointment',
    cardinality: '1 : N',
    fk: 'Appointment.doctor_id → Doctor.doctor_id',
    note: 'A doctor handles multiple appointments.'
  },
  {
    pair: 'Appointment → Prescription',
    cardinality: '1 : N',
    fk: 'Prescription.appointment_id → Appointment.appointment_id',
    note: 'An appointment may generate prescriptions.'
  },
  {
    pair: 'Appointment → Payment',
    cardinality: '1 : N',
    fk: 'Payment.appointment_id → Appointment.appointment_id',
    note: 'Tracks consultation and medicine billing.'
  },
  {
    pair: 'Prescription ↔ Medicine',
    cardinality: 'M : N',
    fk: 'Prescription_Item (Composite PK: prescription_id, medicine_id)',
    note: 'Junction table linking prescriptions and medicines.'
  }
];

export default function ErDiagramSection() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-700">
                <Network className="h-3.5 w-3.5" />
                10-Table Schema • Two 1:1 • 2NF Normalized
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-slate-900">
              Entity-Relationship (ER) Diagram
            </h2>
            <p className="text-sm text-slate-600">
              Visual schema showing all 10 MySQL tables, Primary Keys (PK), Foreign Keys (FK), Unique
              constraints (UQ), and both 1:1, five 1:N, and one M:N relationships.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              {expanded ? 'Fit Width' : 'Zoom 100%'}
            </button>
            <a
              href="/er-diagram.png"
              download="hospital_management_er_diagram.png"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </a>
          </div>
        </div>

        <div className="overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
          <img
            src="/er-diagram.png"
            alt="Hospital Management System Entity-Relationship Diagram showing 9 tables and 1:1, 1:N, M:N relationships"
            className={
              expanded
                ? 'min-w-[1300px] rounded-lg bg-white shadow-sm'
                : 'mx-auto h-auto w-full rounded-lg bg-white shadow-sm'
            }
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-semibold text-slate-900">
            Relationship Cardinality Summary (10 Tables)
          </h3>
          <p className="text-xs text-slate-500">
            Quick viva reference for primary keys, foreign keys, and relationship mappings
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">Relationship</th>
                <th scope="col" className="px-5 py-3">Cardinality</th>
                <th scope="col" className="px-5 py-3">Key / Constraint Mapping</th>
                <th scope="col" className="px-5 py-3">Explanation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {RELATIONSHIPS.map((rel) => (
                <tr key={rel.pair} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{rel.pair}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-teal-700">
                      {rel.cardinality}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-blue-700">{rel.fk}</td>
                  <td className="px-5 py-3.5 text-slate-600">{rel.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

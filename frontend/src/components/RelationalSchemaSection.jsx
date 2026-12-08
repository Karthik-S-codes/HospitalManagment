import { useState } from 'react';
import { Download, Maximize2, Minimize2, Network } from 'lucide-react';

export default function RelationalSchemaSection() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-0.5 text-xs font-semibold text-teal-700">
            <Network className="h-3.5 w-3.5" />
            10 Tables • Foreign-Key Mapping
          </span>
          <h2 className="mt-1.5 text-lg font-bold text-slate-900">
            Relational Schema Diagram
          </h2>
          <p className="text-sm text-slate-600">
            Table columns, primary and foreign keys, unique constraints, and referential mappings.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-pressed={expanded}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            {expanded ? 'Fit Width' : 'Zoom 100%'}
          </button>
          <a
            href="/relational-schema.png"
            download="hospital_management_relational_schema.png"
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-teal-700"
          >
            <Download className="h-4 w-4" />
            Download PNG
          </a>
        </div>
      </div>

      <div className="overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
        <img
          src="/relational-schema.png"
          alt="Hospital management relational schema diagram showing all 10 tables and their primary key, foreign key, unique constraint, and relationship mappings"
          className={
            expanded
              ? 'min-w-[1300px] rounded-lg bg-white shadow-sm'
              : 'mx-auto h-auto w-full rounded-lg bg-white shadow-sm'
          }
        />
      </div>
    </div>
  );
}

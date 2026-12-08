import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Database,
  Play,
  ShieldAlert,
  Terminal,
  Zap
} from 'lucide-react';
import {
  departmentApi,
  doctorApi,
  medicineApi,
  patientApi,
  sqlLabApi
} from '../services/api';
import { useToast } from '../hooks/useToast';
import { ErrorState, LoadingState } from '../components/PageState';
import ErDiagramSection from '../components/ErDiagramSection';

export default function SqlLabPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('queries');

  const [queries, setQueries] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [triggersInfo, setTriggersInfo] = useState(null);
  const [proceduresInfo, setProceduresInfo] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Query execution state
  const [selectedDept, setSelectedDept] = useState('Cardiology');
  const [runningQueryId, setRunningQueryId] = useState(null);
  const [queryResults, setQueryResults] = useState({});

  // Trigger test state
  const [selectedMedicineId, setSelectedMedicineId] = useState('');
  const [testingTriggers, setTestingTriggers] = useState(false);
  const [triggerTestOutput, setTriggerTestOutput] = useState(null);

  // Stored procedure execution state
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [patientProcResult, setPatientProcResult] = useState(null);
  const [runningPatientProc, setRunningPatientProc] = useState(false);

  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [doctorProcResult, setDoctorProcResult] = useState(null);
  const [runningDoctorProc, setRunningDoctorProc] = useState(false);

  const loadLab = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [q, trig, proc, depts, pats, docs, meds] = await Promise.all([
        sqlLabApi.getQueries(),
        sqlLabApi.getTriggers(),
        sqlLabApi.getProcedures(),
        departmentApi.getAll(),
        patientApi.getAll(),
        doctorApi.getAll(),
        medicineApi.getAll()
      ]);
      setQueries(q);
      setTriggersInfo(trig);
      setProceduresInfo(proc);
      setDepartments(depts);
      setPatients(pats);
      setDoctors(docs);
      setMedicines(meds);
      if (depts[0]) setSelectedDept(depts[0].dept_name);
      if (pats[0]) setSelectedPatientId(String(pats[0].patient_id));
      if (docs[0]) setSelectedDoctorId(String(docs[0].doctor_id));
      if (meds[0]) setSelectedMedicineId(String(meds[0].medicine_id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLab();
  }, [loadLab]);

  const handleRunQuery = async (queryId) => {
    try {
      setRunningQueryId(queryId);
      const result = await sqlLabApi.executeQuery(queryId, selectedDept);
      setQueryResults((prev) => ({ ...prev, [queryId]: result }));
      showToast(`Query #${queryId} returned ${result.rowCount} row(s) in ${result.executionTimeMs} ms`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRunningQueryId(null);
    }
  };

  const handleRunTriggerTest = async () => {
    try {
      setTestingTriggers(true);
      const res = await sqlLabApi.testTriggers(selectedMedicineId);
      setTriggerTestOutput(res);
      showToast('Live MySQL trigger verification completed.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setTestingTriggers(false);
    }
  };

  const handleRunPatientProc = async () => {
    try {
      setRunningPatientProc(true);
      const res = await sqlLabApi.callPatientDetails(selectedPatientId);
      setPatientProcResult(res);
      showToast('Executed CALL GetPatientDetails(?)');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRunningPatientProc(false);
    }
  };

  const handleRunDoctorProc = async () => {
    try {
      setRunningDoctorProc(true);
      const res = await sqlLabApi.callDoctorAppointments(selectedDoctorId);
      setDoctorProcResult(res);
      showToast('Executed CALL GetDoctorAppointments(?)');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRunningDoctorProc(false);
    }
  };

  if (loading) return <LoadingState label="Initializing SQL Lab & DBMS Demonstration..." />;
  if (error) return <ErrorState message={error} onRetry={loadLab} />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-teal-50 p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-0.5 text-xs font-semibold text-blue-800">
              <Database className="h-3.5 w-3.5" />
              DBMS Evaluation Console
            </span>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              Live MySQL 8.0 Query, Trigger & Stored Procedure Lab
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Executes predefined, parameterized queries directly against the{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                hospital_management
              </code>{' '}
              database.
            </p>
          </div>
          <div className="flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
            {[
              { id: 'queries', label: '8 Complex Queries' },
              { id: 'triggers', label: 'MySQL Triggers' },
              { id: 'procedures', label: 'Stored Procedures' },
              { id: 'er-diagram', label: 'ER Diagram' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeTab === 'queries' && (
        <div className="space-y-5">
          {queries.map((q) => {
            const result = queryResults[q.id];
            const isRunning = runningQueryId === q.id;

            return (
              <div
                key={q.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-blue-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-blue-700">
                        Query #{q.id}
                      </span>
                      <span className="rounded-lg bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">
                        {q.category}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-slate-900">{q.title}</h3>
                    <p className="mt-0.5 text-sm text-slate-600">{q.description}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    {q.supportsDeptFilter && (
                      <select
                        aria-label="Select department for query 8"
                        value={selectedDept}
                        onChange={(e) => setSelectedDept(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                      >
                        {departments.map((d) => (
                          <option key={d.dept_id} value={d.dept_name}>
                            {d.dept_name}
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={() => handleRunQuery(q.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
                    >
                      <Play className="h-4 w-4" />
                      {isRunning ? 'Running...' : 'Execute Query'}
                    </button>
                  </div>
                </div>

                <div className="bg-slate-900 px-6 py-4 text-xs text-slate-100">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-400">
                    <Code2 className="h-3.5 w-3.5" />
                    SQL Statement
                  </div>
                  <pre className="overflow-x-auto font-mono leading-relaxed">{q.sql}</pre>
                </div>

                {result && (
                  <div className="border-t border-slate-200 bg-slate-50/50 p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span className="font-semibold text-teal-700">
                        Returned {result.rowCount} row(s) from MySQL
                      </span>
                      <span className="font-mono">Execution time: {result.executionTimeMs} ms</span>
                    </div>

                    {result.rows.length === 0 ? (
                      <p className="rounded-xl border border-slate-200 bg-white p-4 text-center text-sm text-slate-500">
                        Query executed successfully and returned 0 rows.
                      </p>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                            <tr>
                              {result.columns.map((col) => (
                                <th key={col} scope="col" className="whitespace-nowrap px-4 py-2.5">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {result.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-slate-50">
                                {result.columns.map((col) => (
                                  <td
                                    key={col}
                                    className="whitespace-nowrap px-4 py-2.5 text-slate-700"
                                  >
                                    {row[col] === null || row[col] === undefined
                                      ? 'NULL'
                                      : String(row[col])}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'triggers' && triggersInfo && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {triggersInfo.definitions.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-teal-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-teal-700">
                    {t.timing}
                  </span>
                  <span className="text-xs font-medium text-slate-500">ON {t.table}</span>
                </div>
                <h3 className="mt-2 font-mono text-sm font-bold text-slate-900">{t.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t.purpose}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-semibold text-slate-900">
              Live Trigger Verification Runner
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Select a medicine to test both triggers directly against MySQL: Trigger 1 rejects an
              over-stock insert (<code className="font-mono text-xs">SQLSTATE 45000</code>), and
              Trigger 2 automatically deducts <code className="font-mono text-xs">stock_quantity</code> on a valid insert.
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                aria-label="Select medicine for trigger test"
                value={selectedMedicineId}
                onChange={(e) => setSelectedMedicineId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm sm:w-80"
              >
                {medicines.map((m) => (
                  <option key={m.medicine_id} value={m.medicine_id}>
                    {m.medicine_name} (Current Stock: {m.stock_quantity})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={testingTriggers}
                onClick={handleRunTriggerTest}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-teal-700 disabled:opacity-50"
              >
                <Zap className="h-4 w-4" />
                {testingTriggers ? 'Testing Triggers...' : 'Run Trigger Test'}
              </button>
            </div>

            {triggerTestOutput && (
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                  <div className="flex items-center gap-2 font-semibold text-amber-900">
                    <ShieldAlert className="h-5 w-5 text-amber-600" />
                    Trigger 1: BEFORE INSERT Stock Guard
                  </div>
                  <p className="mt-2 text-xs text-slate-700">
                    Attempted inserting quantity{' '}
                    <strong>{triggerTestOutput.excessiveTestQuantity}</strong> when stock was{' '}
                    <strong>{triggerTestOutput.medicine.stock_quantity}</strong>.
                  </p>
                  <div className="mt-2 rounded-lg bg-white p-3 font-mono text-xs text-rose-700">
                    Blocked: {String(triggerTestOutput.trigger1Result.blocked)} | SQLSTATE:{' '}
                    {triggerTestOutput.trigger1Result.sqlState}
                    <br />
                    Message: {triggerTestOutput.trigger1Result.message}
                  </div>
                </div>

                <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4">
                  <div className="flex items-center gap-2 font-semibold text-teal-900">
                    <CheckCircle2 className="h-5 w-5 text-teal-600" />
                    Trigger 2: AFTER INSERT Stock Deduction
                  </div>
                  <p className="mt-2 text-xs text-slate-700">
                    Inserted valid prescription item quantity{' '}
                    <strong>{triggerTestOutput.trigger2Result.deducted}</strong> for{' '}
                    <strong>{triggerTestOutput.medicine.medicine_name}</strong>.
                  </p>
                  <div className="mt-2 rounded-lg bg-white p-3 font-mono text-xs text-teal-800">
                    Stock Before: {triggerTestOutput.trigger2Result.stockBefore} → Deducted:{' '}
                    {triggerTestOutput.trigger2Result.deducted} → Stock After:{' '}
                    {triggerTestOutput.trigger2Result.stockAfter}
                  </div>
                </div>

                <p className="text-xs text-slate-500 md:col-span-2">{triggerTestOutput.note}</p>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Registered Triggers in MySQL (`SHOW TRIGGERS`)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th scope="col" className="px-5 py-3">Trigger Name</th>
                    <th scope="col" className="px-5 py-3">Event</th>
                    <th scope="col" className="px-5 py-3">Table</th>
                    <th scope="col" className="px-5 py-3">Timing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {triggersInfo.liveTriggers.map((lt) => (
                    <tr key={lt.Trigger}>
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-900">
                        {lt.Trigger}
                      </td>
                      <td className="px-5 py-3 text-slate-700">{lt.Event}</td>
                      <td className="px-5 py-3 font-mono text-xs text-blue-700">{lt.Table}</td>
                      <td className="px-5 py-3 text-slate-700">{lt.Timing}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'procedures' && proceduresInfo && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
              <Terminal className="h-4 w-4" />
              Procedure 1
            </div>
            <h3 className="mt-1 font-mono text-base font-bold text-slate-900">
              GetPatientDetails(patient_id)
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {proceduresInfo.definitions[0]?.purpose}
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <select
                aria-label="Select patient for GetPatientDetails"
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
              >
                {patients.map((p) => (
                  <option key={p.patient_id} value={p.patient_id}>
                    #{p.patient_id} — {p.patient_name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={runningPatientProc}
                onClick={handleRunPatientProc}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                {runningPatientProc ? 'Calling...' : 'CALL Procedure'}
              </button>
            </div>

            {patientProcResult && (
              <div className="mt-5 space-y-3">
                <div className="rounded-lg bg-slate-900 px-3.5 py-2 font-mono text-xs text-teal-300">
                  {patientProcResult.sql}
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <tbody className="divide-y divide-slate-100">
                      {Object.entries(patientProcResult.data[0] || {}).map(([k, v]) => (
                        <tr key={k}>
                          <th className="bg-slate-50 px-3.5 py-2 font-semibold text-slate-600">
                            {k}
                          </th>
                          <td className="px-3.5 py-2 text-slate-900">{String(v ?? 'NULL')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-600">
              <Terminal className="h-4 w-4" />
              Procedure 2
            </div>
            <h3 className="mt-1 font-mono text-base font-bold text-slate-900">
              GetDoctorAppointments(doctor_id)
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {proceduresInfo.definitions[1]?.purpose}
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <select
                aria-label="Select doctor for GetDoctorAppointments"
                value={selectedDoctorId}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
              >
                {doctors.map((d) => (
                  <option key={d.doctor_id} value={d.doctor_id}>
                    #{d.doctor_id} — {d.doctor_name} ({d.dept_name})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={runningDoctorProc}
                onClick={handleRunDoctorProc}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                {runningDoctorProc ? 'Calling...' : 'CALL Procedure'}
              </button>
            </div>

            {doctorProcResult && (
              <div className="mt-5 space-y-3">
                <div className="rounded-lg bg-slate-900 px-3.5 py-2 font-mono text-xs text-teal-300">
                  {doctorProcResult.sql}
                </div>
                {doctorProcResult.data.length === 0 ? (
                  <p className="rounded-xl border border-slate-200 p-4 text-center text-xs text-slate-500">
                    No appointments found for this doctor.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
                        <tr>
                          <th className="px-3 py-2">Appt #</th>
                          <th className="px-3 py-2">Patient</th>
                          <th className="px-3 py-2">Date</th>
                          <th className="px-3 py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {doctorProcResult.data.map((row) => (
                          <tr key={row.appointment_id}>
                            <td className="px-3 py-2 font-mono">#{row.appointment_id}</td>
                            <td className="px-3 py-2 font-medium text-slate-900">
                              {row.patient_name}
                            </td>
                            <td className="px-3 py-2 text-slate-600">{row.appointment_date}</td>
                            <td className="px-3 py-2">{row.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'er-diagram' && <ErDiagramSection />}
    </div>
  );
}

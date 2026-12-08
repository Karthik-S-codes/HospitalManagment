import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { patientAccountApi, patientApi } from '../services/api';
import { useToast } from '../hooks/useToast';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];

export default function PatientRegisterPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [mode, setMode] = useState('existing');
  const [patients, setPatients] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const [patientId, setPatientId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [newPatient, setNewPatient] = useState({
    patient_name: '',
    age: '',
    gender: 'Male',
    phone: '',
    email: '',
    address: '',
    blood_group: 'O+'
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    Promise.all([patientApi.getAll(), patientAccountApi.list()])
      .then(([pats, accs]) => {
        setPatients(pats);
        setAccounts(accs);
        const takenIds = new Set(accs.map((a) => a.patient_id));
        const firstAvailable = pats.find((p) => !takenIds.has(p.patient_id)) || pats[0];
        if (firstAvailable) setPatientId(String(firstAvailable.patient_id));
      })
      .catch(() => {});
  }, []);

  const takenPatientIds = new Set(accounts.map((a) => a.patient_id));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setSubmitting(true);
      const payload =
        mode === 'existing'
          ? { mode: 'existing', patient_id: patientId, username, password }
          : { mode: 'new', ...newPatient, username, password };

      const res = await patientAccountApi.register(payload);
      localStorage.setItem('hms_patient_token', res.token);
      showToast(res.message);
      navigate('/patient-profile');
    } catch (err) {
      setErrorMsg(err.message);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-indigo-950">
              1:1 Optional Relationship: Patient ↔ Patient_Account
            </h2>
            <p className="mt-0.5 text-xs text-indigo-800">
              <code>Patient_Account.patient_id</code> has a <strong>UNIQUE</strong> foreign key constraint.
              A patient may exist without an account, and each patient can register at most one portal account. Passwords are hashed with <code>bcryptjs</code>.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Create Patient Portal Account</h3>
            <p className="text-sm text-slate-500">
              Already registered?{' '}
              <Link to="/patient-login" className="font-medium text-blue-600 hover:underline">
                Sign in here
              </Link>
            </p>
          </div>
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('existing');
                setErrorMsg('');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'existing' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Existing Patient
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('new');
                setErrorMsg('');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'new' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              New Patient + Account
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'existing' ? (
            <div>
              <label htmlFor="reg_patient" className="block text-sm font-medium text-slate-700">
                Select Patient <span className="text-rose-500">*</span>
              </label>
              <select
                id="reg_patient"
                required
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">Choose patient</option>
                {patients.map((p) => {
                  const hasAcc = takenPatientIds.has(p.patient_id);
                  return (
                    <option key={p.patient_id} value={p.patient_id}>
                      #{p.patient_id} — {p.patient_name} ({p.phone}) {hasAcc ? '[Already Has Account]' : '[Available]'}
                    </option>
                  );
                })}
              </select>
              <p className="mt-1 text-xs text-slate-500">
                Tip: Selecting a patient marked <code>[Already Has Account]</code> demonstrates the database 1:1 UNIQUE constraint rejecting duplicate accounts.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="new_p_name" className="block text-xs font-medium text-slate-700">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="new_p_name"
                  required
                  value={newPatient.patient_name}
                  onChange={(e) => setNewPatient({ ...newPatient, patient_name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="new_p_age" className="block text-xs font-medium text-slate-700">
                  Age <span className="text-rose-500">*</span>
                </label>
                <input
                  id="new_p_age"
                  type="number"
                  min="0"
                  max="150"
                  required
                  value={newPatient.age}
                  onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="new_p_gender" className="block text-xs font-medium text-slate-700">
                  Gender <span className="text-rose-500">*</span>
                </label>
                <select
                  id="new_p_gender"
                  value={newPatient.gender}
                  onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="new_p_phone" className="block text-xs font-medium text-slate-700">
                  Phone <span className="text-rose-500">*</span>
                </label>
                <input
                  id="new_p_phone"
                  required
                  placeholder="+91-9XXXXXXXXX"
                  value={newPatient.phone}
                  onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="new_p_bg" className="block text-xs font-medium text-slate-700">
                  Blood Group <span className="text-rose-500">*</span>
                </label>
                <select
                  id="new_p_bg"
                  value={newPatient.blood_group}
                  onChange={(e) => setNewPatient({ ...newPatient, blood_group: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="new_p_email" className="block text-xs font-medium text-slate-700">
                  Email
                </label>
                <input
                  id="new_p_email"
                  type="email"
                  value={newPatient.email}
                  onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="new_p_addr" className="block text-xs font-medium text-slate-700">
                  Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="new_p_addr"
                  required
                  value={newPatient.address}
                  onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg_username" className="block text-sm font-medium text-slate-700">
                Portal Username <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg_username"
                required
                minLength={3}
                maxLength={50}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. neha.kapoor"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="reg_password" className="block text-sm font-medium text-slate-700">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="reg_password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Registering...' : 'Register Patient Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

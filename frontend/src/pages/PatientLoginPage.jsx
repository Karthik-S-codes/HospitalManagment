import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, LogIn, User } from 'lucide-react';
import { patientAccountApi } from '../services/api';
import { useToast } from '../hooks/useToast';

export default function PatientLoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setSubmitting(true);
      const res = await patientAccountApi.login({ username, password });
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
    <div className="mx-auto max-w-md space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <LogIn className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-xl font-bold text-slate-900">Patient Portal Login</h2>
          <p className="mt-1 text-sm text-slate-500">
            Sign in with your <code>Patient_Account</code> credentials to view your records.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login_user" className="block text-sm font-medium text-slate-700">
              Username
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login_user"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. aarav.mehta"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login_pass" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login_pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs text-teal-900">
          <p className="font-semibold">Seeded Demo Account (from sample_data.sql):</p>
          <p className="mt-1 font-mono">
            Username: <strong>aarav.mehta</strong> | Password: <strong>Patient@123</strong>
          </p>
        </div>

        <p className="mt-4 text-center text-sm text-slate-500">
          Need a portal account?{' '}
          <Link to="/patient-register" className="font-medium text-blue-600 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}

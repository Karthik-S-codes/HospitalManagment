import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, CreditCard, FileHeart, KeyRound, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { patientAccountApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import StatusBadge from '../components/StatusBadge';
import { LoadingState } from '../components/PageState';

export default function PatientProfilePage() {
  const { showToast } = useToast();
  const [token, setToken] = useState(() => localStorage.getItem('hms_patient_token') || '');
  const [profile, setProfile] = useState(null);
  const [accountsList, setAccountsList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingPw, setUpdatingPw] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const list = await patientAccountApi.list();
      setAccountsList(list);
      if (token) {
        const data = await patientAccountApi.getProfile(token);
        setProfile(data);
      } else {
        setProfile(null);
      }
    } catch {
      localStorage.removeItem('hms_patient_token');
      setToken('');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogout = () => {
    localStorage.removeItem('hms_patient_token');
    setToken('');
    setProfile(null);
    showToast('Signed out of Patient Portal.');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      setUpdatingPw(true);
      const res = await patientAccountApi.updatePassword(token, {
        current_password: currentPassword,
        new_password: newPassword
      });
      showToast(res.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUpdatingPw(false);
    }
  };

  if (loading) return <LoadingState label="Loading patient portal profile..." />;

  return (
    <div className="space-y-6">
      {!profile ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <UserCheck className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-lg font-bold text-slate-900">Not Signed In</h2>
          <p className="mt-1 text-sm text-slate-600">
            Sign in with a patient portal account or register a new 1:1 account for a patient.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/patient-login"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Patient Login
            </Link>
            <Link
              to="/patient-register"
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Register Account
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    1:1 Account #{profile.account_id} ↔ Patient #{profile.patient_id}
                  </span>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-teal-700">
                    @{profile.username}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-bold text-slate-900">{profile.patient_name}</h2>
                <p className="text-sm text-slate-500">
                  {profile.age} yrs • {profile.gender} • Blood Group{' '}
                  <strong className="text-rose-700">{profile.blood_group}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="font-medium text-slate-900">{profile.phone}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="font-medium text-slate-900">{profile.email || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Address</p>
                <p className="font-medium text-slate-900">{profile.address}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
              <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <CalendarClock className="h-4 w-4 text-blue-600" />
                My Appointments ({profile.appointments.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {profile.appointments.map((a) => (
                  <div
                    key={a.appointment_id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {a.doctor_name} ({a.dept_name})
                      </p>
                      <p className="text-xs text-slate-500">
                        {a.appointment_date} • {String(a.appointment_time).slice(0, 5)} — {a.reason}
                      </p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
                {profile.appointments.length === 0 && (
                  <p className="text-sm text-slate-500">No appointments booked yet.</p>
                )}
              </div>

              <h3 className="mt-6 flex items-center gap-2 text-base font-semibold text-slate-900">
                <FileHeart className="h-4 w-4 text-teal-600" />
                My Medical Records ({profile.medical_records.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {profile.medical_records.map((mr) => (
                  <div
                    key={mr.record_id}
                    className="rounded-xl border border-slate-200 bg-teal-50/40 p-3.5 text-sm"
                  >
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-900">{mr.diagnosis}</span>
                      <span className="text-xs text-slate-500">{mr.record_date}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">Treatment: {mr.treatment}</p>
                  </div>
                ))}
                {profile.medical_records.length === 0 && (
                  <p className="text-sm text-slate-500">No medical records recorded yet.</p>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                  <KeyRound className="h-4 w-4 text-indigo-600" />
                  Update Password
                </h3>
                <form onSubmit={handlePasswordChange} className="mt-3 space-y-3">
                  <div>
                    <label htmlFor="curr_pw" className="block text-xs font-medium text-slate-600">
                      Current Password
                    </label>
                    <input
                      id="curr_pw"
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="new_pw" className="block text-xs font-medium text-slate-600">
                      New Password
                    </label>
                    <input
                      id="new_pw"
                      type="password"
                      minLength={6}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={updatingPw}
                    className="w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {updatingPw ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                  <CreditCard className="h-4 w-4 text-emerald-600" />
                  My Payments ({profile.payments.length})
                </h3>
                <div className="mt-3 space-y-2 text-sm">
                  {profile.payments.map((pay) => (
                    <div
                      key={pay.payment_id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          ₹{Number(pay.amount).toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-slate-500">
                          {pay.payment_method} • {pay.payment_date}
                        </p>
                      </div>
                      <StatusBadge status={pay.payment_status} />
                    </div>
                  ))}
                  {profile.payments.length === 0 && (
                    <p className="text-xs text-slate-500">No payments recorded.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-semibold text-slate-900">
            Registered Patient_Account Records ({accountsList.length})
          </h3>
          <p className="text-xs text-slate-500">
            Live rows from MySQL Patient_Account joined 1:1 with Patient (password hashes hidden)
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">Account ID</th>
                <th scope="col" className="px-5 py-3">Patient ID (UNIQUE FK)</th>
                <th scope="col" className="px-5 py-3">Username</th>
                <th scope="col" className="px-5 py-3">Patient Name</th>
                <th scope="col" className="px-5 py-3">Phone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accountsList.map((acc) => (
                <tr key={acc.account_id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">#{acc.account_id}</td>
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-indigo-700">
                    Patient #{acc.patient_id}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-900">{acc.username}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">{acc.patient_name}</td>
                  <td className="px-5 py-3 text-slate-600">{acc.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

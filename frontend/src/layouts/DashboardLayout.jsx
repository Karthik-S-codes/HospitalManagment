import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Stethoscope,
  Users,
  CalendarClock,
  FileHeart,
  ClipboardList,
  Pill,
  CreditCard,
  Database,
  Network,
  UserPlus,
  LogIn,
  UserCheck,
  Menu,
  X,
  Activity
} from 'lucide-react';
import { dashboardApi } from '../services/api';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard }]
  },
  {
    label: 'Hospital Directory',
    items: [
      { to: '/departments', label: 'Departments', icon: Building2 },
      { to: '/doctors', label: 'Doctors', icon: Stethoscope },
      { to: '/patients', label: 'Patients', icon: Users }
    ]
  },
  {
    label: 'Clinical Operations',
    items: [
      { to: '/appointments', label: 'Appointments', icon: CalendarClock },
      { to: '/medical-records', label: 'Medical Records', icon: FileHeart },
      { to: '/prescriptions', label: 'Prescriptions', icon: ClipboardList },
      { to: '/medicines', label: 'Medicine Inventory', icon: Pill }
    ]
  },
  {
    label: 'Patient Portal (1:1)',
    items: [
      { to: '/patient-register', label: 'Patient Register', icon: UserPlus },
      { to: '/patient-login', label: 'Patient Login', icon: LogIn },
      { to: '/patient-profile', label: 'Patient Profile', icon: UserCheck }
    ]
  },
  {
    label: 'Finance & DBMS Lab',
    items: [
      { to: '/payments', label: 'Billing & Payments', icon: CreditCard },
      { to: '/sql-lab', label: 'SQL Lab & DBMS Demo', icon: Database },
      { to: '/er-diagram', label: 'ER Diagram', icon: Network },
      { to: '/relational-schema', label: 'Relational Schema', icon: Database }
    ]
  }
];

const ROUTE_TITLES = {
  '/': 'Hospital Overview Dashboard',
  '/departments': 'Department Management',
  '/doctors': 'Doctor Management',
  '/patients': 'Patient Management',
  '/patient-register': 'Patient Portal Registration',
  '/patient-login': 'Patient Portal Login',
  '/patient-profile': 'Patient Account & Profile',
  '/appointments': 'Appointment Management',
  '/medical-records': 'Medical Records',
  '/prescriptions': 'Prescription Management',
  '/medicines': 'Medicine Inventory',
  '/payments': 'Billing & Payments',
  '/sql-lab': 'SQL Lab & DBMS Evaluation',
  '/er-diagram': 'Entity-Relationship (ER) Diagram',
  '/relational-schema': 'Relational Schema Diagram'
};

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dbStatus, setDbStatus] = useState({ status: 'checking', dbName: 'hospital_management' });
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    dashboardApi
      .getHealth()
      .then((res) => {
        if (active) setDbStatus({ status: res.database === 'connected' ? 'connected' : 'error', dbName: res.dbName });
      })
      .catch(() => {
        if (active) setDbStatus({ status: 'error', dbName: 'hospital_management' });
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const pageTitle = ROUTE_TITLES[location.pathname] || 'Hospital Management System';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                MediCare HMS
              </span>
              <span className="block text-[11px] font-medium text-teal-600">
                DBMS ABL-2 • MySQL 8.0
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3.5 py-5" aria-label="Main navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              <ul className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${isActive
                            ? 'bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100'
                            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                          }`
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">MySQL Status</span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${dbStatus.status === 'connected'
                  ? 'text-teal-700'
                  : dbStatus.status === 'error'
                    ? 'text-rose-600'
                    : 'text-slate-500'
                  }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${dbStatus.status === 'connected'
                    ? 'bg-teal-500'
                    : dbStatus.status === 'error'
                      ? 'bg-rose-500'
                      : 'bg-slate-400'
                    }`}
                />
                {dbStatus.status === 'connected'
                  ? 'Connected'
                  : dbStatus.status === 'error'
                    ? 'Disconnected'
                    : 'Checking'}
              </span>
            </div>
            <p className="mt-1 truncate text-[11px] text-slate-500">
              Schema: <code className="font-mono text-slate-700">{dbStatus.dbName}</code>
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
              10-Table Normalized MySQL Schema
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

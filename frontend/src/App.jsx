import { Route, Routes } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import DepartmentsPage from './pages/DepartmentsPage';
import DoctorsPage from './pages/DoctorsPage';
import PatientsPage from './pages/PatientsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import MedicalRecordsPage from './pages/MedicalRecordsPage';
import PrescriptionsPage from './pages/PrescriptionsPage';
import MedicinesPage from './pages/MedicinesPage';
import PaymentsPage from './pages/PaymentsPage';
import SqlLabPage from './pages/SqlLabPage';
import ErDiagramPage from './pages/ErDiagramPage';
import RelationalSchemaPage from './pages/RelationalSchemaPage';
import PatientRegisterPage from './pages/PatientRegisterPage';
import PatientLoginPage from './pages/PatientLoginPage';
import PatientProfilePage from './pages/PatientProfilePage';

export default function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/doctors" element={<DoctorsPage />} />
        <Route path="/patients" element={<PatientsPage />} />
        <Route path="/patient-register" element={<PatientRegisterPage />} />
        <Route path="/patient-login" element={<PatientLoginPage />} />
        <Route path="/patient-profile" element={<PatientProfilePage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/medical-records" element={<MedicalRecordsPage />} />
        <Route path="/prescriptions" element={<PrescriptionsPage />} />
        <Route path="/medicines" element={<MedicinesPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/sql-lab" element={<SqlLabPage />} />
        <Route path="/er-diagram" element={<ErDiagramPage />} />
        <Route path="/relational-schema" element={<RelationalSchemaPage />} />
      </Route>
    </Routes>
  );
}

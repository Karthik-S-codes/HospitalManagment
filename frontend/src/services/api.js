import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  }
);

export const dashboardApi = {
  getStats: () => api.get('/dashboard').then((r) => r.data.data),
  getHealth: () => api.get('/health').then((r) => r.data)
};

export const departmentApi = {
  getAll: (search = '') => api.get('/departments', { params: { search } }).then((r) => r.data.data),
  create: (payload) => api.post('/departments', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/departments/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/departments/${id}`).then((r) => r.data)
};

export const doctorApi = {
  getAll: (params = {}) => api.get('/doctors', { params }).then((r) => r.data.data),
  create: (payload) => api.post('/doctors', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/doctors/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/doctors/${id}`).then((r) => r.data),
  getAppointments: (id) => api.get(`/doctors/${id}/appointments`).then((r) => r.data.data)
};

export const patientApi = {
  getAll: (search = '') => api.get('/patients', { params: { search } }).then((r) => r.data.data),
  getById: (id) => api.get(`/patients/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/patients', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/patients/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/patients/${id}`).then((r) => r.data)
};

export const patientAccountApi = {
  list: () => api.get('/patient-accounts').then((r) => r.data.data),
  register: (payload) => api.post('/patient-accounts/register', payload).then((r) => r.data),
  login: (payload) => api.post('/patient-accounts/login', payload).then((r) => r.data),
  getProfile: (token) =>
    api
      .get('/patient-accounts/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((r) => r.data.data),
  updatePassword: (token, payload) =>
    api
      .patch('/patient-accounts/me/password', payload, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((r) => r.data),
  remove: (id) => api.delete(`/patient-accounts/${id}`).then((r) => r.data)
};

export const appointmentApi = {
  getAll: (params = {}) => api.get('/appointments', { params }).then((r) => r.data.data),
  create: (payload) => api.post('/appointments', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/appointments/${id}`, payload).then((r) => r.data),
  updateStatus: (id, status) => api.patch(`/appointments/${id}/status`, { status }).then((r) => r.data),
  remove: (id) => api.delete(`/appointments/${id}`).then((r) => r.data)
};

export const medicalRecordApi = {
  getAll: (params = {}) => api.get('/medical-records', { params }).then((r) => r.data.data),
  create: (payload) => api.post('/medical-records', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/medical-records/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/medical-records/${id}`).then((r) => r.data)
};

export const prescriptionApi = {
  getAll: () => api.get('/prescriptions').then((r) => r.data.data),
  create: (payload) => api.post('/prescriptions', payload).then((r) => r.data),
  addItem: (id, payload) => api.post(`/prescriptions/${id}/items`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/prescriptions/${id}`).then((r) => r.data)
};

export const medicineApi = {
  getAll: (params = {}) => api.get('/medicines', { params }).then((r) => r.data.data),
  create: (payload) => api.post('/medicines', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/medicines/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/medicines/${id}`).then((r) => r.data)
};

export const paymentApi = {
  getAll: (params = {}) => api.get('/payments', { params }).then((r) => r.data),
  create: (payload) => api.post('/payments', payload).then((r) => r.data),
  updateStatus: (id, payload) => api.patch(`/payments/${id}/status`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/payments/${id}`).then((r) => r.data)
};

export const sqlLabApi = {
  getQueries: () => api.get('/sql-lab/queries').then((r) => r.data.data),
  executeQuery: (queryId, deptName) =>
    api.post(`/sql-lab/queries/${queryId}/execute`, { deptName }).then((r) => r.data.data),
  getTriggers: () => api.get('/sql-lab/triggers').then((r) => r.data.data),
  testTriggers: (medicineId) =>
    api.post('/sql-lab/triggers/test', { medicine_id: medicineId }).then((r) => r.data.data),
  getProcedures: () => api.get('/sql-lab/procedures').then((r) => r.data.data),
  callPatientDetails: (patientId) =>
    api.post('/sql-lab/procedures/patient-details', { patient_id: patientId }).then((r) => r.data),
  callDoctorAppointments: (doctorId) =>
    api.post('/sql-lab/procedures/doctor-appointments', { doctor_id: doctorId }).then((r) => r.data)
};

export default api;

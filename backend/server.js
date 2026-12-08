const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./config/db');
const { errorHandler } = require('./middleware/errorHandler');

const departmentRoutes = require('./routes/departmentRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const patientRoutes = require('./routes/patientRoutes');
const patientAccountRoutes = require('./routes/patientAccountRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const medicalRecordRoutes = require('./routes/medicalRecordRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const sqlLabRoutes = require('./routes/sqlLabRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true
  })
);
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await testConnection();
    res.json({
      success: true,
      status: 'ok',
      database: 'connected',
      dbName: process.env.DB_NAME || 'hospital_management'
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      status: 'degraded',
      database: 'disconnected',
      message: 'MySQL connection failed. Check backend/.env credentials and ensure hospital_management schema is imported.'
    });
  }
});

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/patient-accounts', patientAccountRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/medical-records', medicalRecordRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/sql-lab', sqlLabRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use(errorHandler);

app.listen(PORT, async () => {
  console.log(`Hospital Management API running on http://localhost:${PORT}`);
  try {
    await testConnection();
    console.log(`Connected to MySQL database: ${process.env.DB_NAME || 'hospital_management'}`);
  } catch (err) {
    console.warn('Warning: Could not connect to MySQL at startup:', err.message);
  }
});

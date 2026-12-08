const { pool } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const {
  requireFields,
  parsePositiveInt,
  parseNonNegativeNumber,
  validateEnum
} = require('../middleware/validate');

const GENDERS = ['Male', 'Female', 'Other'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

exports.getAllPatients = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const like = `%${search}%`;
  const numericId = /^\d+$/.test(search) ? Number(search) : -1;

  const [rows] = await pool.query(
    `SELECT *
     FROM Patient
     WHERE (? = '' OR patient_name LIKE ? OR phone LIKE ? OR patient_id = ?)
     ORDER BY patient_id DESC`,
    [search, like, like, numericId]
  );

  res.json({ success: true, data: rows });
});

exports.getPatientById = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'patient_id');

  const [patientRows] = await pool.query('SELECT * FROM Patient WHERE patient_id = ?', [id]);
  if (patientRows.length === 0) {
    throw new AppError('Patient not found.', 404);
  }

  const [appointments] = await pool.query(
    `SELECT a.*, d.doctor_name, d.specialization, dept.dept_name
     FROM Appointment a
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     WHERE a.patient_id = ?
     ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
    [id]
  );

  const [records] = await pool.query(
    `SELECT mr.*, a.appointment_date, d.doctor_name
     FROM Medical_Record mr
     INNER JOIN Appointment a ON mr.appointment_id = a.appointment_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     WHERE a.patient_id = ?
     ORDER BY mr.record_date DESC`,
    [id]
  );

  const [payments] = await pool.query(
    `SELECT pay.*, a.appointment_date
     FROM Payment pay
     INNER JOIN Appointment a ON pay.appointment_id = a.appointment_id
     WHERE a.patient_id = ?
     ORDER BY pay.payment_date DESC`,
    [id]
  );

  res.json({
    success: true,
    data: {
      ...patientRows[0],
      appointments,
      medical_records: records,
      payments
    }
  });
});

exports.getPatientDetailsByProcedure = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'patient_id');
  const [resultSets] = await pool.query('CALL GetPatientDetails(?)', [id]);
  const rows = resultSets[0] || [];
  if (rows.length === 0) {
    throw new AppError('Patient not found.', 404);
  }
  res.json({ success: true, data: rows[0] });
});

exports.createPatient = asyncHandler(async (req, res) => {
  requireFields(req.body, ['patient_name', 'age', 'gender', 'phone', 'address', 'blood_group']);

  const age = Math.floor(parseNonNegativeNumber(req.body.age, 'age'));
  if (age > 150) {
    throw new AppError('Age must be between 0 and 150.', 400);
  }
  validateEnum(req.body.gender, GENDERS, 'gender');
  validateEnum(req.body.blood_group, BLOOD_GROUPS, 'blood_group');

  const email = req.body.email && req.body.email.trim() !== '' ? req.body.email.trim() : null;
  const regDate = req.body.registration_date || null;

  const [result] = await pool.query(
    `INSERT INTO Patient (patient_name, age, gender, phone, email, address, blood_group, registration_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, COALESCE(?, CURRENT_DATE))`,
    [
      req.body.patient_name.trim(),
      age,
      req.body.gender,
      req.body.phone.trim(),
      email,
      req.body.address.trim(),
      req.body.blood_group,
      regDate
    ]
  );

  const [created] = await pool.query('SELECT * FROM Patient WHERE patient_id = ?', [result.insertId]);
  res.status(201).json({
    success: true,
    message: 'Patient registered successfully.',
    data: created[0]
  });
});

exports.updatePatient = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'patient_id');
  requireFields(req.body, ['patient_name', 'age', 'gender', 'phone', 'address', 'blood_group']);

  const age = Math.floor(parseNonNegativeNumber(req.body.age, 'age'));
  if (age > 150) {
    throw new AppError('Age must be between 0 and 150.', 400);
  }
  validateEnum(req.body.gender, GENDERS, 'gender');
  validateEnum(req.body.blood_group, BLOOD_GROUPS, 'blood_group');

  const email = req.body.email && req.body.email.trim() !== '' ? req.body.email.trim() : null;

  const [result] = await pool.query(
    `UPDATE Patient
     SET patient_name = ?, age = ?, gender = ?, phone = ?, email = ?, address = ?, blood_group = ?
     WHERE patient_id = ?`,
    [
      req.body.patient_name.trim(),
      age,
      req.body.gender,
      req.body.phone.trim(),
      email,
      req.body.address.trim(),
      req.body.blood_group,
      id
    ]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Patient not found.', 404);
  }

  const [updated] = await pool.query('SELECT * FROM Patient WHERE patient_id = ?', [id]);
  res.json({
    success: true,
    message: 'Patient updated successfully.',
    data: updated[0]
  });
});

exports.deletePatient = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'patient_id');
  const [result] = await pool.query('DELETE FROM Patient WHERE patient_id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new AppError('Patient not found.', 404);
  }
  res.json({ success: true, message: 'Patient deleted successfully.' });
});

const { pool } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { requireFields, parsePositiveInt, validateEnum } = require('../middleware/validate');

const STATUSES = ['Scheduled', 'Completed', 'Cancelled'];

exports.getAllAppointments = asyncHandler(async (req, res) => {
  const date = (req.query.date || '').trim();
  const status = (req.query.status || '').trim();
  const search = (req.query.search || '').trim();

  if (status) {
    validateEnum(status, STATUSES, 'status');
  }

  const conditions = [];
  const params = [];

  if (date) {
    conditions.push('a.appointment_date = ?');
    params.push(date);
  }
  if (status) {
    conditions.push('a.status = ?');
    params.push(status);
  }
  if (search) {
    const like = `%${search}%`;
    conditions.push('(p.patient_name LIKE ? OR d.doctor_name LIKE ? OR a.reason LIKE ?)');
    params.push(like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT
       a.appointment_id,
       a.patient_id,
       a.doctor_id,
       a.appointment_date,
       a.appointment_time,
       a.reason,
       a.status,
       p.patient_name,
       p.phone AS patient_phone,
       d.doctor_name,
       d.specialization,
       d.consultation_fee,
       dept.dept_name
     FROM Appointment a
     INNER JOIN Patient p ON a.patient_id = p.patient_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     ${whereClause}
     ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
    params
  );

  res.json({ success: true, data: rows });
});

exports.getAppointmentById = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'appointment_id');
  const [rows] = await pool.query(
    `SELECT a.*, p.patient_name, d.doctor_name, dept.dept_name
     FROM Appointment a
     INNER JOIN Patient p ON a.patient_id = p.patient_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     WHERE a.appointment_id = ?`,
    [id]
  );
  if (rows.length === 0) {
    throw new AppError('Appointment not found.', 404);
  }
  res.json({ success: true, data: rows[0] });
});

exports.createAppointment = asyncHandler(async (req, res) => {
  requireFields(req.body, ['patient_id', 'doctor_id', 'appointment_date', 'appointment_time', 'reason']);

  const patientId = parsePositiveInt(req.body.patient_id, 'patient_id');
  const doctorId = parsePositiveInt(req.body.doctor_id, 'doctor_id');
  const status = req.body.status || 'Scheduled';
  validateEnum(status, STATUSES, 'status');

  const [result] = await pool.query(
    `INSERT INTO Appointment (patient_id, doctor_id, appointment_date, appointment_time, reason, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      patientId,
      doctorId,
      req.body.appointment_date,
      req.body.appointment_time,
      req.body.reason.trim(),
      status
    ]
  );

  const [created] = await pool.query(
    `SELECT a.*, p.patient_name, d.doctor_name, dept.dept_name
     FROM Appointment a
     INNER JOIN Patient p ON a.patient_id = p.patient_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     WHERE a.appointment_id = ?`,
    [result.insertId]
  );

  res.status(201).json({
    success: true,
    message: 'Appointment booked successfully.',
    data: created[0]
  });
});

exports.updateAppointment = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'appointment_id');
  requireFields(req.body, ['patient_id', 'doctor_id', 'appointment_date', 'appointment_time', 'reason', 'status']);

  const patientId = parsePositiveInt(req.body.patient_id, 'patient_id');
  const doctorId = parsePositiveInt(req.body.doctor_id, 'doctor_id');
  validateEnum(req.body.status, STATUSES, 'status');

  const [result] = await pool.query(
    `UPDATE Appointment
     SET patient_id = ?, doctor_id = ?, appointment_date = ?, appointment_time = ?, reason = ?, status = ?
     WHERE appointment_id = ?`,
    [
      patientId,
      doctorId,
      req.body.appointment_date,
      req.body.appointment_time,
      req.body.reason.trim(),
      req.body.status,
      id
    ]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Appointment not found.', 404);
  }

  const [updated] = await pool.query(
    `SELECT a.*, p.patient_name, d.doctor_name, dept.dept_name
     FROM Appointment a
     INNER JOIN Patient p ON a.patient_id = p.patient_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     WHERE a.appointment_id = ?`,
    [id]
  );

  res.json({
    success: true,
    message: 'Appointment updated successfully.',
    data: updated[0]
  });
});

exports.updateAppointmentStatus = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'appointment_id');
  requireFields(req.body, ['status']);
  validateEnum(req.body.status, STATUSES, 'status');

  const [result] = await pool.query('UPDATE Appointment SET status = ? WHERE appointment_id = ?', [
    req.body.status,
    id
  ]);

  if (result.affectedRows === 0) {
    throw new AppError('Appointment not found.', 404);
  }

  res.json({
    success: true,
    message: `Appointment marked as ${req.body.status}.`
  });
});

exports.deleteAppointment = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'appointment_id');
  const [result] = await pool.query('DELETE FROM Appointment WHERE appointment_id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new AppError('Appointment not found.', 404);
  }
  res.json({ success: true, message: 'Appointment deleted successfully.' });
});

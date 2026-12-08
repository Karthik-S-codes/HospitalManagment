const { pool } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { requireFields, parsePositiveInt } = require('../middleware/validate');

exports.getAllMedicalRecords = asyncHandler(async (req, res) => {
  const patientId = req.query.patient_id ? parsePositiveInt(req.query.patient_id, 'patient_id') : null;
  const search = (req.query.search || '').trim();
  const like = `%${search}%`;

  const [rows] = await pool.query(
    `SELECT
       mr.record_id,
       mr.appointment_id,
       mr.diagnosis,
       mr.symptoms,
       mr.treatment,
       mr.notes,
       mr.record_date,
       a.appointment_date,
       a.status AS appointment_status,
       p.patient_id,
       p.patient_name,
       d.doctor_id,
       d.doctor_name,
       dept.dept_name
     FROM Medical_Record mr
     INNER JOIN Appointment a ON mr.appointment_id = a.appointment_id
     INNER JOIN Patient p ON a.patient_id = p.patient_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     WHERE (? IS NULL OR p.patient_id = ?)
       AND (? = '' OR p.patient_name LIKE ? OR mr.diagnosis LIKE ? OR d.doctor_name LIKE ?)
     ORDER BY mr.record_date DESC, mr.record_id DESC`,
    [patientId, patientId, search, like, like, like]
  );

  res.json({ success: true, data: rows });
});

exports.getMedicalRecordById = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'record_id');
  const [rows] = await pool.query(
    `SELECT mr.*, a.appointment_date, p.patient_id, p.patient_name, d.doctor_name
     FROM Medical_Record mr
     INNER JOIN Appointment a ON mr.appointment_id = a.appointment_id
     INNER JOIN Patient p ON a.patient_id = p.patient_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     WHERE mr.record_id = ?`,
    [id]
  );
  if (rows.length === 0) {
    throw new AppError('Medical record not found.', 404);
  }
  res.json({ success: true, data: rows[0] });
});

/**
 * Creates a medical record (1:1 with Appointment) inside a transaction
 * and marks the corresponding appointment as Completed.
 */
exports.createMedicalRecord = asyncHandler(async (req, res) => {
  requireFields(req.body, ['appointment_id', 'diagnosis', 'symptoms', 'treatment']);
  const appointmentId = parsePositiveInt(req.body.appointment_id, 'appointment_id');

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [apptRows] = await connection.query(
      'SELECT appointment_id, status FROM Appointment WHERE appointment_id = ?',
      [appointmentId]
    );
    if (apptRows.length === 0) {
      throw new AppError('Selected appointment does not exist.', 404);
    }
    if (apptRows[0].status === 'Cancelled') {
      throw new AppError('Cannot create a medical record for a cancelled appointment.', 400);
    }

    const [result] = await connection.query(
      `INSERT INTO Medical_Record (appointment_id, diagnosis, symptoms, treatment, notes, record_date)
       VALUES (?, ?, ?, ?, ?, COALESCE(?, CURRENT_DATE))`,
      [
        appointmentId,
        req.body.diagnosis.trim(),
        req.body.symptoms.trim(),
        req.body.treatment.trim(),
        req.body.notes ? req.body.notes.trim() : null,
        req.body.record_date || null
      ]
    );

    await connection.query(
      `UPDATE Appointment SET status = 'Completed' WHERE appointment_id = ? AND status = 'Scheduled'`,
      [appointmentId]
    );

    await connection.commit();

    const [created] = await pool.query(
      `SELECT mr.*, p.patient_name, d.doctor_name
       FROM Medical_Record mr
       INNER JOIN Appointment a ON mr.appointment_id = a.appointment_id
       INNER JOIN Patient p ON a.patient_id = p.patient_id
       INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
       WHERE mr.record_id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Medical record created and appointment marked Completed.',
      data: created[0]
    });
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
});

exports.updateMedicalRecord = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'record_id');
  requireFields(req.body, ['diagnosis', 'symptoms', 'treatment']);

  const [result] = await pool.query(
    `UPDATE Medical_Record
     SET diagnosis = ?, symptoms = ?, treatment = ?, notes = ?
     WHERE record_id = ?`,
    [
      req.body.diagnosis.trim(),
      req.body.symptoms.trim(),
      req.body.treatment.trim(),
      req.body.notes ? req.body.notes.trim() : null,
      id
    ]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Medical record not found.', 404);
  }

  const [updated] = await pool.query('SELECT * FROM Medical_Record WHERE record_id = ?', [id]);
  res.json({
    success: true,
    message: 'Medical record updated successfully.',
    data: updated[0]
  });
});

exports.deleteMedicalRecord = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'record_id');
  const [result] = await pool.query('DELETE FROM Medical_Record WHERE record_id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new AppError('Medical record not found.', 404);
  }
  res.json({ success: true, message: 'Medical record deleted successfully.' });
});

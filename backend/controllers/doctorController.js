const { pool } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const {
  requireFields,
  parsePositiveInt,
  parseNonNegativeNumber
} = require('../middleware/validate');

exports.getAllDoctors = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const deptId = req.query.dept_id ? parsePositiveInt(req.query.dept_id, 'dept_id') : null;
  const like = `%${search}%`;

  const [rows] = await pool.query(
    `SELECT
       d.doctor_id,
       d.doctor_name,
       d.specialization,
       d.phone,
       d.email,
       d.experience,
       d.consultation_fee,
       d.dept_id,
       dept.dept_name
     FROM Doctor d
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     WHERE (? = '' OR d.doctor_name LIKE ? OR d.specialization LIKE ? OR d.email LIKE ?)
       AND (? IS NULL OR d.dept_id = ?)
     ORDER BY d.doctor_name ASC`,
    [search, like, like, like, deptId, deptId]
  );

  res.json({ success: true, data: rows });
});

exports.getDoctorById = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'doctor_id');
  const [rows] = await pool.query(
    `SELECT d.*, dept.dept_name
     FROM Doctor d
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     WHERE d.doctor_id = ?`,
    [id]
  );
  if (rows.length === 0) {
    throw new AppError('Doctor not found.', 404);
  }
  res.json({ success: true, data: rows[0] });
});

exports.getDoctorAppointmentsByProcedure = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'doctor_id');
  const [resultSets] = await pool.query('CALL GetDoctorAppointments(?)', [id]);
  res.json({ success: true, data: resultSets[0] || [] });
});

exports.createDoctor = asyncHandler(async (req, res) => {
  requireFields(req.body, [
    'doctor_name',
    'specialization',
    'phone',
    'email',
    'experience',
    'consultation_fee',
    'dept_id'
  ]);

  const experience = parseNonNegativeNumber(req.body.experience, 'experience');
  const consultationFee = parseNonNegativeNumber(req.body.consultation_fee, 'consultation_fee');
  const deptId = parsePositiveInt(req.body.dept_id, 'dept_id');

  const [result] = await pool.query(
    `INSERT INTO Doctor (doctor_name, specialization, phone, email, experience, consultation_fee, dept_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      req.body.doctor_name.trim(),
      req.body.specialization.trim(),
      req.body.phone.trim(),
      req.body.email.trim(),
      Math.floor(experience),
      consultationFee,
      deptId
    ]
  );

  const [created] = await pool.query(
    `SELECT d.*, dept.dept_name
     FROM Doctor d
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     WHERE d.doctor_id = ?`,
    [result.insertId]
  );

  res.status(201).json({
    success: true,
    message: 'Doctor added successfully.',
    data: created[0]
  });
});

exports.updateDoctor = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'doctor_id');
  requireFields(req.body, [
    'doctor_name',
    'specialization',
    'phone',
    'email',
    'experience',
    'consultation_fee',
    'dept_id'
  ]);

  const experience = parseNonNegativeNumber(req.body.experience, 'experience');
  const consultationFee = parseNonNegativeNumber(req.body.consultation_fee, 'consultation_fee');
  const deptId = parsePositiveInt(req.body.dept_id, 'dept_id');

  const [result] = await pool.query(
    `UPDATE Doctor
     SET doctor_name = ?, specialization = ?, phone = ?, email = ?, experience = ?, consultation_fee = ?, dept_id = ?
     WHERE doctor_id = ?`,
    [
      req.body.doctor_name.trim(),
      req.body.specialization.trim(),
      req.body.phone.trim(),
      req.body.email.trim(),
      Math.floor(experience),
      consultationFee,
      deptId,
      id
    ]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Doctor not found.', 404);
  }

  const [updated] = await pool.query(
    `SELECT d.*, dept.dept_name
     FROM Doctor d
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     WHERE d.doctor_id = ?`,
    [id]
  );

  res.json({
    success: true,
    message: 'Doctor updated successfully.',
    data: updated[0]
  });
});

exports.deleteDoctor = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'doctor_id');
  const [result] = await pool.query('DELETE FROM Doctor WHERE doctor_id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new AppError('Doctor not found.', 404);
  }
  res.json({ success: true, message: 'Doctor deleted successfully.' });
});

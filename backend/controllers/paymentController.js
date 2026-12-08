const { pool } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const {
  requireFields,
  parsePositiveInt,
  parsePositiveNumber,
  validateEnum
} = require('../middleware/validate');

const METHODS = ['Cash', 'UPI', 'Card'];
const STATUSES = ['Pending', 'Paid', 'Failed'];

exports.getAllPayments = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const status = (req.query.status || '').trim();

  if (status) {
    validateEnum(status, STATUSES, 'payment_status');
  }

  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('pay.payment_status = ?');
    params.push(status);
  }
  if (search) {
    const like = `%${search}%`;
    conditions.push('(p.patient_name LIKE ? OR d.doctor_name LIKE ? OR CAST(pay.appointment_id AS CHAR) LIKE ?)');
    params.push(like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT
       pay.payment_id,
       pay.appointment_id,
       pay.amount,
       pay.payment_method,
       pay.payment_status,
       pay.payment_date,
       a.appointment_date,
       p.patient_id,
       p.patient_name,
       d.doctor_name
     FROM Payment pay
     INNER JOIN Appointment a ON pay.appointment_id = a.appointment_id
     INNER JOIN Patient p ON a.patient_id = p.patient_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     ${whereClause}
     ORDER BY pay.payment_date DESC, pay.payment_id DESC`,
    params
  );

  const [summaryRows] = await pool.query(
    `SELECT
       COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN amount ELSE 0 END), 0.00) AS total_revenue,
       COALESCE(SUM(CASE WHEN payment_status = 'Pending' THEN amount ELSE 0 END), 0.00) AS pending_amount,
       COUNT(CASE WHEN payment_status = 'Paid' THEN 1 END) AS paid_count,
       COUNT(CASE WHEN payment_status = 'Pending' THEN 1 END) AS pending_count,
       COUNT(CASE WHEN payment_status = 'Failed' THEN 1 END) AS failed_count
     FROM Payment`
  );

  res.json({
    success: true,
    data: rows,
    summary: summaryRows[0]
  });
});

exports.createPayment = asyncHandler(async (req, res) => {
  requireFields(req.body, ['appointment_id', 'amount', 'payment_method']);

  const appointmentId = parsePositiveInt(req.body.appointment_id, 'appointment_id');
  const amount = parsePositiveNumber(req.body.amount, 'amount');
  validateEnum(req.body.payment_method, METHODS, 'payment_method');
  const status = req.body.payment_status || 'Pending';
  validateEnum(status, STATUSES, 'payment_status');

  const [result] = await pool.query(
    `INSERT INTO Payment (appointment_id, amount, payment_method, payment_status, payment_date)
     VALUES (?, ?, ?, ?, COALESCE(?, CURRENT_DATE))`,
    [appointmentId, amount, req.body.payment_method, status, req.body.payment_date || null]
  );

  const [created] = await pool.query('SELECT * FROM Payment WHERE payment_id = ?', [result.insertId]);
  res.status(201).json({
    success: true,
    message: 'Payment record created successfully.',
    data: created[0]
  });
});

exports.updatePaymentStatus = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'payment_id');
  requireFields(req.body, ['payment_status']);
  validateEnum(req.body.payment_status, STATUSES, 'payment_status');

  const method = req.body.payment_method;
  if (method) {
    validateEnum(method, METHODS, 'payment_method');
  }

  const [result] = await pool.query(
    `UPDATE Payment
     SET payment_status = ?,
         payment_method = COALESCE(?, payment_method)
     WHERE payment_id = ?`,
    [req.body.payment_status, method || null, id]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Payment record not found.', 404);
  }

  res.json({
    success: true,
    message: `Payment status updated to ${req.body.payment_status}.`
  });
});

exports.deletePayment = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'payment_id');
  const [result] = await pool.query('DELETE FROM Payment WHERE payment_id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new AppError('Payment record not found.', 404);
  }
  res.json({ success: true, message: 'Payment record deleted.' });
});

const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [[counts]] = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM Patient) AS total_patients,
      (SELECT COUNT(*) FROM Doctor) AS total_doctors,
      (SELECT COUNT(*) FROM Department) AS total_departments,
      (SELECT COUNT(*) FROM Appointment) AS total_appointments,
      (SELECT COALESCE(SUM(amount), 0.00) FROM Payment WHERE payment_status = 'Paid') AS total_revenue,
      (SELECT COUNT(*) FROM Payment WHERE payment_status = 'Pending') AS pending_payments_count,
      (SELECT COALESCE(SUM(amount), 0.00) FROM Payment WHERE payment_status = 'Pending') AS pending_payments_amount,
      (SELECT COUNT(*) FROM Medicine WHERE stock_quantity <= 20) AS low_stock_medicines
  `);

  const [recentAppointments] = await pool.query(`
    SELECT
      a.appointment_id,
      a.appointment_date,
      a.appointment_time,
      a.reason,
      a.status,
      p.patient_name,
      d.doctor_name,
      dept.dept_name
    FROM Appointment a
    INNER JOIN Patient p ON a.patient_id = p.patient_id
    INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
    INNER JOIN Department dept ON d.dept_id = dept.dept_id
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
    LIMIT 6
  `);

  const [appointmentStatusStats] = await pool.query(`
    SELECT status AS name, COUNT(*) AS value
    FROM Appointment
    GROUP BY status
    ORDER BY FIELD(status, 'Completed', 'Scheduled', 'Cancelled')
  `);

  const [departmentStats] = await pool.query(`
    SELECT
      dept.dept_name AS name,
      COUNT(DISTINCT d.doctor_id) AS doctors,
      COUNT(DISTINCT a.appointment_id) AS appointments
    FROM Department dept
    LEFT JOIN Doctor d ON dept.dept_id = d.dept_id
    LEFT JOIN Appointment a ON d.doctor_id = a.doctor_id
    GROUP BY dept.dept_id, dept.dept_name
    ORDER BY doctors DESC, dept.dept_name ASC
  `);

  res.json({
    success: true,
    data: {
      counts,
      recentAppointments,
      appointmentStatusStats,
      departmentStats
    }
  });
});

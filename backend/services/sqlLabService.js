const { pool } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

const PREDEFINED_QUERIES = [
  {
    id: 1,
    title: 'All Appointments with Patient and Doctor Names',
    category: 'Multi-Table INNER JOIN',
    description:
      'Combines Appointment, Patient, and Doctor tables to display readable patient and doctor names alongside appointment schedule and status.',
    sql: `SELECT
    a.appointment_id,
    p.patient_name,
    p.phone AS patient_phone,
    d.doctor_name,
    d.specialization,
    a.appointment_date,
    a.appointment_time,
    a.reason,
    a.status
FROM Appointment a
INNER JOIN Patient p ON a.patient_id = p.patient_id
INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
ORDER BY a.appointment_date DESC, a.appointment_time ASC;`
  },
  {
    id: 2,
    title: 'Doctors and Their Department Names',
    category: 'INNER JOIN',
    description:
      'Joins Doctor and Department tables to list every doctor with their specialization, experience, consultation fee, and department location.',
    sql: `SELECT
    d.doctor_id,
    d.doctor_name,
    d.specialization,
    d.experience,
    d.consultation_fee,
    dept.dept_name,
    dept.location
FROM Doctor d
INNER JOIN Department dept ON d.dept_id = dept.dept_id
ORDER BY dept.dept_name ASC, d.doctor_name ASC;`
  },
  {
    id: 3,
    title: 'Total Appointments Handled by Each Doctor',
    category: 'LEFT JOIN + GROUP BY + Aggregate',
    description:
      'Counts total, completed, and scheduled appointments for every doctor using GROUP BY and conditional aggregation.',
    sql: `SELECT
    d.doctor_id,
    d.doctor_name,
    dept.dept_name,
    COUNT(a.appointment_id) AS total_appointments,
    SUM(CASE WHEN a.status = 'Completed' THEN 1 ELSE 0 END) AS completed_count,
    SUM(CASE WHEN a.status = 'Scheduled' THEN 1 ELSE 0 END) AS scheduled_count
FROM Doctor d
INNER JOIN Department dept ON d.dept_id = dept.dept_id
LEFT JOIN Appointment a ON d.doctor_id = a.doctor_id
GROUP BY d.doctor_id, d.doctor_name, dept.dept_name
ORDER BY total_appointments DESC, d.doctor_name ASC;`
  },
  {
    id: 4,
    title: 'Doctors with Above-Average Appointment Count',
    category: 'Subquery + HAVING',
    description:
      'Uses a nested subquery inside HAVING to find doctors whose total appointment count exceeds the hospital-wide average per doctor.',
    sql: `SELECT
    d.doctor_id,
    d.doctor_name,
    d.specialization,
    COUNT(a.appointment_id) AS appointment_count
FROM Doctor d
LEFT JOIN Appointment a ON d.doctor_id = a.doctor_id
GROUP BY d.doctor_id, d.doctor_name, d.specialization
HAVING COUNT(a.appointment_id) > (
    SELECT AVG(doc_counts.cnt)
    FROM (
        SELECT COUNT(a2.appointment_id) AS cnt
        FROM Doctor d2
        LEFT JOIN Appointment a2 ON d2.doctor_id = a2.doctor_id
        GROUP BY d2.doctor_id
    ) AS doc_counts
)
ORDER BY appointment_count DESC;`
  },
  {
    id: 5,
    title: 'Patients with More Than One Appointment',
    category: 'GROUP BY + HAVING',
    description:
      'Identifies repeat patients who have booked more than one appointment using GROUP BY and HAVING COUNT > 1.',
    sql: `SELECT
    p.patient_id,
    p.patient_name,
    p.phone,
    p.blood_group,
    COUNT(a.appointment_id) AS total_appointments
FROM Patient p
INNER JOIN Appointment a ON p.patient_id = a.patient_id
GROUP BY p.patient_id, p.patient_name, p.phone, p.blood_group
HAVING COUNT(a.appointment_id) > 1
ORDER BY total_appointments DESC, p.patient_name ASC;`
  },
  {
    id: 6,
    title: 'Prescription Details with Medicine Names',
    category: 'M:N Junction Table JOIN',
    description:
      'Joins Prescription, Appointment, Patient, Doctor, Prescription_Item, and Medicine to display full prescribed medicine details and cost.',
    sql: `SELECT
    pr.prescription_id,
    pr.prescription_date,
    p.patient_name,
    d.doctor_name,
    m.medicine_name,
    pi.dosage,
    pi.frequency,
    pi.duration_days,
    pi.quantity,
    ROUND(m.price * pi.quantity, 2) AS estimated_medicine_cost
FROM Prescription pr
INNER JOIN Appointment a ON pr.appointment_id = a.appointment_id
INNER JOIN Patient p ON a.patient_id = p.patient_id
INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
INNER JOIN Prescription_Item pi ON pr.prescription_id = pi.prescription_id
INNER JOIN Medicine m ON pi.medicine_id = m.medicine_id
ORDER BY pr.prescription_id ASC, m.medicine_name ASC;`
  },
  {
    id: 7,
    title: 'Total Payment Collected per Appointment',
    category: 'JOIN + SUM Aggregate',
    description:
      'Aggregates payment records for each appointment to compute total paid revenue collected versus total billed amount.',
    sql: `SELECT
    a.appointment_id,
    a.appointment_date,
    p.patient_name,
    d.doctor_name,
    COUNT(pay.payment_id) AS payment_transactions,
    COALESCE(SUM(CASE WHEN pay.payment_status = 'Paid' THEN pay.amount ELSE 0 END), 0.00) AS total_collected,
    COALESCE(SUM(pay.amount), 0.00) AS total_billed
FROM Appointment a
INNER JOIN Patient p ON a.patient_id = p.patient_id
INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
LEFT JOIN Payment pay ON a.appointment_id = pay.appointment_id
GROUP BY a.appointment_id, a.appointment_date, p.patient_name, d.doctor_name
ORDER BY total_collected DESC, a.appointment_id ASC;`
  },
  {
    id: 8,
    title: 'Patients Visiting a Specified Department',
    category: '4-Table JOIN + Parameterized Filter',
    description:
      'Finds patients who have booked appointments with doctors belonging to a chosen department (defaults to Cardiology).',
    supportsDeptFilter: true,
    sql: `SELECT DISTINCT
    p.patient_id,
    p.patient_name,
    p.age,
    p.gender,
    p.phone,
    dept.dept_name,
    d.doctor_name,
    a.appointment_date,
    a.status
FROM Patient p
INNER JOIN Appointment a ON p.patient_id = a.patient_id
INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
INNER JOIN Department dept ON d.dept_id = dept.dept_id
WHERE dept.dept_name = ?
ORDER BY a.appointment_date DESC, p.patient_name ASC;`
  },
  {
    id: 9,
    title: 'Patients and Optional Portal Accounts (1:1)',
    category: 'LEFT JOIN (Optional 1:1)',
    description:
      'Displays all patients alongside their optional Patient_Account record to demonstrate the 1:1 optional relationship.',
    sql: `SELECT
    p.patient_id,
    p.patient_name,
    p.phone,
    pa.account_id,
    pa.username,
    CASE
        WHEN pa.account_id IS NOT NULL THEN 'Registered'
        ELSE 'No Account'
    END AS portal_status
FROM Patient p
LEFT JOIN Patient_Account pa ON p.patient_id = pa.patient_id
ORDER BY pa.account_id IS NULL ASC, p.patient_id ASC;`
  }
];

function getQueriesMetadata() {
  return PREDEFINED_QUERIES;
}

async function executePredefinedQuery(queryId, deptName = 'Cardiology') {
  const queryDef = PREDEFINED_QUERIES.find((q) => q.id === Number(queryId));
  if (!queryDef) {
    throw new AppError('Invalid query ID requested.', 404);
  }

  const start = performance.now();
  const params = queryDef.supportsDeptFilter ? [deptName || 'Cardiology'] : [];
  const [rows, fields] = await pool.query(queryDef.sql, params);
  const executionTimeMs = Number((performance.now() - start).toFixed(2));

  return {
    query: queryDef,
    appliedParams: params,
    columns: fields ? fields.map((f) => f.name) : [],
    rows,
    rowCount: rows.length,
    executionTimeMs
  };
}

/**
 * Demonstrates Trigger 1 (BEFORE INSERT stock check) and Trigger 2 (AFTER INSERT stock deduction)
 * safely inside a rolled-back verification transaction so sample inventory isn't corrupted,
 * while hitting the real MySQL triggers.
 */
async function runTriggerDemonstration(medicineId) {
  const connection = await pool.getConnection();
  try {
    const [medRows] = await connection.query(
      'SELECT medicine_id, medicine_name, stock_quantity FROM Medicine WHERE medicine_id = ?',
      [medicineId]
    );
    if (medRows.length === 0) {
      throw new AppError('Medicine not found for trigger test.', 404);
    }

    const medicine = medRows[0];

    // Pick an existing prescription that does NOT yet contain this medicine, or create a temporary one in rollback
    const [apptRows] = await connection.query('SELECT appointment_id FROM Appointment LIMIT 1');
    if (apptRows.length === 0) {
      throw new AppError('Need at least one appointment in database to demonstrate triggers.', 400);
    }

    await connection.beginTransaction();

    const [tempPres] = await connection.query(
      `INSERT INTO Prescription (appointment_id, instructions) VALUES (?, 'Trigger verification test')`,
      [apptRows[0].appointment_id]
    );
    const tempPrescriptionId = tempPres.insertId;

    // Test Trigger 1: Attempt quantity > available stock (expected to fail with SQLSTATE 45000)
    const excessiveQty = Number(medicine.stock_quantity) + 50;
    let trigger1Result = { blocked: false, message: '', sqlState: null };
    try {
      await connection.query(
        `INSERT INTO Prescription_Item (prescription_id, medicine_id, dosage, frequency, duration_days, quantity)
         VALUES (?, ?, '500mg', 'Once daily', 10, ?)`,
        [tempPrescriptionId, medicine.medicine_id, excessiveQty]
      );
    } catch (err) {
      trigger1Result = {
        blocked: true,
        sqlState: err.sqlState || err.code,
        message: err.sqlMessage || err.message
      };
    }

    // Test Trigger 2: Valid insert of quantity = 2 (or 1 if stock == 1)
    let trigger2Result = { executed: false, stockBefore: medicine.stock_quantity, deducted: 0, stockAfter: medicine.stock_quantity };
    if (medicine.stock_quantity >= 1) {
      const testQty = medicine.stock_quantity >= 2 ? 2 : 1;
      await connection.query(
        `INSERT INTO Prescription_Item (prescription_id, medicine_id, dosage, frequency, duration_days, quantity)
         VALUES (?, ?, '500mg', 'Once daily', 2, ?)`,
        [tempPrescriptionId, medicine.medicine_id, testQty]
      );
      const [afterRows] = await connection.query(
        'SELECT stock_quantity FROM Medicine WHERE medicine_id = ?',
        [medicine.medicine_id]
      );
      trigger2Result = {
        executed: true,
        stockBefore: medicine.stock_quantity,
        deducted: testQty,
        stockAfter: afterRows[0].stock_quantity
      };
    }

    // Rollback the demo transaction so test data stays clean (real prescriptions commit!)
    await connection.rollback();

    return {
      medicine,
      excessiveTestQuantity: excessiveQty,
      trigger1Result,
      trigger2Result,
      note: 'Executed directly against MySQL triggers inside a verification transaction (rolled back after measurement so sample inventory remains intact; creating a real prescription commits stock deduction permanently).'
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  getQueriesMetadata,
  executePredefinedQuery,
  runTriggerDemonstration
};

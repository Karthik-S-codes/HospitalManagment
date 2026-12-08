const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const {
  requireFields,
  parsePositiveInt,
  parseNonNegativeNumber,
  validateEnum
} = require('../middleware/validate');
const { signPatientToken } = require('../middleware/auth');

const GENDERS = ['Male', 'Female', 'Other'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const SALT_ROUNDS = 10;

function validateCredentials(username, password) {
  const cleanUser = String(username || '').trim();
  if (!/^[a-zA-Z0-9._-]{3,50}$/.test(cleanUser)) {
    throw new AppError(
      'Username must be 3–50 characters (letters, numbers, dot, underscore, or hyphen).',
      400
    );
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }
  return cleanUser;
}

exports.listAccounts = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT
       pa.account_id,
       pa.patient_id,
       pa.username,
       p.patient_name,
       p.phone,
       p.email,
       p.blood_group
     FROM Patient_Account pa
     INNER JOIN Patient p ON pa.patient_id = p.patient_id
     ORDER BY pa.account_id DESC`
  );
  res.json({ success: true, data: rows });
});

/**
 * Registers a Patient_Account (1:1 with Patient).
 * Supports linking to an existing patient_id OR creating a new Patient + Patient_Account in one transaction.
 */
exports.registerAccount = asyncHandler(async (req, res) => {
  const mode = req.body.mode === 'new' ? 'new' : 'existing';
  requireFields(req.body, ['username', 'password']);
  const username = validateCredentials(req.body.username, req.body.password);
  const passwordHash = await bcrypt.hash(req.body.password, SALT_ROUNDS);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Check duplicate username cleanly
    const [existingUsers] = await connection.query(
      'SELECT account_id FROM Patient_Account WHERE username = ?',
      [username]
    );
    if (existingUsers.length > 0) {
      throw new AppError(`Username "${username}" is already taken.`, 409);
    }

    let patientId;

    if (mode === 'existing') {
      requireFields(req.body, ['patient_id']);
      patientId = parsePositiveInt(req.body.patient_id, 'patient_id');

      const [patientRows] = await connection.query(
        'SELECT patient_id FROM Patient WHERE patient_id = ?',
        [patientId]
      );
      if (patientRows.length === 0) {
        throw new AppError(`Patient #${patientId} does not exist.`, 404);
      }

      const [existingAccount] = await connection.query(
        'SELECT account_id FROM Patient_Account WHERE patient_id = ?',
        [patientId]
      );
      if (existingAccount.length > 0) {
        throw new AppError(
          `Patient #${patientId} already has a portal account (1:1 UNIQUE constraint).`,
          409
        );
      }
    } else {
      requireFields(req.body, ['patient_name', 'age', 'gender', 'phone', 'address', 'blood_group']);
      const age = Math.floor(parseNonNegativeNumber(req.body.age, 'age'));
      if (age > 150) {
        throw new AppError('Age must be between 0 and 150.', 400);
      }
      validateEnum(req.body.gender, GENDERS, 'gender');
      validateEnum(req.body.blood_group, BLOOD_GROUPS, 'blood_group');

      const email = req.body.email && req.body.email.trim() !== '' ? req.body.email.trim() : null;

      const [patResult] = await connection.query(
        `INSERT INTO Patient (patient_name, age, gender, phone, email, address, blood_group)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          req.body.patient_name.trim(),
          age,
          req.body.gender,
          req.body.phone.trim(),
          email,
          req.body.address.trim(),
          req.body.blood_group
        ]
      );
      patientId = patResult.insertId;
    }

    const [accResult] = await connection.query(
      'INSERT INTO Patient_Account (patient_id, username, password_hash) VALUES (?, ?, ?)',
      [patientId, username, passwordHash]
    );

    await connection.commit();

    const [createdRows] = await pool.query(
      `SELECT
         pa.account_id,
         pa.patient_id,
         pa.username,
         p.patient_name,
         p.age,
         p.gender,
         p.phone,
         p.email,
         p.address,
         p.blood_group,
         p.registration_date
       FROM Patient_Account pa
       INNER JOIN Patient p ON pa.patient_id = p.patient_id
       WHERE pa.account_id = ?`,
      [accResult.insertId]
    );

    const account = createdRows[0];
    const token = signPatientToken({
      account_id: account.account_id,
      patient_id: account.patient_id,
      username: account.username
    });

    res.status(201).json({
      success: true,
      message: 'Patient portal account registered successfully.',
      token,
      data: account
    });
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
});

exports.loginAccount = asyncHandler(async (req, res) => {
  requireFields(req.body, ['username', 'password']);
  const username = String(req.body.username).trim();
  const password = String(req.body.password);

  const [rows] = await pool.query(
    `SELECT
       pa.account_id,
       pa.patient_id,
       pa.username,
       pa.password_hash,
       p.patient_name,
       p.age,
       p.gender,
       p.phone,
       p.email,
       p.address,
       p.blood_group,
       p.registration_date
     FROM Patient_Account pa
     INNER JOIN Patient p ON pa.patient_id = p.patient_id
     WHERE pa.username = ?`,
    [username]
  );

  if (rows.length === 0) {
    throw new AppError('Invalid username or password.', 401);
  }

  const record = rows[0];
  const valid = await bcrypt.compare(password, record.password_hash);
  if (!valid) {
    throw new AppError('Invalid username or password.', 401);
  }

  const { password_hash, ...safeAccount } = record;
  const token = signPatientToken({
    account_id: safeAccount.account_id,
    patient_id: safeAccount.patient_id,
    username: safeAccount.username
  });

  res.json({
    success: true,
    message: `Welcome back, ${safeAccount.patient_name}.`,
    token,
    data: safeAccount
  });
});

exports.getMyProfile = asyncHandler(async (req, res) => {
  const { account_id, patient_id } = req.patientAuth;

  const [accountRows] = await pool.query(
    `SELECT
       pa.account_id,
       pa.patient_id,
       pa.username,
       p.patient_name,
       p.age,
       p.gender,
       p.phone,
       p.email,
       p.address,
       p.blood_group,
       p.registration_date
     FROM Patient_Account pa
     INNER JOIN Patient p ON pa.patient_id = p.patient_id
     WHERE pa.account_id = ?`,
    [account_id]
  );

  if (accountRows.length === 0) {
    throw new AppError('Patient account not found.', 404);
  }

  const [appointments] = await pool.query(
    `SELECT a.*, d.doctor_name, d.specialization, dept.dept_name
     FROM Appointment a
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     WHERE a.patient_id = ?
     ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
    [patient_id]
  );

  const [medicalRecords] = await pool.query(
    `SELECT mr.*, a.appointment_date, d.doctor_name
     FROM Medical_Record mr
     INNER JOIN Appointment a ON mr.appointment_id = a.appointment_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     WHERE a.patient_id = ?
     ORDER BY mr.record_date DESC`,
    [patient_id]
  );

  const [payments] = await pool.query(
    `SELECT pay.*, a.appointment_date
     FROM Payment pay
     INNER JOIN Appointment a ON pay.appointment_id = a.appointment_id
     WHERE a.patient_id = ?
     ORDER BY pay.payment_date DESC`,
    [patient_id]
  );

  res.json({
    success: true,
    data: {
      ...accountRows[0],
      appointments,
      medical_records: medicalRecords,
      payments
    }
  });
});

exports.updatePassword = asyncHandler(async (req, res) => {
  const { account_id } = req.patientAuth;
  requireFields(req.body, ['current_password', 'new_password']);

  if (String(req.body.new_password).length < 6) {
    throw new AppError('New password must be at least 6 characters long.', 400);
  }

  const [rows] = await pool.query(
    'SELECT password_hash FROM Patient_Account WHERE account_id = ?',
    [account_id]
  );
  if (rows.length === 0) {
    throw new AppError('Patient account not found.', 404);
  }

  const matches = await bcrypt.compare(String(req.body.current_password), rows[0].password_hash);
  if (!matches) {
    throw new AppError('Current password is incorrect.', 401);
  }

  const newHash = await bcrypt.hash(String(req.body.new_password), SALT_ROUNDS);
  await pool.query('UPDATE Patient_Account SET password_hash = ? WHERE account_id = ?', [
    newHash,
    account_id
  ]);

  res.json({ success: true, message: 'Password updated successfully.' });
});

exports.deleteAccount = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'account_id');
  const [result] = await pool.query('DELETE FROM Patient_Account WHERE account_id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new AppError('Patient account not found.', 404);
  }
  res.json({
    success: true,
    message: 'Portal account removed. Patient clinical record remains intact (optional 1:1).'
  });
});

const { pool } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { parsePositiveInt } = require('../middleware/validate');
const sqlLabService = require('../services/sqlLabService');

exports.listQueries = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: sqlLabService.getQueriesMetadata()
  });
});

exports.executeQuery = asyncHandler(async (req, res) => {
  const queryId = parsePositiveInt(req.params.queryId, 'queryId');
  const deptName = req.body && req.body.deptName ? String(req.body.deptName).trim() : 'Cardiology';

  const result = await sqlLabService.executePredefinedQuery(queryId, deptName);
  res.json({
    success: true,
    data: result
  });
});

exports.getTriggersInfo = asyncHandler(async (req, res) => {
  const [liveTriggers] = await pool.query(
    `SHOW TRIGGERS FROM \`${process.env.DB_NAME || 'hospital_management'}\``
  );

  const definitions = [
    {
      name: 'trg_check_medicine_stock_before_insert',
      timing: 'BEFORE INSERT',
      table: 'Prescription_Item',
      purpose:
        'Validates that Medicine.stock_quantity >= NEW.quantity before allowing a prescription item insert. Raises SQLSTATE 45000 if stock is insufficient.'
    },
    {
      name: 'trg_deduct_medicine_stock_after_insert',
      timing: 'AFTER INSERT',
      table: 'Prescription_Item',
      purpose:
        'Automatically deducts NEW.quantity from Medicine.stock_quantity after a valid prescription item is inserted.'
    }
  ];

  res.json({
    success: true,
    data: {
      definitions,
      liveTriggers
    }
  });
});

exports.testTriggers = asyncHandler(async (req, res) => {
  const medicineId = parsePositiveInt(req.body.medicine_id || 1, 'medicine_id');
  const result = await sqlLabService.runTriggerDemonstration(medicineId);
  res.json({
    success: true,
    data: result
  });
});

exports.getProceduresInfo = asyncHandler(async (req, res) => {
  const [liveProcedures] = await pool.query(
    `SHOW PROCEDURE STATUS WHERE Db = ?`,
    [process.env.DB_NAME || 'hospital_management']
  );

  const definitions = [
    {
      name: 'GetPatientDetails',
      signature: 'CALL GetPatientDetails(IN p_id INT)',
      purpose:
        'Accepts patient_id as input and returns that patient\'s information from the Patient table.'
    },
    {
      name: 'GetDoctorAppointments',
      signature: 'CALL GetDoctorAppointments(IN d_id INT)',
      purpose:
        'Accepts doctor_id as input and returns that doctor\'s appointments with patient name, date, and status.'
    }
  ];

  res.json({
    success: true,
    data: {
      definitions,
      liveProcedures
    }
  });
});

exports.callPatientDetailsProcedure = asyncHandler(async (req, res) => {
  const patientId = parsePositiveInt(req.body.patient_id, 'patient_id');
  const [resultSets] = await pool.query('CALL GetPatientDetails(?)', [patientId]);
  const rows = resultSets[0] || [];
  if (rows.length === 0) {
    throw new AppError(`No patient found with ID ${patientId}.`, 404);
  }
  res.json({
    success: true,
    sql: `CALL GetPatientDetails(${patientId});`,
    data: rows
  });
});

exports.callDoctorAppointmentsProcedure = asyncHandler(async (req, res) => {
  const doctorId = parsePositiveInt(req.body.doctor_id, 'doctor_id');
  const [resultSets] = await pool.query('CALL GetDoctorAppointments(?)', [doctorId]);
  res.json({
    success: true,
    sql: `CALL GetDoctorAppointments(${doctorId});`,
    data: resultSets[0] || []
  });
});

const { pool } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { requireFields, parsePositiveInt } = require('../middleware/validate');
const prescriptionService = require('../services/prescriptionService');

exports.getAllPrescriptions = asyncHandler(async (req, res) => {
  const [prescriptions] = await pool.query(
    `SELECT
       pr.prescription_id,
       pr.appointment_id,
       pr.prescription_date,
       pr.instructions,
       a.appointment_date,
       p.patient_id,
       p.patient_name,
       d.doctor_id,
       d.doctor_name,
       dept.dept_name
     FROM Prescription pr
     INNER JOIN Appointment a ON pr.appointment_id = a.appointment_id
     INNER JOIN Patient p ON a.patient_id = p.patient_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     INNER JOIN Department dept ON d.dept_id = dept.dept_id
     ORDER BY pr.prescription_date DESC, pr.prescription_id DESC`
  );

  const [items] = await pool.query(
    `SELECT
       pi.prescription_id,
       pi.medicine_id,
       pi.dosage,
       pi.frequency,
       pi.duration_days,
       pi.quantity,
       m.medicine_name,
       m.manufacturer,
       m.price,
       ROUND(m.price * pi.quantity, 2) AS subtotal
     FROM Prescription_Item pi
     INNER JOIN Medicine m ON pi.medicine_id = m.medicine_id
     ORDER BY pi.prescription_id, m.medicine_name`
  );

  const itemsByPresId = new Map();
  for (const item of items) {
    if (!itemsByPresId.has(item.prescription_id)) {
      itemsByPresId.set(item.prescription_id, []);
    }
    itemsByPresId.get(item.prescription_id).push(item);
  }

  const enriched = prescriptions.map((pr) => ({
    ...pr,
    items: itemsByPresId.get(pr.prescription_id) || []
  }));

  res.json({ success: true, data: enriched });
});

exports.getPrescriptionById = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'prescription_id');
  const [presRows] = await pool.query(
    `SELECT pr.*, p.patient_name, d.doctor_name, a.appointment_date
     FROM Prescription pr
     INNER JOIN Appointment a ON pr.appointment_id = a.appointment_id
     INNER JOIN Patient p ON a.patient_id = p.patient_id
     INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
     WHERE pr.prescription_id = ?`,
    [id]
  );

  if (presRows.length === 0) {
    throw new AppError('Prescription not found.', 404);
  }

  const [items] = await pool.query(
    `SELECT pi.*, m.medicine_name, m.price
     FROM Prescription_Item pi
     INNER JOIN Medicine m ON pi.medicine_id = m.medicine_id
     WHERE pi.prescription_id = ?`,
    [id]
  );

  res.json({
    success: true,
    data: { ...presRows[0], items }
  });
});

exports.createPrescription = asyncHandler(async (req, res) => {
  requireFields(req.body, ['appointment_id']);
  const appointmentId = parsePositiveInt(req.body.appointment_id, 'appointment_id');
  const { prescription_date, instructions, items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('At least one medicine item is required in a prescription.', 400);
  }

  const validatedItems = items.map((item, idx) => {
    if (!item.medicine_id || !item.dosage || !item.frequency) {
      throw new AppError(`Medicine item #${idx + 1} is missing medicine_id, dosage, or frequency.`, 400);
    }
    return {
      medicine_id: parsePositiveInt(item.medicine_id, 'medicine_id'),
      dosage: String(item.dosage).trim(),
      frequency: String(item.frequency).trim(),
      duration_days: parsePositiveInt(item.duration_days, 'duration_days'),
      quantity: parsePositiveInt(item.quantity, 'quantity')
    };
  });

  const prescriptionId = await prescriptionService.createPrescriptionWithItems({
    appointment_id: appointmentId,
    prescription_date,
    instructions,
    items: validatedItems
  });

  res.status(201).json({
    success: true,
    message: 'Prescription created and medicine stock updated automatically via MySQL triggers.',
    data: { prescription_id: prescriptionId }
  });
});

exports.addItemToPrescription = asyncHandler(async (req, res) => {
  const prescriptionId = parsePositiveInt(req.params.id, 'prescription_id');
  requireFields(req.body, ['medicine_id', 'dosage', 'frequency', 'duration_days', 'quantity']);

  await prescriptionService.addPrescriptionItem(prescriptionId, {
    medicine_id: parsePositiveInt(req.body.medicine_id, 'medicine_id'),
    dosage: req.body.dosage.trim(),
    frequency: req.body.frequency.trim(),
    duration_days: parsePositiveInt(req.body.duration_days, 'duration_days'),
    quantity: parsePositiveInt(req.body.quantity, 'quantity')
  });

  res.status(201).json({
    success: true,
    message: 'Medicine added to prescription and stock deducted automatically.'
  });
});

exports.deletePrescription = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'prescription_id');
  const [result] = await pool.query('DELETE FROM Prescription WHERE prescription_id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new AppError('Prescription not found.', 404);
  }
  res.json({ success: true, message: 'Prescription deleted successfully.' });
});

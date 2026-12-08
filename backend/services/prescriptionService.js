const { pool } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

/**
 * Creates a prescription and its items inside a single MySQL transaction.
 * If any item fails Trigger 1 (insufficient stock), the entire transaction rolls back.
 * Otherwise Trigger 2 automatically deducts Medicine.stock_quantity for each item.
 */
async function createPrescriptionWithItems({ appointment_id, prescription_date, instructions, items }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [apptRows] = await connection.query(
      'SELECT appointment_id FROM Appointment WHERE appointment_id = ?',
      [appointment_id]
    );
    if (apptRows.length === 0) {
      throw new AppError('Selected appointment does not exist.', 404);
    }

    const [presResult] = await connection.query(
      `INSERT INTO Prescription (appointment_id, prescription_date, instructions)
       VALUES (?, COALESCE(?, CURRENT_DATE), ?)`,
      [appointment_id, prescription_date || null, instructions || null]
    );

    const prescriptionId = presResult.insertId;

    for (const item of items) {
      await connection.query(
        `INSERT INTO Prescription_Item (prescription_id, medicine_id, dosage, frequency, duration_days, quantity)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          prescriptionId,
          item.medicine_id,
          item.dosage,
          item.frequency,
          item.duration_days,
          item.quantity
        ]
      );
    }

    await connection.commit();
    return prescriptionId;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

/**
 * Adds a single medicine item to an existing prescription inside a transaction.
 */
async function addPrescriptionItem(prescriptionId, item) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [presRows] = await connection.query(
      'SELECT prescription_id FROM Prescription WHERE prescription_id = ?',
      [prescriptionId]
    );
    if (presRows.length === 0) {
      throw new AppError('Prescription not found.', 404);
    }

    await connection.query(
      `INSERT INTO Prescription_Item (prescription_id, medicine_id, dosage, frequency, duration_days, quantity)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        prescriptionId,
        item.medicine_id,
        item.dosage,
        item.frequency,
        item.duration_days,
        item.quantity
      ]
    );

    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  createPrescriptionWithItems,
  addPrescriptionItem
};

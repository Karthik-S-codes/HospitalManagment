const { pool } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const {
  requireFields,
  parsePositiveInt,
  parseNonNegativeNumber
} = require('../middleware/validate');

exports.getAllMedicines = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const lowStockOnly = req.query.low_stock === 'true';
  const like = `%${search}%`;

  const [rows] = await pool.query(
    `SELECT *
     FROM Medicine
     WHERE (? = '' OR medicine_name LIKE ? OR manufacturer LIKE ?)
       AND (? = 0 OR stock_quantity <= 20)
     ORDER BY medicine_name ASC`,
    [search, like, like, lowStockOnly ? 1 : 0]
  );

  res.json({ success: true, data: rows });
});

exports.getMedicineById = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'medicine_id');
  const [rows] = await pool.query('SELECT * FROM Medicine WHERE medicine_id = ?', [id]);
  if (rows.length === 0) {
    throw new AppError('Medicine not found.', 404);
  }
  res.json({ success: true, data: rows[0] });
});

exports.createMedicine = asyncHandler(async (req, res) => {
  requireFields(req.body, ['medicine_name', 'manufacturer', 'price', 'stock_quantity', 'expiry_date']);

  const price = parseNonNegativeNumber(req.body.price, 'price');
  const stockQty = Math.floor(parseNonNegativeNumber(req.body.stock_quantity, 'stock_quantity'));

  const [result] = await pool.query(
    `INSERT INTO Medicine (medicine_name, manufacturer, price, stock_quantity, expiry_date)
     VALUES (?, ?, ?, ?, ?)`,
    [
      req.body.medicine_name.trim(),
      req.body.manufacturer.trim(),
      price,
      stockQty,
      req.body.expiry_date
    ]
  );

  const [created] = await pool.query('SELECT * FROM Medicine WHERE medicine_id = ?', [result.insertId]);
  res.status(201).json({
    success: true,
    message: 'Medicine added to inventory.',
    data: created[0]
  });
});

exports.updateMedicine = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'medicine_id');
  requireFields(req.body, ['medicine_name', 'manufacturer', 'price', 'stock_quantity', 'expiry_date']);

  const price = parseNonNegativeNumber(req.body.price, 'price');
  const stockQty = Math.floor(parseNonNegativeNumber(req.body.stock_quantity, 'stock_quantity'));

  const [result] = await pool.query(
    `UPDATE Medicine
     SET medicine_name = ?, manufacturer = ?, price = ?, stock_quantity = ?, expiry_date = ?
     WHERE medicine_id = ?`,
    [
      req.body.medicine_name.trim(),
      req.body.manufacturer.trim(),
      price,
      stockQty,
      req.body.expiry_date,
      id
    ]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Medicine not found.', 404);
  }

  const [updated] = await pool.query('SELECT * FROM Medicine WHERE medicine_id = ?', [id]);
  res.json({
    success: true,
    message: 'Medicine inventory updated.',
    data: updated[0]
  });
});

exports.deleteMedicine = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'medicine_id');
  const [result] = await pool.query('DELETE FROM Medicine WHERE medicine_id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new AppError('Medicine not found.', 404);
  }
  res.json({ success: true, message: 'Medicine deleted from inventory.' });
});

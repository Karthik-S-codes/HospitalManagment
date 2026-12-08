const { pool } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { requireFields, parsePositiveInt } = require('../middleware/validate');

exports.getAllDepartments = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const like = `%${search}%`;

  const [rows] = await pool.query(
    `SELECT
       d.dept_id,
       d.dept_name,
       d.location,
       d.description,
       COUNT(doc.doctor_id) AS doctor_count
     FROM Department d
     LEFT JOIN Doctor doc ON d.dept_id = doc.dept_id
     WHERE (? = '' OR d.dept_name LIKE ? OR d.location LIKE ? OR d.description LIKE ?)
     GROUP BY d.dept_id, d.dept_name, d.location, d.description
     ORDER BY d.dept_name ASC`,
    [search, like, like, like]
  );

  res.json({ success: true, data: rows });
});

exports.getDepartmentById = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'dept_id');
  const [rows] = await pool.query('SELECT * FROM Department WHERE dept_id = ?', [id]);
  if (rows.length === 0) {
    throw new AppError('Department not found.', 404);
  }
  res.json({ success: true, data: rows[0] });
});

exports.createDepartment = asyncHandler(async (req, res) => {
  requireFields(req.body, ['dept_name', 'location']);
  const { dept_name, location, description = '' } = req.body;

  const [result] = await pool.query(
    'INSERT INTO Department (dept_name, location, description) VALUES (?, ?, ?)',
    [dept_name.trim(), location.trim(), description.trim()]
  );

  const [created] = await pool.query('SELECT * FROM Department WHERE dept_id = ?', [result.insertId]);
  res.status(201).json({
    success: true,
    message: 'Department created successfully.',
    data: created[0]
  });
});

exports.updateDepartment = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'dept_id');
  requireFields(req.body, ['dept_name', 'location']);
  const { dept_name, location, description = '' } = req.body;

  const [result] = await pool.query(
    'UPDATE Department SET dept_name = ?, location = ?, description = ? WHERE dept_id = ?',
    [dept_name.trim(), location.trim(), description.trim(), id]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Department not found.', 404);
  }

  const [updated] = await pool.query('SELECT * FROM Department WHERE dept_id = ?', [id]);
  res.json({
    success: true,
    message: 'Department updated successfully.',
    data: updated[0]
  });
});

exports.deleteDepartment = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'dept_id');
  const [result] = await pool.query('DELETE FROM Department WHERE dept_id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new AppError('Department not found.', 404);
  }
  res.json({ success: true, message: 'Department deleted successfully.' });
});

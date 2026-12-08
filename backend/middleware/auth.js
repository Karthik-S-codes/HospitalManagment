const jwt = require('jsonwebtoken');
const { AppError } = require('./errorHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'hms_dev_jwt_secret_2026';

function signPatientToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
}

function requirePatientAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required. Please log in as a patient.', 401));
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.patientAuth = decoded;
    return next();
  } catch {
    return next(new AppError('Invalid or expired session token. Please log in again.', 401));
  }
}

module.exports = { signPatientToken, requirePatientAuth };

const { AppError } = require('./errorHandler');

function requireFields(body, fields) {
  for (const field of fields) {
    const value = body[field];
    if (value === undefined || value === null || String(value).trim() === '') {
      throw new AppError(`Field "${field}" is required.`, 400);
    }
  }
}

function parsePositiveInt(value, fieldName = 'id') {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`"${fieldName}" must be a positive integer.`, 400);
  }
  return num;
}

function parseNonNegativeNumber(value, fieldName) {
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) {
    throw new AppError(`"${fieldName}" must be a non-negative number.`, 400);
  }
  return num;
}

function parsePositiveNumber(value, fieldName) {
  const num = Number(value);
  if (Number.isNaN(num) || num <= 0) {
    throw new AppError(`"${fieldName}" must be greater than zero.`, 400);
  }
  return num;
}

function validateEnum(value, allowed, fieldName) {
  if (!allowed.includes(value)) {
    throw new AppError(`"${fieldName}" must be one of: ${allowed.join(', ')}.`, 400);
  }
}

module.exports = {
  requireFields,
  parsePositiveInt,
  parseNonNegativeNumber,
  parsePositiveNumber,
  validateEnum
};

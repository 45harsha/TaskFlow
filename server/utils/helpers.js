const mongoose = require('mongoose');
const AppError = require('./AppError');

/**
 * Validate that a string is a valid MongoDB ObjectId.
 * Throws a 400 AppError if invalid.
 */
const assertValidObjectId = (id, label = 'resource') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label} ID format`, 400);
  }
};

/**
 * Parse a date input and verify it represents a valid calendar date.
 */
const parseValidDate = (value, fieldName) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) {
    throw new AppError(`Please provide a valid ${fieldName}`, 400);
  }
  return date;
};

/**
 * Escape special regex characters in user-supplied search strings.
 */
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = {
  assertValidObjectId,
  parseValidDate,
  escapeRegex,
};

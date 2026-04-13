// ============================================================
// modules/validator.js
// PURPOSE: Validates incoming JSON data before saving to files
// Ensures required fields exist and have correct data types
// ============================================================

// ─────────────────────────────────────────────
// validateStudent(data)
// Checks if student data has all required fields
// ─────────────────────────────────────────────
function validateStudent(data) {
  const errors = [];

  // Check required fields exist and are not empty
  if (!data.name   || typeof data.name   !== 'string') errors.push('name is required and must be a string');
  if (!data.email  || typeof data.email  !== 'string') errors.push('email is required and must be a string');
  if (!data.branch || typeof data.branch !== 'string') errors.push('branch is required and must be a string');

  // Check semester is a valid number
  if (!data.semester || typeof data.semester !== 'number') {
    errors.push('semester is required and must be a number');
  } else if (data.semester < 1 || data.semester > 8) {
    errors.push('semester must be between 1 and 8');
  }

  // Basic email format check
  if (data.email && !data.email.includes('@')) {
    errors.push('email format is invalid');
  }

  return {
    isValid : errors.length === 0, // true if no errors
    errors  : errors               // list of error messages
  };
}

// ─────────────────────────────────────────────
// validateCourse(data)
// Checks if course data has all required fields
// ─────────────────────────────────────────────
function validateCourse(data) {
  const errors = [];

  if (!data.name    || typeof data.name    !== 'string') errors.push('name is required and must be a string');
  if (!data.code    || typeof data.code    !== 'string') errors.push('code is required and must be a string');
  if (!data.teacher || typeof data.teacher !== 'string') errors.push('teacher is required and must be a string');

  if (!data.credits || typeof data.credits !== 'number') {
    errors.push('credits is required and must be a number');
  } else if (data.credits < 1 || data.credits > 6) {
    errors.push('credits must be between 1 and 6');
  }

  return { isValid: errors.length === 0, errors };
}

// ─────────────────────────────────────────────
// validateResult(data)
// Checks if result data has all required fields
// ─────────────────────────────────────────────
function validateResult(data) {
  const errors = [];

  if (!data.studentId || typeof data.studentId !== 'string') errors.push('studentId is required');
  if (!data.courseId  || typeof data.courseId  !== 'string') errors.push('courseId is required');

  if (data.marks === undefined || typeof data.marks !== 'number') {
    errors.push('marks is required and must be a number');
  } else if (data.marks < 0 || data.marks > 100) {
    errors.push('marks must be between 0 and 100');
  }

  return { isValid: errors.length === 0, errors };
}

// ─────────────────────────────────────────────
// validateAttendance(data)
// Checks if attendance data has all required fields
// ─────────────────────────────────────────────
function validateAttendance(data) {
  const errors = [];

  if (!data.studentId || typeof data.studentId !== 'string') errors.push('studentId is required');
  if (!data.courseId  || typeof data.courseId  !== 'string') errors.push('courseId is required');
  if (!data.date      || typeof data.date      !== 'string') errors.push('date is required (format: YYYY-MM-DD)');

  // Status must be 'present' or 'absent'
  if (!data.status) {
    errors.push('status is required');
  } else if (!['present', 'absent'].includes(data.status.toLowerCase())) {
    errors.push('status must be either "present" or "absent"');
  }

  return { isValid: errors.length === 0, errors };
}

// ─────────────────────────────────────────────
// validateNotice(data)
// Checks if notice data has all required fields
// ─────────────────────────────────────────────
function validateNotice(data) {
  const errors = [];

  if (!data.title    || typeof data.title    !== 'string') errors.push('title is required');
  if (!data.message  || typeof data.message  !== 'string') errors.push('message is required');
  if (!data.postedBy || typeof data.postedBy !== 'string') errors.push('postedBy is required');

  return { isValid: errors.length === 0, errors };
}

// ─────────────────────────────────────────────
// generateId(prefix, existingItems)
// Generates a new unique ID like S004, C004 etc.
// ─────────────────────────────────────────────
function generateId(prefix, existingItems) {
  // Find the highest existing number
  const maxNum = existingItems.reduce((max, item) => {
    const num = parseInt(item.id.replace(prefix, ''), 10);
    return num > max ? num : max;
  }, 0);

  // Increment by 1 and pad with zeros e.g. 004
  const newNum = String(maxNum + 1).padStart(3, '0');
  return `${prefix}${newNum}`;
}

// Export all validator functions
module.exports = {
  validateStudent,
  validateCourse,
  validateResult,
  validateAttendance,
  validateNotice,
  generateId
};

const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS, ALLOWED_VISIT_TYPES } = require('../models/Appointment');

/**
 * Normalizes a date string or Date into UTC midnight (00:00:00.000Z)
 * so date-only comparisons and slot uniqueness checks remain consistent.
 */
const parseDateToUTCMidnight = (dateInput) => {
  if (!dateInput) return null;

  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateInput.trim())) {
    const [year, month, day] = dateInput.trim().slice(0, 10).split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (
      parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() === month - 1 &&
      parsed.getUTCDate() === day
    ) {
      return parsed;
    }
    return null;
  }

  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

/**
 * Validates appointment creation payload before any database operation.
 */
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid doctorId is required.',
    });
  }

  const appointmentDate = parseDateToUTCMidnight(date);
  if (!appointmentDate) {
    return res.status(400).json({
      success: false,
      message: 'A valid appointment date is required (YYYY-MM-DD).',
    });
  }

  // Reject past dates (compare against today's local date at UTC midnight)
  const now = new Date();
  const todayUTCMidnight = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  );
  if (appointmentDate < todayUTCMidnight) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  if (visitType !== undefined && !ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visitType. Allowed values: ${ALLOWED_VISIT_TYPES.join(', ')}.`,
    });
  }

  req.normalizedDate = appointmentDate;
  next();
};

module.exports = validateAppointment;

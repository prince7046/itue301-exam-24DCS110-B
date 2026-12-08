const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');

// Forward-only status transition map
const ALLOWED_NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

/**
 * Generates a unique appointment number (e.g., MS1733645123456).
 */
const generateAppointmentNo = () => {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomDigits}`;
};

/**
 * POST /api/v1/appointments
 * Books a new appointment for the logged-in patient.
 */
const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, timeSlot, visitType } = req.body;
    const appointmentDate = req.normalizedDate;

    // Rule 1: Return 400 if doctor does not exist or is unavailable
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor does not exist.',
      });
    }
    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor is currently unavailable for appointments.',
      });
    }

    // Rule 2 & 8: Return 409 if doctor has a non-cancelled appointment on same date and slot
    const conflictingAppointment = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (conflictingAppointment) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor.',
      });
    }

    // Rule 3 & 4: Always calculate fee on backend; ignore any fee sent by frontend
    const resolvedVisitType = visitType || 'in-person';
    const calculatedFee =
      resolvedVisitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    // Rule 5: Generate unique appointment number
    const appointmentNo = generateAppointmentNo();

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId: doctor._id,
      date: appointmentDate,
      timeSlot,
      visitType: resolvedVisitType,
      fee: calculatedFee,
      status: 'booked',
    });

    await appointment.populate('doctorId', 'name specialization');

    // Emit non-blocking event so HTTP 201 returns immediately
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date.toISOString().split('T')[0],
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/appointments/my
 * Returns appointments for the logged-in patient, newest date first, populated with doctor info.
 */
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/appointments
 * Allows doctors/admins to view all clinic appointments in DoctorPanel.
 */
const getAllAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name phone email');

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Cancels an appointment only if it belongs to the patient and its status is 'booked'.
 */
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this appointment.',
      });
    }

    // Rule 7: Cancel only appointments whose status is 'booked'
    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Only appointments with status 'booked' can be cancelled. Current status: '${appointment.status}'.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/appointments/:id/status
 * Advances appointment status strictly forward: booked -> checked-in -> in-consultation -> completed.
 */
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const expectedNextStatus = ALLOWED_NEXT_STATUS[appointment.status];
    if (!status || status !== expectedNextStatus) {
      return res.status(400).json({
        success: false,
        message: expectedNextStatus
          ? `Invalid status transition from '${appointment.status}' to '${status || ''}'. Allowed next status: '${expectedNextStatus}'.`
          : `Appointments with status '${appointment.status}' cannot be moved further.`,
      });
    }

    appointment.status = status;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    await appointment.populate('patientId', 'name phone email');

    return res.status(200).json({
      success: true,
      message: `Appointment moved to '${status}'.`,
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};

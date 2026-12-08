const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

/**
 * Simulated asynchronous SMS reminder handler for newly booked appointments.
 * Runs non-blocking with a 2-second delay so HTTP 201 returns immediately.
 */
const handleAppointmentBooked = (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | Appointment: ${appointmentNo} | Doctor: ${doctorName} | Date: ${date} | Slot: ${timeSlot}`
    );

    setTimeout(() => {
      try {
        console.log(
          `[REMINDER] done  | ${new Date().toISOString()} | SMS reminder sent for ${appointmentNo} (${doctorName}, ${date} at ${timeSlot})`
        );
      } catch (asyncError) {
        console.error('[REMINDER] async error:', asyncError.message);
      }
    }, 2000);
  } catch (error) {
    console.error('[REMINDER] handler error:', error.message);
  }
};

/**
 * Registers event listeners once when the server starts.
 */
const registerReminderListener = () => {
  if (isRegistered) return;

  appointmentEvents.on('appointment-booked', handleAppointmentBooked);

  // Prevent unhandled EventEmitter 'error' events from crashing the server
  appointmentEvents.on('error', (error) => {
    console.error('[REMINDER] EventEmitter error:', error.message);
  });

  isRegistered = true;
  console.log('Reminder listener registered for appointment-booked events.');
};

module.exports = { registerReminderListener };

const EventEmitter = require('events');

/**
 * Custom EventEmitter class for MediSlot appointment lifecycle events.
 */
class AppointmentEmitter extends EventEmitter {}

// Export one shared singleton instance across the application
const appointmentEvents = new AppointmentEmitter();

module.exports = appointmentEvents;

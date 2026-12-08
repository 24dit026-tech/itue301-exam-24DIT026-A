const EventEmitter = require('events');

/**
 * Custom EventEmitter for parcel lifecycle domain events.
 */
class ParcelEvents extends EventEmitter {}

// Export a single shared instance across the application
module.exports = new ParcelEvents();

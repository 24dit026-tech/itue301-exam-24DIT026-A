const parcelEvents = require('../events/parcelEvents');

/**
 * Simulates an asynchronous SMS notification taking 2 seconds.
 * Errors are caught and logged so background work never crashes the server.
 */
parcelEvents.on('parcel-booked', (payload) => {
  try {
    const { trackingId, destinationCity, email } = payload || {};
    console.log(
      `[NOTIFY] start [${new Date().toISOString()}] Sending SMS for ${trackingId} to ${email || 'customer'} (Destination: ${destinationCity})`
    );

    setTimeout(() => {
      try {
        console.log(
          `[NOTIFY] done [${new Date().toISOString()}] SMS notification sent for ${trackingId}`
        );
      } catch (innerErr) {
        console.error('[NOTIFY] error during delayed notification:', innerErr.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});

parcelEvents.on('error', (err) => {
  console.error('[NOTIFY] EventEmitter error:', err.message);
});

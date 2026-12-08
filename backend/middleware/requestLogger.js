/**
 * Global request logger middleware.
 * Uses res.on('finish') so the final HTTP status code and total response time are logged.
 */
function requestLogger(req, res, next) {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${duration} ms]`);
  });

  next();
}

module.exports = requestLogger;

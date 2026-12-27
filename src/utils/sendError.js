// The single place that builds the error response format.
function sendError(res, status, message, extra = {}) {
  res.status(status).json({ error: { status, message, ...extra } });
}

module.exports = sendError;

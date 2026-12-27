const sendError = require('../utils/sendError');

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Invalid JSON in request body');
  }
  console.error(`Request ${req.id} failed:`, err);
  sendError(res, 500, 'Internal server error', { requestId: req.id });
}

module.exports = errorHandler;

const sendError = require('../utils/sendError');

function notFound(req, res) {
  sendError(res, 404, `Route ${req.path} not found`);
}

module.exports = notFound;

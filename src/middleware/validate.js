const sendError = require('../utils/sendError');

function validate(findProblems, options) {
  return (req, res, next) => {
    if (req.body === undefined) {
      return sendError(res, 400, 'Request body is required');
    }
    if (Array.isArray(req.body)) {
      return sendError(res, 400, 'Request body must be a JSON object');
    }

    const details = findProblems(req.body, options);
    if (details.length > 0) {
      return sendError(res, 400, 'Validation failed', { details });
    }
    next();
  };
}

module.exports = validate;

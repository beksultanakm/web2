const sendError = require('../utils/sendError');

function methodNotAllowed(allow) {
  return (req, res) => {
    const pathname = req.originalUrl.split('?')[0];
    res.set('Allow', allow);
    sendError(res, 405, `Method ${req.method} is not allowed for ${pathname}`);
  };
}

module.exports = methodNotAllowed;

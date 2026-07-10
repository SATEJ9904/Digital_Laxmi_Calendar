// Strips NoSQL-injection operator keys ($gt, $where, ...) and dotted-path keys from
// request data. Mutates objects in place rather than reassigning req.query/req.body,
// because Express 5 exposes req.query as a read-only getter (this is why the
// express-mongo-sanitize package, which reassigns req.query wholesale, breaks on
// Express 5 - see https://github.com/fiznool/express-mongo-sanitize/issues).
function sanitizeObjectInPlace(obj) {
  if (!obj || typeof obj !== 'object') return;

  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete obj[key];
      continue;
    }
    const value = obj[key];
    if (value && typeof value === 'object') {
      sanitizeObjectInPlace(value);
    }
  }
}

function sanitizeInput(req, res, next) {
  sanitizeObjectInPlace(req.body);
  sanitizeObjectInPlace(req.params);
  sanitizeObjectInPlace(req.query);
  next();
}

module.exports = sanitizeInput;

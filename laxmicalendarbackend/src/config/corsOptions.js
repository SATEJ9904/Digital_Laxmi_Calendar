const config = require('./env');

const corsOptions = {
  origin: config.clientUrl,
  credentials: true,
  allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
};

module.exports = corsOptions;

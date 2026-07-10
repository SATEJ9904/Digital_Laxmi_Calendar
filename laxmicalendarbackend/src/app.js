const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const corsOptions = require('./config/corsOptions');
const config = require('./config/env');
const ensureCsrfCookie = require('./middleware/ensureCsrfCookie');
const sanitizeInput = require('./middleware/sanitizeInput');
const asyncHandler = require('./middleware/asyncHandler');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const razorpayWebhookController = require('./controllers/razorpayWebhookController');
const routes = require('./routes');

const app = express();

app.use(helmet());
app.use(cors(corsOptions));

// Must be mounted before express.json(): Razorpay's webhook signature is an
// HMAC over the exact raw bytes it sent, so this route needs the unparsed
// body rather than the globally-parsed JSON every other route gets below.
app.post(
  '/api/webhooks/razorpay',
  express.raw({ type: 'application/json' }),
  asyncHandler(razorpayWebhookController.handleWebhook)
);

app.use(express.json());
app.use(cookieParser());
app.use(ensureCsrfCookie);
app.use(sanitizeInput);
if (!config.isProduction) {
  app.use(morgan('dev'));
}

app.get('/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

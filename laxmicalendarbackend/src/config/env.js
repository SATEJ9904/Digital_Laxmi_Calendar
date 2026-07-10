const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const REQUIRED_VARS = ['MONGO_URI', 'ACCESS_TOKEN_SECRET', 'REFRESH_TOKEN_SECRET'];

const missing = REQUIRED_VARS.filter((key) => !process.env[key]);
if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',

  mongoUri: process.env.MONGO_URI,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',

  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
  accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY || '15m',
  refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY || '7d',

  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
  maxLoginAttempts: Number(process.env.MAX_LOGIN_ATTEMPTS) || 5,
  lockTimeMinutes: Number(process.env.LOCK_TIME_MINUTES) || 15,
  otpExpiryMinutes: Number(process.env.OTP_EXPIRY_MINUTES) || 10,
  otpMaxAttempts: Number(process.env.OTP_MAX_ATTEMPTS) || 5,
  resetTokenExpiryMinutes: Number(process.env.RESET_TOKEN_EXPIRY_MINUTES) || 10,

  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'Digital Laxmi Calendar <no-reply@example.com>',
  },

  uploadDir: process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.join(process.cwd(), 'uploads'),
  maxPdfSizeMb: Number(process.env.MAX_PDF_SIZE_MB) || 250,
  pdfRenderDpi: Number(process.env.PDF_RENDER_DPI) || 150,
  thumbnailWidth: Number(process.env.THUMBNAIL_WIDTH) || 300,

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
    planId: process.env.RAZORPAY_PLAN_ID || '',
  },

  subscription: {
    // Amount the merchant must net per year, in rupees. GST and the Razorpay
    // fee are both grossed onto this so the customer bears both in full - see
    // pricingService.computeSubscriptionPricing for the math and its caveats.
    basePrice: Number(process.env.SUBSCRIPTION_BASE_PRICE) || 9,
    gstRate: Number(process.env.GST_RATE) || 0.18,
    razorpayFeeRate: Number(process.env.RAZORPAY_FEE_RATE) || 0.0236,
    merchantHomeState: process.env.MERCHANT_HOME_STATE || 'Maharashtra',
  },
};

module.exports = config;

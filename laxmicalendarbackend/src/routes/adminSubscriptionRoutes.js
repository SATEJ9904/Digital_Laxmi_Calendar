const express = require('express');
const controller = require('../controllers/adminSubscriptionController');
const asyncHandler = require('../middleware/asyncHandler');
const verifyAccessToken = require('../middleware/verifyAccessToken');

const router = express.Router();

// Read-only for the admin's "Manage Subscriptions" page - every route here
// requires an authenticated admin. No CSRF middleware since nothing here mutates.
router.use(verifyAccessToken);

router.get('/subscriptions', asyncHandler(controller.listSubscriptions));
router.get('/subscriptions/stats', asyncHandler(controller.getStats));
router.get('/transactions', asyncHandler(controller.listTransactions));

module.exports = router;

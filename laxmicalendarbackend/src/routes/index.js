const express = require('express');
const adminAuthRoutes = require('./adminAuthRoutes');
const calendarRoutes = require('./calendarRoutes');
const customerRoutes = require('./customerRoutes');
const subscriptionRoutes = require('./subscriptionRoutes');
const adminSubscriptionRoutes = require('./adminSubscriptionRoutes');

const router = express.Router();

router.use('/admin', adminAuthRoutes);
router.use('/admin', adminSubscriptionRoutes);
router.use('/calendar', calendarRoutes);
router.use('/customers', customerRoutes);
router.use('/subscriptions', subscriptionRoutes);

module.exports = router;

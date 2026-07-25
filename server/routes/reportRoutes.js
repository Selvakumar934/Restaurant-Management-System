const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);
router.use(restrictTo('admin', 'manager'));

router.get('/dashboard', reportController.getDashboardStats);
router.get('/sales', reportController.getSalesReport);
router.get('/inventory', reportController.getInventoryReport);
router.get('/staff', reportController.getStaffReport);
router.get('/customers', reportController.getCustomerReport);
router.get('/bookings', reportController.getBookingReport);
router.get('/order-types', reportController.getOrderTypeReport);
router.get('/payment-methods', reportController.getPaymentMethodReport);

module.exports = router;

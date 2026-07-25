const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/stats', protect, restrictTo('admin', 'manager', 'cashier'), billingController.getBillingStats);

router.get('/', protect, billingController.getAllInvoices);
router.post('/', protect, restrictTo('admin', 'manager', 'cashier'), billingController.createInvoice);
router.get('/:id', protect, billingController.getInvoiceById);
router.get('/order/:orderId', protect, billingController.getInvoiceByOrder);
router.post('/payment', protect, restrictTo('admin', 'manager', 'cashier'), billingController.processPayment);
router.post('/refund', protect, restrictTo('admin', 'manager'), billingController.processRefund);
router.post('/:id/send-email', protect, restrictTo('admin', 'manager', 'cashier'), billingController.sendInvoiceEmail);

module.exports = router;

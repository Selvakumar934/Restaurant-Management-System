const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect, restrictTo } = require('../middleware/auth');
const { createOrderValidation } = require('../middleware/validation');
const { orderLimiter } = require('../middleware/rateLimiter');

router.get('/today', protect, restrictTo('admin', 'manager', 'cashier'), orderController.getTodayOrders);
router.get('/stats', protect, restrictTo('admin', 'manager'), orderController.getTodayOrders);

router.get('/', protect, orderController.getAllOrders);
router.post('/', protect, orderLimiter, createOrderValidation, orderController.createOrder);
router.get('/:id', protect, orderController.getOrderById);
router.patch('/:id/status', protect, restrictTo('admin', 'manager', 'waiter', 'chef'), orderController.updateOrderStatus);
router.post('/:id/cancel', protect, orderController.cancelOrder);
router.get('/number/:orderNumber', protect, orderController.getOrderByNumber);
router.get('/customer/:customerId', protect, orderController.getOrdersByCustomer);

module.exports = router;

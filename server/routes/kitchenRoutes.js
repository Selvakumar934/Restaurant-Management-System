const express = require('express');
const router = express.Router();
const kitchenController = require('../controllers/kitchenController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);
router.use(restrictTo('admin', 'manager', 'chef', 'kitchen_staff'));

router.get('/stats', kitchenController.getKitchenStats);
router.get('/pending', kitchenController.getPendingOrders);
router.get('/', kitchenController.getKitchenOrders);
router.get('/:id', kitchenController.getKitchenOrderById);
router.post('/:id/accept', kitchenController.acceptKitchenOrder);
router.patch('/:id/item-status', kitchenController.updateItemStatus);
router.post('/:id/complete', kitchenController.completeKitchenOrder);

module.exports = router;

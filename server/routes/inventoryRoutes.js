const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { protect, restrictTo } = require('../middleware/auth');
const { updateInventoryValidation } = require('../middleware/validation');

router.get('/low-stock', protect, restrictTo('admin', 'manager', 'inventory_manager'), inventoryController.getLowStockItems);
router.get('/stats', protect, restrictTo('admin', 'manager', 'inventory_manager'), inventoryController.getInventoryStats);

router.get('/', protect, restrictTo('admin', 'manager', 'inventory_manager', 'chef'), inventoryController.getAllInventory);
router.post('/', protect, restrictTo('admin', 'manager', 'inventory_manager'), inventoryController.createInventoryItem);
router.get('/:id', protect, restrictTo('admin', 'manager', 'inventory_manager', 'chef'), inventoryController.getInventoryById);
router.put('/:id', protect, restrictTo('admin', 'manager', 'inventory_manager'), updateInventoryValidation, inventoryController.updateInventoryItem);
router.delete('/:id', protect, restrictTo('admin', 'manager'), inventoryController.deleteInventoryItem);
router.post('/:id/movement', protect, restrictTo('admin', 'manager', 'inventory_manager'), inventoryController.addStockMovement);

module.exports = router;

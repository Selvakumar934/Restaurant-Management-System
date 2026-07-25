const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/stats', protect, restrictTo('admin', 'manager'), staffController.getStaffStats);
router.get('/attendance', protect, restrictTo('admin', 'manager'), staffController.getStaffAttendance);

router.get('/', protect, restrictTo('admin', 'manager'), staffController.getAllStaff);
router.post('/', protect, restrictTo('admin', 'manager'), staffController.createStaff);
router.get('/:id', protect, restrictTo('admin', 'manager'), staffController.getStaffById);
router.put('/:id', protect, restrictTo('admin', 'manager'), staffController.updateStaff);
router.delete('/:id', protect, restrictTo('admin'), staffController.deleteStaff);
router.post('/:id/attendance', protect, restrictTo('admin', 'manager'), staffController.markAttendance);

module.exports = router;

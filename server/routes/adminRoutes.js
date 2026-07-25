const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);
router.use(restrictTo('admin'));

router.get('/dashboard', adminController.getAdminDashboard);
router.get('/system-logs', adminController.getSystemLogs);
router.get('/system-stats', adminController.getSystemStats);
router.get('/role-distribution', adminController.getRoleDistribution);
router.get('/activity-log', adminController.getActivityLog);

module.exports = router;

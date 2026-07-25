const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/stats', feedbackController.getFeedbackStats);

router.get('/', protect, feedbackController.getAllFeedback);
router.post('/', protect, feedbackController.createFeedback);
router.get('/:id', protect, feedbackController.getFeedbackById);
router.post('/:id/respond', protect, restrictTo('admin', 'manager'), feedbackController.respondToFeedback);
router.patch('/:id/status', protect, restrictTo('admin', 'manager'), feedbackController.updateFeedbackStatus);

module.exports = router;

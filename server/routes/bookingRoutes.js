const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { protect, restrictTo } = require('../middleware/auth');
const { createBookingValidation } = require('../middleware/validation');

router.get('/availability', bookingController.checkAvailability);
router.get('/today', protect, restrictTo('admin', 'manager', 'host'), bookingController.getTodayBookings);

router.get('/', protect, bookingController.getAllBookings);
router.post('/', protect, createBookingValidation, bookingController.createBooking);
router.get('/:id', protect, bookingController.getBookingById);
router.patch('/:id/status', protect, restrictTo('admin', 'manager', 'host'), bookingController.updateBookingStatus);
router.post('/:id/cancel', protect, bookingController.cancelBooking);

module.exports = router;

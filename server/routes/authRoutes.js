const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect, restrictTo } = require('../middleware/auth');
const { registerValidation, loginValidation } = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimiter');

// Public routes
router.post('/register', authLimiter, registerValidation, authController.register);
router.post('/login', authLimiter, loginValidation, authController.login);
router.post('/logout', authController.logout);
router.post('/refresh-token', authController.refreshToken);
router.post('/forgot-password', authLimiter, authController.forgotPassword);
router.patch('/reset-password/:token', authController.resetPassword);
router.get('/verify-email/:token', authController.verifyEmail);

// Protected routes
router.get('/profile', protect, authController.getProfile);
router.patch('/profile', protect, authController.updateProfile);
router.patch('/update-password', protect, authController.updatePassword);

// Admin routes
router.get('/users', protect, restrictTo('admin', 'manager'), authController.getAllUsers);
router.get('/users/:id', protect, restrictTo('admin', 'manager'), authController.getUserById);
router.patch('/users/:id', protect, restrictTo('admin'), authController.updateUser);
router.delete('/users/:id', protect, restrictTo('admin'), authController.deleteUser);

module.exports = router;

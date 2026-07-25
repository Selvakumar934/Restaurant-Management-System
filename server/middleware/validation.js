const { body, param, query, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['admin', 'manager', 'cashier', 'chef', 'kitchen_staff', 'waiter', 'inventory_manager', 'customer']).withMessage('Invalid role'),
  validate,
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

const createMenuValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('category').isMongoId().withMessage('Invalid category ID'),
  body('description').optional().isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  validate,
];

const createOrderValidation = [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.menuItem').isMongoId().withMessage('Invalid menu item ID'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('table').optional().isMongoId().withMessage('Invalid table ID'),
  body('orderType').optional().isIn(['dine-in', 'takeaway', 'delivery']).withMessage('Invalid order type'),
  validate,
];

const createBookingValidation = [
  body('table').isMongoId().withMessage('Invalid table ID'),
  body('bookingDate').isISO8601().withMessage('Please provide a valid date'),
  body('bookingTime').matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Please provide a valid time (HH:MM)'),
  body('numberOfGuests').isInt({ min: 1, max: 50 }).withMessage('Number of guests must be between 1 and 50'),
  validate,
];

const updateInventoryValidation = [
  body('quantity').optional().isFloat({ min: 0 }).withMessage('Quantity must be non-negative'),
  body('unitPrice').optional().isFloat({ min: 0 }).withMessage('Unit price must be non-negative'),
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  validate,
];

const mongoIdParam = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  validate,
];

const paginationQuery = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  validate,
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  createMenuValidation,
  createOrderValidation,
  createBookingValidation,
  updateInventoryValidation,
  mongoIdParam,
  paginationQuery,
};

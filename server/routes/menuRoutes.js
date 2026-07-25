const express = require('express');
const router = express.Router();
const Menu = require('../models/Menu');
const Category = require('../models/Category');
const ApiResponse = require('../utils/apiResponse');
const { protect, restrictTo } = require('../middleware/auth');
const { createMenuValidation, mongoIdParam } = require('../middleware/validation');
const { uploadSingle } = require('../middleware/upload');

// Public routes
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, isAvailable, isFeatured, isVegetarian, search, sortBy = 'name', sortOrder = 'asc' } = req.query;
    const query = { isActive: true };

    if (category) query.category = category;
    if (isAvailable !== undefined) query.isAvailable = isAvailable === 'true';
    if (isFeatured !== undefined) query.isFeatured = isFeatured === 'true';
    if (isVegetarian !== undefined) query.isVegetarian = isVegetarian === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const menuItems = await Menu.find(query)
      .populate('category', 'name icon')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Menu.countDocuments(query);

    return ApiResponse.paginated(res, { menuItems }, total, page, limit);
  } catch (error) {
    next(error);
  }
});

router.get('/featured', async (req, res, next) => {
  try {
    const items = await Menu.find({ isFeatured: true, isAvailable: true, isActive: true })
      .populate('category', 'name')
      .limit(10);
    return ApiResponse.success(res, { menuItems: items });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', mongoIdParam, async (req, res, next) => {
  try {
    const menuItem = await Menu.findById(req.params.id).populate('category', 'name');
    if (!menuItem) {
      return ApiResponse.error(res, 'Menu item not found', 404);
    }
    return ApiResponse.success(res, { menuItem });
  } catch (error) {
    next(error);
  }
});

// Protected routes
router.post('/', protect, restrictTo('admin', 'manager'), createMenuValidation, async (req, res, next) => {
  try {
    const menuItem = await Menu.create(req.body);
    return ApiResponse.created(res, { menuItem }, 'Menu item created');
  } catch (error) {
    next(error);
  }
});

router.put('/:id', protect, restrictTo('admin', 'manager'), mongoIdParam, async (req, res, next) => {
  try {
    const menuItem = await Menu.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!menuItem) {
      return ApiResponse.error(res, 'Menu item not found', 404);
    }
    return ApiResponse.success(res, { menuItem }, 'Menu item updated');
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, restrictTo('admin', 'manager'), mongoIdParam, async (req, res, next) => {
  try {
    const menuItem = await Menu.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!menuItem) {
      return ApiResponse.error(res, 'Menu item not found', 404);
    }
    return ApiResponse.success(res, null, 'Menu item deleted');
  } catch (error) {
    next(error);
  }
});

router.post('/upload-image/:id', protect, restrictTo('admin', 'manager'), uploadSingle('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return ApiResponse.error(res, 'No image file provided', 400);
    }
    const menuItem = await Menu.findByIdAndUpdate(
      req.params.id,
      { image: `/uploads/${req.file.filename}` },
      { new: true }
    );
    return ApiResponse.success(res, { menuItem }, 'Image uploaded');
  } catch (error) {
    next(error);
  }
});

// Category routes
router.get('/categories/all', async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort('displayOrder');
    return ApiResponse.success(res, { categories });
  } catch (error) {
    next(error);
  }
});

router.post('/categories', protect, restrictTo('admin', 'manager'), async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    return ApiResponse.created(res, { category }, 'Category created');
  } catch (error) {
    next(error);
  }
});

router.put('/categories/:id', protect, restrictTo('admin', 'manager'), async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return ApiResponse.success(res, { category }, 'Category updated');
  } catch (error) {
    next(error);
  }
});

router.delete('/categories/:id', protect, restrictTo('admin', 'manager'), async (req, res, next) => {
  try {
    await Category.findByIdAndUpdate(req.params.id, { isActive: false });
    return ApiResponse.success(res, null, 'Category deleted');
  } catch (error) {
    next(error);
  }
});

module.exports = router;

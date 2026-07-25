const express = require('express');
const router = express.Router();
const Table = require('../models/Table');
const ApiResponse = require('../utils/apiResponse');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/', async (req, res, next) => {
  try {
    const { status, section, capacity } = req.query;
    const query = { isActive: true };

    if (status) query.status = status;
    if (section) query.section = section;
    if (capacity) query.capacity = { $gte: parseInt(capacity) };

    const tables = await Table.find(query).sort('tableNumber');
    return ApiResponse.success(res, { tables });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) return ApiResponse.error(res, 'Table not found', 404);
    return ApiResponse.success(res, { table });
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, restrictTo('admin', 'manager', 'host'), async (req, res, next) => {
  try {
    const table = await Table.create(req.body);
    return ApiResponse.created(res, { table }, 'Table created');
  } catch (error) {
    next(error);
  }
});

router.put('/:id', protect, restrictTo('admin', 'manager', 'host'), async (req, res, next) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!table) return ApiResponse.error(res, 'Table not found', 404);
    return ApiResponse.success(res, { table }, 'Table updated');
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, restrictTo('admin', 'manager'), async (req, res, next) => {
  try {
    await Table.findByIdAndUpdate(req.params.id, { isActive: false });
    return ApiResponse.success(res, null, 'Table deleted');
  } catch (error) {
    next(error);
  }
});

module.exports = router;

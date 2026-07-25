const Inventory = require('../models/Inventory');
const ApiResponse = require('../utils/apiResponse');
const { emitInventoryAlert } = require('../services/socketService');

exports.createInventoryItem = async (req, res, next) => {
  try {
    const { name, sku, category, description, unit, quantity, minimumStock, maximumStock, reorderPoint, unitPrice, supplier, location, expiryDate } = req.body;

    const existingItem = await Inventory.findOne({ sku });
    if (existingItem) {
      return ApiResponse.error(res, 'Item with this SKU already exists', 400);
    }

    const item = await Inventory.create({
      name, sku, category, description, unit, quantity, minimumStock, maximumStock,
      reorderPoint, unitPrice, supplier, location, expiryDate,
      status: quantity <= 0 ? 'out-of-stock' : quantity <= minimumStock ? 'low-stock' : 'in-stock',
    });

    return ApiResponse.created(res, { item }, 'Inventory item created');
  } catch (error) {
    next(error);
  }
};

exports.getAllInventory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, status, search, lowStock } = req.query;
    const query = {};

    if (category) query.category = category;
    if (status) query.status = status;
    if (lowStock === 'true') {
      query.$expr = { $lte: ['$quantity', '$minimumStock'] };
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      ];
    }

    const items = await Inventory.find(query)
      .populate('supplier', 'name phone email')
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Inventory.countDocuments(query);

    const lowStockItems = await Inventory.countDocuments({
      $expr: { $lte: ['$quantity', '$minimumStock'] },
      isActive: true,
    });

    return ApiResponse.paginated(res, { items, lowStockItems }, total, page, limit);
  } catch (error) {
    next(error);
  }
};

exports.getInventoryById = async (req, res, next) => {
  try {
    const item = await Inventory.findById(req.params.id).populate('supplier', 'name phone email');
    if (!item) {
      return ApiResponse.error(res, 'Inventory item not found', 404);
    }
    return ApiResponse.success(res, { item });
  } catch (error) {
    next(error);
  }
};

exports.updateInventoryItem = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'description', 'category', 'unit', 'quantity', 'minimumStock', 'maximumStock', 'reorderPoint', 'reorderQuantity', 'unitPrice', 'supplier', 'location', 'expiryDate', 'batchNumber'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if (updates.quantity !== undefined) {
      updates.status = updates.quantity <= 0 ? 'out-of-stock' : updates.quantity <= (req.body.minimumStock || 0) ? 'low-stock' : 'in-stock';
    }

    const item = await Inventory.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });

    if (!item) {
      return ApiResponse.error(res, 'Inventory item not found', 404);
    }

    if (item.status === 'low-stock' || item.status === 'out-of-stock') {
      emitInventoryAlert({ item, type: 'low_stock_alert' });
    }

    return ApiResponse.success(res, { item }, 'Inventory item updated');
  } catch (error) {
    next(error);
  }
};

exports.deleteInventoryItem = async (req, res, next) => {
  try {
    const item = await Inventory.findByIdAndUpdate(req.params.id, { isActive: false, status: 'discontinued' }, { new: true });
    if (!item) {
      return ApiResponse.error(res, 'Inventory item not found', 404);
    }
    return ApiResponse.success(res, null, 'Inventory item deleted');
  } catch (error) {
    next(error);
  }
};

exports.addStockMovement = async (req, res, next) => {
  try {
    const { type, quantity, reference, notes } = req.body;
    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return ApiResponse.error(res, 'Inventory item not found', 404);
    }

    const movement = {
      type,
      quantity: Math.abs(quantity),
      date: new Date(),
      reference,
      notes,
      performedBy: req.user._id,
    };

    if (type === 'received' || type === 'returned') {
      item.quantity += Math.abs(quantity);
      item.lastRestocked = Date.now();
    } else if (type === 'used' || type === 'wasted') {
      item.quantity -= Math.abs(quantity);
    }

    item.quantity = Math.max(0, item.quantity);
    item.status = item.quantity <= 0 ? 'out-of-stock' : item.quantity <= item.minimumStock ? 'low-stock' : 'in-stock';
    item.stockMovements.push(movement);
    await item.save();

    if (item.status === 'low-stock' || item.status === 'out-of-stock') {
      emitInventoryAlert({ item, type: 'stock_movement_alert' });
    }

    return ApiResponse.success(res, { item }, 'Stock movement recorded');
  } catch (error) {
    next(error);
  }
};

exports.getLowStockItems = async (req, res, next) => {
  try {
    const items = await Inventory.find({
      $expr: { $lte: ['$quantity', '$minimumStock'] },
      isActive: true,
    })
      .populate('supplier', 'name phone email')
      .sort({ quantity: 1 });

    return ApiResponse.success(res, { items, count: items.length });
  } catch (error) {
    next(error);
  }
};

exports.getInventoryStats = async (req, res, next) => {
  try {
    const stats = {
      totalItems: await Inventory.countDocuments({ isActive: true }),
      inStock: await Inventory.countDocuments({ status: 'in-stock', isActive: true }),
      lowStock: await Inventory.countDocuments({ status: 'low-stock', isActive: true }),
      outOfStock: await Inventory.countDocuments({ status: 'out-of-stock', isActive: true }),
      expired: await Inventory.countDocuments({ status: 'expired', isActive: true }),
      totalValue: await Inventory.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: null, total: { $sum: { $multiply: ['$quantity', '$unitPrice'] } } } },
      ]),
    };

    return ApiResponse.success(res, { stats });
  } catch (error) {
    next(error);
  }
};

const KitchenOrder = require('../models/KitchenOrder');
const Order = require('../models/Order');
const ApiResponse = require('../utils/apiResponse');
const { emitKitchenUpdate, emitOrderUpdate } = require('../services/socketService');

exports.getKitchenOrders = async (req, res, next) => {
  try {
    const { status, priority, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;

    const kitchenOrders = await KitchenOrder.find(query)
      .populate('items.menuItem', 'name price image preparationTime')
      .populate('items.assignedTo', 'name')
      .populate('acceptedBy', 'name')
      .sort({ priority: -1, createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await KitchenOrder.countDocuments(query);

    const stats = {
      pending: await KitchenOrder.countDocuments({ status: 'pending' }),
      preparing: await KitchenOrder.countDocuments({ status: 'preparing' }),
      completed: await KitchenOrder.countDocuments({ status: 'completed' }),
    };

    return ApiResponse.paginated(res, { kitchenOrders, stats }, total, page, limit);
  } catch (error) {
    next(error);
  }
};

exports.getKitchenOrderById = async (req, res, next) => {
  try {
    const kitchenOrder = await KitchenOrder.findById(req.params.id)
      .populate('items.menuItem', 'name price image preparationTime')
      .populate('order', 'orderNumber orderType notes')
      .populate('items.assignedTo', 'name')
      .populate('acceptedBy', 'name');

    if (!kitchenOrder) {
      return ApiResponse.error(res, 'Kitchen order not found', 404);
    }

    return ApiResponse.success(res, { kitchenOrder });
  } catch (error) {
    next(error);
  }
};

exports.acceptKitchenOrder = async (req, res, next) => {
  try {
    const kitchenOrder = await KitchenOrder.findById(req.params.id);

    if (!kitchenOrder) {
      return ApiResponse.error(res, 'Kitchen order not found', 404);
    }

    if (kitchenOrder.status !== 'pending') {
      return ApiResponse.error(res, 'Order has already been accepted', 400);
    }

    kitchenOrder.status = 'accepted';
    kitchenOrder.acceptedBy = req.user._id;
    kitchenOrder.startedAt = Date.now();
    await kitchenOrder.save();

    await Order.findByIdAndUpdate(kitchenOrder.order, { status: 'preparing' });

    emitKitchenUpdate({ kitchenOrder, type: 'order_accepted' });

    return ApiResponse.success(res, { kitchenOrder }, 'Kitchen order accepted');
  } catch (error) {
    next(error);
  }
};

exports.updateItemStatus = async (req, res, next) => {
  try {
    const { itemId, status } = req.body;
    const kitchenOrder = await KitchenOrder.findById(req.params.id);

    if (!kitchenOrder) {
      return ApiResponse.error(res, 'Kitchen order not found', 404);
    }

    const item = kitchenOrder.items.id(itemId);
    if (!item) {
      return ApiResponse.error(res, 'Item not found in kitchen order', 404);
    }

    const validTransitions = {
      pending: ['accepted', 'preparing', 'cancelled'],
      accepted: ['preparing', 'cancelled'],
      preparing: ['completed', 'cancelled'],
      completed: [],
      cancelled: [],
    };

    if (!validTransitions[item.status].includes(status)) {
      return ApiResponse.error(res, `Cannot transition item from ${item.status} to ${status}`, 400);
    }

    item.status = status;
    if (status === 'preparing') item.startedAt = Date.now();
    if (status === 'completed') item.completedAt = Date.now();
    if (status === 'accepted') item.assignedTo = req.user._id;

    await kitchenOrder.save();

    const allItemsCompleted = kitchenOrder.items.every((i) => i.status === 'completed');
    const allItemsCancelled = kitchenOrder.items.every((i) => i.status === 'cancelled');

    if (allItemsCompleted) {
      kitchenOrder.status = 'completed';
      kitchenOrder.completedAt = Date.now();
      await kitchenOrder.save();
      await Order.findByIdAndUpdate(kitchenOrder.order, { status: 'ready' });
    } else if (allItemsCancelled) {
      kitchenOrder.status = 'cancelled';
      await kitchenOrder.save();
    } else {
      kitchenOrder.status = 'preparing';
      await kitchenOrder.save();
    }

    emitKitchenUpdate({ kitchenOrder, type: 'item_status_updated' });

    return ApiResponse.success(res, { kitchenOrder }, 'Item status updated');
  } catch (error) {
    next(error);
  }
};

exports.completeKitchenOrder = async (req, res, next) => {
  try {
    const kitchenOrder = await KitchenOrder.findById(req.params.id);

    if (!kitchenOrder) {
      return ApiResponse.error(res, 'Kitchen order not found', 404);
    }

    kitchenOrder.items.forEach((item) => {
      if (item.status !== 'cancelled') {
        item.status = 'completed';
        item.completedAt = Date.now();
      }
    });

    kitchenOrder.status = 'completed';
    kitchenOrder.completedAt = Date.now();
    await kitchenOrder.save();

    await Order.findByIdAndUpdate(kitchenOrder.order, { status: 'ready' });

    emitKitchenUpdate({ kitchenOrder, type: 'order_completed' });
    emitOrderUpdate(kitchenOrder.order, { kitchenOrder, status: 'completed' });

    return ApiResponse.success(res, { kitchenOrder }, 'Kitchen order completed');
  } catch (error) {
    next(error);
  }
};

exports.getPendingOrders = async (req, res, next) => {
  try {
    const pendingOrders = await KitchenOrder.find({ status: { $in: ['pending', 'accepted', 'preparing'] } })
      .populate('items.menuItem', 'name preparationTime')
      .sort({ priority: -1, createdAt: 1 });

    return ApiResponse.success(res, { kitchenOrders: pendingOrders });
  } catch (error) {
    next(error);
  }
};

exports.getKitchenStats = async (req, res, next) => {
  try {
    const stats = {
      pending: await KitchenOrder.countDocuments({ status: 'pending' }),
      accepted: await KitchenOrder.countDocuments({ status: 'accepted' }),
      preparing: await KitchenOrder.countDocuments({ status: 'preparing' }),
      completed: await KitchenOrder.countDocuments({ status: 'completed' }),
      cancelled: await KitchenOrder.countDocuments({ status: 'cancelled' }),
      total: await KitchenOrder.countDocuments(),
    };

    return ApiResponse.success(res, { stats });
  } catch (error) {
    next(error);
  }
};

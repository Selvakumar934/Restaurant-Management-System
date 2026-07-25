const Order = require('../models/Order');
const KitchenOrder = require('../models/KitchenOrder');
const Menu = require('../models/Menu');
const Table = require('../models/Table');
const ApiResponse = require('../utils/apiResponse');
const { generateOrderNumber, calculateOrderTotals } = require('../utils/helpers');
const { emitOrderUpdate, emitKitchenUpdate, emitTableUpdate } = require('../services/socketService');
const logger = require('../config/logger');

exports.createOrder = async (req, res, next) => {
  try {
    const { items, table, orderType = 'dine-in', notes } = req.body;

    const menuItems = await Menu.find({
      _id: { $in: items.map((item) => item.menuItem) },
      isAvailable: true,
    });

    if (menuItems.length !== items.length) {
      return ApiResponse.error(res, 'Some menu items are not available', 400);
    }

    const orderItems = items.map((item) => {
      const menuItem = menuItems.find((m) => m._id.toString() === item.menuItem);
      return {
        menuItem: item.menuItem,
        name: menuItem.name,
        quantity: item.quantity,
        price: menuItem.price,
        discount: item.discount || 0,
        specialInstructions: item.specialInstructions || '',
        modifiers: item.modifiers || [],
      };
    });

    const totals = calculateOrderTotals(orderItems);

    const orderNumber = generateOrderNumber();

    const order = await Order.create({
      orderNumber,
      customer: req.user.role === 'customer' ? req.user._id : undefined,
      table,
      items: orderItems,
      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
      orderType,
      notes,
    });

    if (table) {
      await Table.findByIdAndUpdate(table, {
        status: 'occupied',
        currentOrder: order._id,
      });

      const updatedTable = await Table.findById(table);
      emitTableUpdate(table, { status: 'occupied', table: updatedTable });
    }

    const kitchenOrder = await KitchenOrder.create({
      order: order._id,
      orderNumber: order.orderNumber,
      tableNumber: table ? (await Table.findById(table)).tableNumber : 'Takeaway',
      items: orderItems.map((item) => ({
        menuItem: item.menuItem,
        name: item.name,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions,
        priority: 'medium',
      })),
    });

    emitOrderUpdate(order._id, { order, kitchenOrder });
    emitKitchenUpdate({ kitchenOrder, type: 'new_order' });

    return ApiResponse.created(res, { order, kitchenOrder }, 'Order created successfully');
  } catch (error) {
    next(error);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, orderType, paymentStatus, startDate, endDate } = req.query;
    const query = {};

    if (status) query.status = status;
    if (orderType) query.orderType = orderType;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (startDate && endDate) {
      query.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }

    const orders = await Order.find(query)
      .populate('customer', 'name email')
      .populate('table', 'tableNumber section')
      .populate('items.menuItem', 'name price image')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    return ApiResponse.paginated(res, { orders }, total, page, limit);
  } catch (error) {
    next(error);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('table', 'tableNumber section')
      .populate('items.menuItem', 'name price image')
      .populate('servedBy', 'name')
      .populate('preparedBy', 'name');

    if (!order) {
      return ApiResponse.error(res, 'Order not found', 404);
    }

    return ApiResponse.success(res, { order });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return ApiResponse.error(res, 'Order not found', 404);
    }

    const validTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['preparing', 'cancelled'],
      preparing: ['ready', 'cancelled'],
      ready: ['served', 'cancelled'],
      served: ['completed'],
      completed: [],
      cancelled: [],
      refunded: [],
    };

    if (!validTransitions[order.status].includes(status)) {
      return ApiResponse.error(res, `Cannot transition from ${order.status} to ${status}`, 400);
    }

    if (status === 'completed') {
      order.completedAt = Date.now();
    }
    if (status === 'cancelled') {
      order.cancelledAt = Date.now();
      order.cancellationReason = req.body.reason;
    }
    if (status === 'served') {
      order.servedBy = req.user._id;
    }
    if (status === 'preparing') {
      order.preparedBy = req.user._id;
    }

    order.status = status;
    await order.save();

    if (status === 'completed' && order.table) {
      await Table.findByIdAndUpdate(order.table, {
        status: 'available',
        currentOrder: null,
      });
      emitTableUpdate(order.table, { status: 'available' });
    }

    emitOrderUpdate(order._id, { order, status });

    return ApiResponse.success(res, { order }, 'Order status updated');
  } catch (error) {
    next(error);
  }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return ApiResponse.error(res, 'Order not found', 404);
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      return ApiResponse.error(res, 'Order cannot be cancelled at this stage', 400);
    }

    order.status = 'cancelled';
    order.cancelledAt = Date.now();
    order.cancellationReason = reason || 'Cancelled by user';
    await order.save();

    if (order.table) {
      await Table.findByIdAndUpdate(order.table, {
        status: 'available',
        currentOrder: null,
      });
      emitTableUpdate(order.table, { status: 'available' });
    }

    await KitchenOrder.findOneAndUpdate({ order: order._id }, { status: 'cancelled' });

    emitOrderUpdate(order._id, { order, status: 'cancelled' });

    return ApiResponse.success(res, { order }, 'Order cancelled successfully');
  } catch (error) {
    next(error);
  }
};

exports.getOrderByNumber = async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber })
      .populate('customer', 'name email')
      .populate('table', 'tableNumber')
      .populate('items.menuItem', 'name price image');
    
    if (!order) {
      return ApiResponse.error(res, 'Order not found', 404);
    }
    return ApiResponse.success(res, { order });
  } catch (error) {
    next(error);
  }
};

exports.getOrdersByCustomer = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const customerId = req.params.customerId || req.user._id;

    const orders = await Order.find({ customer: customerId })
      .populate('items.menuItem', 'name price image')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments({ customer: customerId });

    return ApiResponse.paginated(res, { orders }, total, page, limit);
  } catch (error) {
    next(error);
  }
};

exports.getTodayOrders = async (req, res, next) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const orders = await Order.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate('table', 'tableNumber')
      .sort('-createdAt');

    const stats = {
      total: orders.length,
      completed: orders.filter((o) => o.status === 'completed').length,
      pending: orders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length,
      preparing: orders.filter((o) => o.status === 'preparing').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length,
      totalRevenue: orders
        .filter((o) => o.status === 'completed' || o.status === 'served')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    };

    return ApiResponse.success(res, { orders, stats });
  } catch (error) {
    next(error);
  }
};

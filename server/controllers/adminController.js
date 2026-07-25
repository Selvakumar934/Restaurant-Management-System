const User = require('../models/User');
const Staff = require('../models/Staff');
const Order = require('../models/Order');
const Booking = require('../models/Booking');
const Feedback = require('../models/Feedback');
const ApiResponse = require('../utils/apiResponse');

exports.getAdminDashboard = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalUsers,
      totalStaff,
      totalOrders,
      totalRevenue,
      todayOrders,
      todayRevenue,
      pendingOrders,
      recentOrders,
      topMenuItems,
      recentFeedbacks,
      recentBookings,
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Staff.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $in: ['completed', 'served'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.aggregate([
        { $match: { createdAt: { $gte: today }, status: { $in: ['completed', 'served'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'preparing'] } }),
      Order.find()
        .populate('customer', 'name')
        .populate('table', 'tableNumber')
        .sort('-createdAt')
        .limit(10),
      Order.aggregate([
        { $match: { status: { $in: ['completed', 'served'] } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.name', count: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Feedback.find()
        .populate('customer', 'name')
        .sort('-createdAt')
        .limit(5),
      Booking.find({ bookingDate: { $gte: today }, status: { $in: ['pending', 'confirmed'] } })
        .populate('customer', 'name')
        .populate('table', 'tableNumber')
        .sort('bookingTime')
        .limit(5),
    ]);

    return ApiResponse.success(res, {
      stats: {
        totalUsers,
        totalStaff,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        todayOrders,
        todayRevenue: todayRevenue[0]?.total || 0,
        pendingOrders,
      },
      recentOrders,
      topMenuItems,
      recentFeedbacks,
      recentBookings,
    });
  } catch (error) {
    next(error);
  }
};

exports.getSystemLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, level } = req.query;
    const fs = require('fs');
    const path = require('path');

    const logPath = path.join(__dirname, '../logs/combined.log');
    if (!fs.existsSync(logPath)) {
      return ApiResponse.success(res, { logs: [] });
    }

    const logs = fs.readFileSync(logPath, 'utf-8')
      .split('\n')
      .filter(Boolean)
      .reverse();

    const filteredLogs = level ? logs.filter((log) => log.includes(level)) : logs;
    const paginatedLogs = filteredLogs.slice((page - 1) * limit, page * limit);

    return ApiResponse.paginated(res, { logs: paginatedLogs }, filteredLogs.length, page, limit);
  } catch (error) {
    next(error);
  }
};

exports.getSystemStats = async (req, res, next) => {
  try {
    const stats = {
      users: {
        total: await User.countDocuments(),
        active: await User.countDocuments({ isActive: true }),
        customers: await User.countDocuments({ role: 'customer' }),
        staff: await User.countDocuments({ role: { $nin: ['customer'] } }),
        verified: await User.countDocuments({ isVerified: true }),
      },
      orders: {
        total: await Order.countDocuments(),
        completed: await Order.countDocuments({ status: 'completed' }),
        cancelled: await Order.countDocuments({ status: 'cancelled' }),
        averageValue: await Order.aggregate([
          { $match: { status: { $in: ['completed', 'served'] } } },
          { $group: { _id: null, avg: { $avg: '$totalAmount' } } },
        ]),
      },
      feedback: {
        total: await Feedback.countDocuments(),
        averageRating: await Feedback.aggregate([
          { $group: { _id: null, avg: { $avg: '$rating' } } },
        ]),
      },
    };

    return ApiResponse.success(res, { stats });
  } catch (error) {
    next(error);
  }
};

exports.getRoleDistribution = async (req, res, next) => {
  try {
    const distribution = await User.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$role', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    return ApiResponse.success(res, { distribution });
  } catch (error) {
    next(error);
  }
};

exports.getActivityLog = async (req, res, next) => {
  try {
    const { days = 7 } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - parseInt(days));

    const activity = {
      orders: await Order.countDocuments({ createdAt: { $gte: since } }),
      bookings: await Booking.countDocuments({ createdAt: { $gte: since } }),
      feedbacks: await Feedback.countDocuments({ createdAt: { $gte: since } }),
      newUsers: await User.countDocuments({ createdAt: { $gte: since } }),
    };

    return ApiResponse.success(res, { activity, period: { days: parseInt(days), since } });
  } catch (error) {
    next(error);
  }
};

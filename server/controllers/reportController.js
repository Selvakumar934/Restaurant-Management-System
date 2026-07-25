const Order = require('../models/Order');
const Billing = require('../models/Billing');
const Inventory = require('../models/Inventory');
const Feedback = require('../models/Feedback');
const Staff = require('../models/Staff');
const Booking = require('../models/Booking');
const ApiResponse = require('../utils/apiResponse');

exports.getSalesReport = async (req, res, next) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;

    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(new Date().getDate() - 30));
    const end = endDate ? new Date(endDate) : new Date();

    const formatGroup = {
      day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
      week: { $week: '$createdAt' },
      month: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
      year: { $dateToString: { format: '%Y', date: '$createdAt' } },
    };

    const salesData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $in: ['completed', 'served'] },
        },
      },
      {
        $group: {
          _id: formatGroup[groupBy] || formatGroup.day,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          averageOrderValue: { $avg: '$totalAmount' },
          subtotal: { $sum: '$subtotal' },
          taxAmount: { $sum: '$taxAmount' },
          discountAmount: { $sum: '$discountAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const totalStats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $in: ['completed', 'served'] },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalOrders: { $sum: 1 },
          averageOrderValue: { $avg: '$totalAmount' },
        },
      },
    ]);

    return ApiResponse.success(res, {
      salesData,
      summary: totalStats[0] || { totalRevenue: 0, totalOrders: 0, averageOrderValue: 0 },
      period: { start, end },
    });
  } catch (error) {
    next(error);
  }
};

exports.getInventoryReport = async (req, res, next) => {
  try {
    const inventoryData = await Inventory.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          totalItems: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalValue: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
          lowStockCount: {
            $sum: { $cond: [{ $lte: ['$quantity', '$minimumStock'] }, 1, 0] },
          },
          outOfStockCount: {
            $sum: { $cond: [{ $eq: ['$quantity', 0] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const topSuppliers = await Inventory.aggregate([
      { $match: { isActive: true, supplier: { $ne: null } } },
      {
        $group: {
          _id: '$supplier',
          totalItems: { $sum: 1 },
          totalValue: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
        },
      },
      { $sort: { totalValue: -1 } },
      { $limit: 10 },
    ]);

    return ApiResponse.success(res, { inventoryData, topSuppliers });
  } catch (error) {
    next(error);
  }
};

exports.getStaffReport = async (req, res, next) => {
  try {
    const staffReport = await Staff.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$department',
          totalStaff: { $sum: 1 },
          averageSalary: { $avg: '$salary' },
          totalSalary: { $sum: '$salary' },
          averagePerformance: { $avg: '$performanceRating' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const attendanceSummary = await Staff.aggregate([
      { $unwind: '$attendance' },
      {
        $group: {
          _id: '$attendance.status',
          count: { $sum: 1 },
        },
      },
    ]);

    return ApiResponse.success(res, { staffReport, attendanceSummary });
  } catch (error) {
    next(error);
  }
};

exports.getCustomerReport = async (req, res, next) => {
  try {
    const customerReport = await Order.aggregate([
      {
        $match: {
          customer: { $ne: null },
          status: { $in: ['completed', 'served'] },
        },
      },
      {
        $group: {
          _id: '$customer',
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' },
          averageOrderValue: { $avg: '$totalAmount' },
          lastOrder: { $max: '$createdAt' },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 20 },
    ]);

    const feedbackStats = await Feedback.aggregate([
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalFeedbacks: { $sum: 1 },
        },
      },
    ]);

    return ApiResponse.success(res, { customerReport, feedbackStats: feedbackStats[0] });
  } catch (error) {
    next(error);
  }
};

exports.getBookingReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(new Date().getDate() - 30));
    const end = endDate ? new Date(endDate) : new Date();

    const bookingReport = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalGuests: { $sum: '$numberOfGuests' },
        },
      },
    ]);

    const popularTimes = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $ne: 'cancelled' },
        },
      },
      {
        $group: {
          _id: '$bookingTime',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    return ApiResponse.success(res, { bookingReport, popularTimes });
  } catch (error) {
    next(error);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      todayOrders,
      todayRevenue,
      monthlyRevenue,
      totalCustomers,
      totalStaff,
      pendingOrders,
      lowStockItems,
      todayBookings,
    ] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.aggregate([
        { $match: { createdAt: { $gte: today }, status: { $in: ['completed', 'served'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: thisMonth }, status: { $in: ['completed', 'served'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      require('../models/Customer').countDocuments(),
      Staff.countDocuments({ isActive: true }),
      Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'preparing'] } }),
      Inventory.countDocuments({ $expr: { $lte: ['$quantity', '$minimumStock'] }, isActive: true }),
      Booking.countDocuments({ bookingDate: { $gte: today }, status: { $in: ['pending', 'confirmed'] } }),
    ]);

    return ApiResponse.success(res, {
      todayOrders,
      todayRevenue: todayRevenue[0]?.total || 0,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      totalCustomers,
      totalStaff,
      pendingOrders,
      lowStockItems,
      todayBookings,
    });
  } catch (error) {
    next(error);
  }
};

exports.getOrderTypeReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(new Date().getDate() - 30));
    const end = endDate ? new Date(endDate) : new Date();

    const report = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $in: ['completed', 'served'] },
        },
      },
      {
        $group: {
          _id: '$orderType',
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
          averageOrderValue: { $avg: '$totalAmount' },
        },
      },
    ]);

    return ApiResponse.success(res, { report });
  } catch (error) {
    next(error);
  }
};

exports.getPaymentMethodReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(new Date().getDate() - 30));
    const end = endDate ? new Date(endDate) : new Date();

    const report = await require('../models/Payment').aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: 'completed',
        },
      },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    return ApiResponse.success(res, { report });
  } catch (error) {
    next(error);
  }
};

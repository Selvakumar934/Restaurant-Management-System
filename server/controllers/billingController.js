const Billing = require('../models/Billing');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const ApiResponse = require('../utils/apiResponse');
const { generateInvoiceNumber } = require('../utils/helpers');
const { sendInvoiceEmail } = require('../services/emailService');

exports.createInvoice = async (req, res, next) => {
  try {
    const { order: orderId, discountAmount = 0, serviceCharge = 0, deliveryCharge = 0, notes } = req.body;

    const order = await Order.findById(orderId).populate('items.menuItem', 'name price taxRate');
    if (!order) {
      return ApiResponse.error(res, 'Order not found', 404);
    }

    const existingInvoice = await Billing.findOne({ order: orderId });
    if (existingInvoice) {
      return ApiResponse.error(res, 'Invoice already exists for this order', 400);
    }

    const invoiceNumber = generateInvoiceNumber();

    const items = order.items.map((item) => ({
      description: item.name,
      quantity: item.quantity,
      unitPrice: item.price,
      total: item.price * item.quantity,
      taxRate: item.menuItem?.taxRate || 0,
    }));

    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const taxAmount = items.reduce((sum, item) => sum + (item.total * item.taxRate) / 100, 0);
    const totalAmount = subtotal + taxAmount + serviceCharge + deliveryCharge - discountAmount;

    const billing = await Billing.create({
      invoiceNumber,
      order: orderId,
      customer: order.customer,
      items,
      subtotal,
      taxAmount,
      discountAmount,
      serviceCharge,
      deliveryCharge,
      totalAmount,
      amountPaid: 0,
      balanceDue: totalAmount,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      notes,
      billingAddress: order.deliveryAddress,
    });

    return ApiResponse.created(res, { billing }, 'Invoice created successfully');
  } catch (error) {
    next(error);
  }
};

exports.getAllInvoices = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, startDate, endDate } = req.query;
    const query = {};

    if (status) query.status = status;
    if (startDate && endDate) {
      query.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }

    const invoices = await Billing.find(query)
      .populate('customer', 'name email')
      .populate('order', 'orderNumber orderType')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Billing.countDocuments(query);

    return ApiResponse.paginated(res, { invoices }, total, page, limit);
  } catch (error) {
    next(error);
  }
};

exports.getInvoiceById = async (req, res, next) => {
  try {
    const billing = await Billing.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('order', 'orderNumber orderType table createdAt');

    if (!billing) {
      return ApiResponse.error(res, 'Invoice not found', 404);
    }

    return ApiResponse.success(res, { billing });
  } catch (error) {
    next(error);
  }
};

exports.processPayment = async (req, res, next) => {
  try {
    const { billingId, amount, paymentMethod, transactionId, notes } = req.body;

    const billing = await Billing.findById(billingId);
    if (!billing) {
      return ApiResponse.error(res, 'Invoice not found', 404);
    }

    if (billing.status === 'paid' || billing.status === 'cancelled') {
      return ApiResponse.error(res, 'Invoice is already ' + billing.status, 400);
    }

    const payment = await Payment.create({
      billing: billingId,
      order: billing.order,
      customer: billing.customer,
      amount,
      paymentMethod,
      status: 'completed',
      transactionId,
      processedBy: req.user._id,
      paidAt: Date.now(),
      notes,
    });

    billing.amountPaid += amount;
    billing.balanceDue = billing.totalAmount - billing.amountPaid;

    if (billing.balanceDue <= 0) {
      billing.status = 'paid';
      billing.paidAt = Date.now();
    } else if (billing.amountPaid > 0) {
      billing.status = 'partial';
    }

    await billing.save();

    await Order.findByIdAndUpdate(billing.order, {
      paymentStatus: billing.status === 'paid' ? 'paid' : 'partial',
      paymentMethod,
    });

    return ApiResponse.success(res, { billing, payment }, 'Payment processed successfully');
  } catch (error) {
    next(error);
  }
};

exports.processRefund = async (req, res, next) => {
  try {
    const { billingId, amount, reason } = req.body;

    const billing = await Billing.findById(billingId);
    if (!billing) {
      return ApiResponse.error(res, 'Invoice not found', 404);
    }

    if (!['paid', 'partial'].includes(billing.status)) {
      return ApiResponse.error(res, 'Invoice cannot be refunded', 400);
    }

    const refundAmount = amount || billing.amountPaid;

    if (refundAmount > billing.amountPaid) {
      return ApiResponse.error(res, 'Refund amount exceeds paid amount', 400);
    }

    const payment = await Payment.create({
      billing: billingId,
      order: billing.order,
      customer: billing.customer,
      amount: -refundAmount,
      paymentMethod: 'other',
      status: 'refunded',
      refundAmount: refundAmount,
      refundReason: reason,
      refundedAt: Date.now(),
      processedBy: req.user._id,
      notes: reason,
    });

    billing.amountPaid -= refundAmount;
    billing.balanceDue = billing.totalAmount - billing.amountPaid;

    if (billing.amountPaid <= 0) {
      billing.status = 'refunded';
    } else {
      billing.status = 'partial';
    }

    await billing.save();

    return ApiResponse.success(res, { billing, payment }, 'Refund processed successfully');
  } catch (error) {
    next(error);
  }
};

exports.getInvoiceByOrder = async (req, res, next) => {
  try {
    const billing = await Billing.findOne({ order: req.params.orderId })
      .populate('customer', 'name email')
      .populate('order', 'orderNumber orderType table createdAt');

    if (!billing) {
      return ApiResponse.error(res, 'Invoice not found for this order', 404);
    }

    return ApiResponse.success(res, { billing });
  } catch (error) {
    next(error);
  }
};

exports.sendInvoiceEmail = async (req, res, next) => {
  try {
    const billing = await Billing.findById(req.params.id).populate('customer', 'name email');
    if (!billing) {
      return ApiResponse.error(res, 'Invoice not found', 404);
    }

    const user = billing.customer;
    await sendInvoiceEmail(user, billing);

    billing.status = 'sent';
    await billing.save();

    return ApiResponse.success(res, null, 'Invoice sent successfully');
  } catch (error) {
    next(error);
  }
};

exports.getBillingStats = async (req, res, next) => {
  try {
    const stats = {
      totalInvoices: await Billing.countDocuments(),
      paid: await Billing.countDocuments({ status: 'paid' }),
      pending: await Billing.countDocuments({ status: { $in: ['draft', 'sent'] } }),
      overdue: await Billing.countDocuments({ status: 'overdue' }),
      totalRevenue: await Billing.aggregate([
        { $match: { status: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    };

    return ApiResponse.success(res, { stats });
  } catch (error) {
    next(error);
  }
};

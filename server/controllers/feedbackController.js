const Feedback = require('../models/Feedback');
const ApiResponse = require('../utils/apiResponse');

exports.createFeedback = async (req, res, next) => {
  try {
    const { order, rating, category, menuItem, title, comment, tags, isPublic } = req.body;

    if (order) {
      const existingFeedback = await Feedback.findOne({ order, customer: req.user._id });
      if (existingFeedback) {
        return ApiResponse.error(res, 'You have already submitted feedback for this order', 400);
      }
    }

    const feedback = await Feedback.create({
      customer: req.user._id,
      order,
      rating,
      category: category || 'overall',
      menuItem,
      title,
      comment,
      tags,
      isPublic: isPublic !== undefined ? isPublic : true,
    });

    if (menuItem) {
      const Menu = require('../models/Menu');
      const stats = await Feedback.aggregate([
        { $match: { menuItem: feedback.menuItem, isPublic: true } },
        { $group: { _id: '$menuItem', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]);
      if (stats.length > 0) {
        await Menu.findByIdAndUpdate(menuItem, {
          rating: Math.round(stats[0].avgRating * 10) / 10,
          totalRatings: stats[0].count,
        });
      }
    }

    return ApiResponse.created(res, { feedback }, 'Feedback submitted successfully');
  } catch (error) {
    next(error);
  }
};

exports.getAllFeedback = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, rating, category, status, menuItem } = req.query;
    const query = {};

    if (rating) query.rating = parseInt(rating);
    if (category) query.category = category;
    if (status) query.status = status;
    if (menuItem) query.menuItem = menuItem;

    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }

    const feedbacks = await Feedback.find(query)
      .populate('customer', 'name email avatar')
      .populate('menuItem', 'name image')
      .populate('order', 'orderNumber')
      .populate('response.respondedBy', 'name')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Feedback.countDocuments(query);

    return ApiResponse.paginated(res, { feedbacks }, total, page, limit);
  } catch (error) {
    next(error);
  }
};

exports.getFeedbackById = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
      .populate('customer', 'name email avatar')
      .populate('menuItem', 'name image')
      .populate('order', 'orderNumber')
      .populate('response.respondedBy', 'name');

    if (!feedback) {
      return ApiResponse.error(res, 'Feedback not found', 404);
    }

    return ApiResponse.success(res, { feedback });
  } catch (error) {
    next(error);
  }
};

exports.respondToFeedback = async (req, res, next) => {
  try {
    const { message, title } = req.body;
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return ApiResponse.error(res, 'Feedback not found', 404);
    }

    feedback.response = {
      title: title || 'Response from Management',
      message,
      respondedBy: req.user._id,
      respondedAt: Date.now(),
    };
    feedback.status = 'responded';
    await feedback.save();

    return ApiResponse.success(res, { feedback }, 'Response submitted');
  } catch (error) {
    next(error);
  }
};

exports.updateFeedbackStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!feedback) {
      return ApiResponse.error(res, 'Feedback not found', 404);
    }

    return ApiResponse.success(res, { feedback }, 'Feedback status updated');
  } catch (error) {
    next(error);
  }
};

exports.getFeedbackStats = async (req, res, next) => {
  try {
    const stats = {
      total: await Feedback.countDocuments(),
      pending: await Feedback.countDocuments({ status: 'pending' }),
      reviewed: await Feedback.countDocuments({ status: 'reviewed' }),
      responded: await Feedback.countDocuments({ status: 'responded' }),
      averageRating: await Feedback.aggregate([
        { $group: { _id: null, avg: { $avg: '$rating' } } },
      ]),
      ratingDistribution: await Feedback.aggregate([
        { $group: { _id: '$rating', count: { $sum: 1 } } },
        { $sort: { _id: -1 } },
      ]),
    };

    return ApiResponse.success(res, { stats });
  } catch (error) {
    next(error);
  }
};

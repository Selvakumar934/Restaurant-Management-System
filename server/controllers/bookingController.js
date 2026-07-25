const Booking = require('../models/Booking');
const Table = require('../models/Table');
const ApiResponse = require('../utils/apiResponse');
const { emitNotification } = require('../services/socketService');

exports.createBooking = async (req, res, next) => {
  try {
    const { table, bookingDate, bookingTime, numberOfGuests, specialRequests, occasion, contactInfo } = req.body;

    const tableDoc = await Table.findById(table);
    if (!tableDoc) {
      return ApiResponse.error(res, 'Table not found', 404);
    }

    if (tableDoc.capacity < numberOfGuests) {
      return ApiResponse.error(res, `Table capacity (${tableDoc.capacity}) is less than requested guests (${numberOfGuests})`, 400);
    }

    if (tableDoc.status !== 'available') {
      return ApiResponse.error(res, 'Table is not available', 400);
    }

    const existingBooking = await Booking.findOne({
      table,
      bookingDate: new Date(bookingDate),
      bookingTime,
      status: { $in: ['pending', 'confirmed'] },
    });

    if (existingBooking) {
      return ApiResponse.error(res, 'Table is already booked for this time slot', 400);
    }

    const booking = await Booking.create({
      customer: req.user._id,
      table,
      bookingDate,
      bookingTime,
      numberOfGuests,
      specialRequests,
      occasion,
      contactInfo: contactInfo || {
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
      },
    });

    await Table.findByIdAndUpdate(table, { status: 'reserved' });

    emitNotification(req.user._id, {
      type: 'booking',
      title: 'Booking Confirmed',
      message: `Your table booking for ${bookingDate} at ${bookingTime} has been confirmed.`,
    });

    return ApiResponse.created(res, { booking }, 'Booking created successfully');
  } catch (error) {
    next(error);
  }
};

exports.getAllBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, date, startDate, endDate } = req.query;
    const query = {};

    if (status) query.status = status;
    if (date) {
      const searchDate = new Date(date);
      query.bookingDate = {
        $gte: new Date(searchDate.setHours(0, 0, 0, 0)),
        $lte: new Date(searchDate.setHours(23, 59, 59, 999)),
      };
    }
    if (startDate && endDate) {
      query.bookingDate = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }

    const bookings = await Booking.find(query)
      .populate('customer', 'name email phone')
      .populate('table', 'tableNumber capacity section')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(query);

    return ApiResponse.paginated(res, { bookings }, total, page, limit);
  } catch (error) {
    next(error);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('table', 'tableNumber capacity section status');

    if (!booking) {
      return ApiResponse.error(res, 'Booking not found', 404);
    }

    return ApiResponse.success(res, { booking });
  } catch (error) {
    next(error);
  }
};

exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status, cancellationReason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return ApiResponse.error(res, 'Booking not found', 404);
    }

    const validTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['seated', 'cancelled', 'no-show'],
      seated: ['completed'],
      completed: [],
      cancelled: [],
      'no-show': [],
    };

    if (!validTransitions[booking.status].includes(status)) {
      return ApiResponse.error(res, `Cannot transition from ${booking.status} to ${status}`, 400);
    }

    if (status === 'cancelled') {
      booking.cancelledAt = Date.now();
      booking.cancellationReason = cancellationReason;
      await Table.findByIdAndUpdate(booking.table, { status: 'available' });
    }

    if (status === 'seated') {
      await Table.findByIdAndUpdate(booking.table, { status: 'occupied' });
    }

    if (status === 'completed' || status === 'no-show') {
      await Table.findByIdAndUpdate(booking.table, { status: 'available' });
    }

    booking.status = status;
    await booking.save();

    return ApiResponse.success(res, { booking }, 'Booking status updated');
  } catch (error) {
    next(error);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return ApiResponse.error(res, 'Booking not found', 404);
    }

    if (!['pending', 'confirmed'].includes(booking.status)) {
      return ApiResponse.error(res, 'Booking cannot be cancelled at this stage', 400);
    }

    booking.status = 'cancelled';
    booking.cancelledAt = Date.now();
    booking.cancellationReason = reason || 'Cancelled by user';
    await booking.save();

    await Table.findByIdAndUpdate(booking.table, { status: 'available' });

    return ApiResponse.success(res, { booking }, 'Booking cancelled successfully');
  } catch (error) {
    next(error);
  }
};

exports.checkAvailability = async (req, res, next) => {
  try {
    const { date, time, guests } = req.query;

    if (!date || !time) {
      return ApiResponse.error(res, 'Date and time are required', 400);
    }

    const bookedTables = await Booking.find({
      bookingDate: new Date(date),
      bookingTime: time,
      status: { $in: ['pending', 'confirmed'] },
    }).distinct('table');

    const availableTables = await Table.find({
      _id: { $nin: bookedTables },
      isActive: true,
      capacity: { $gte: parseInt(guests) || 1 },
      status: 'available',
    }).sort('capacity');

    return ApiResponse.success(res, {
      tables: availableTables,
      totalAvailable: availableTables.length,
      date,
      time,
      guests: parseInt(guests) || 1,
    });
  } catch (error) {
    next(error);
  }
};

exports.getTodayBookings = async (req, res, next) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const bookings = await Booking.find({
      bookingDate: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate('customer', 'name email phone')
      .populate('table', 'tableNumber section capacity')
      .sort('bookingTime');

    return ApiResponse.success(res, { bookings });
  } catch (error) {
    next(error);
  }
};

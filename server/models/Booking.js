const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      required: true,
    },
    bookingDate: {
      type: Date,
      required: [true, 'Booking date is required'],
    },
    bookingTime: {
      type: String,
      required: [true, 'Booking time is required'],
    },
    numberOfGuests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: [1, 'At least 1 guest required'],
      max: [50, 'Cannot exceed 50 guests'],
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no-show'],
      default: 'pending',
    },
    specialRequests: {
      type: String,
      maxlength: [500, 'Special requests cannot exceed 500 characters'],
    },
    occasion: {
      type: String,
      enum: ['birthday', 'anniversary', 'business', 'casual', 'other'],
      default: 'casual',
    },
    contactInfo: {
      name: String,
      phone: String,
      email: String,
    },
    duration: {
      type: Number,
      default: 2,
      min: 1,
      max: 6,
    },
    deposit: {
      amount: { type: Number, default: 0 },
      isPaid: { type: Boolean, default: false },
      paymentMethod: String,
    },
    notes: String,
    cancelledAt: Date,
    cancellationReason: String,
  },
  { timestamps: true }
);

bookingSchema.index({ customer: 1 });
bookingSchema.index({ table: 1 });
bookingSchema.index({ bookingDate: 1, status: 1 });
bookingSchema.index({ status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);


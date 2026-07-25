const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    billing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Billing',
      required: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'stripe', 'paypal', 'bank-transfer', 'mobile-payment', 'other'],
      required: [true, 'Payment method is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'partially-refunded'],
      default: 'pending',
    },
    transactionId: {
      type: String,
      trim: true,
    },
    stripePaymentIntentId: String,
    cardDetails: {
      lastFour: String,
      brand: String,
      expiryMonth: String,
      expiryYear: String,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    refundAmount: {
      type: Number,
      default: 0,
    },
    refundReason: String,
    refundedAt: Date,
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    notes: String,
    paidAt: Date,
  },
  { timestamps: true }
);

paymentSchema.index({ billing: 1 });
paymentSchema.index({ order: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ paymentMethod: 1 });
paymentSchema.index({ transactionId: 1 });

module.exports = mongoose.model('Payment', paymentSchema);


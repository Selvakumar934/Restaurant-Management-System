const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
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
    items: [
      {
        description: String,
        quantity: Number,
        unitPrice: Number,
        total: Number,
        taxRate: Number,
      },
    ],
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
    },
    serviceCharge: {
      type: Number,
      default: 0,
    },
    deliveryCharge: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    amountPaid: {
      type: Number,
      default: 0,
    },
    balanceDue: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'sent', 'paid', 'partial', 'overdue', 'cancelled', 'refunded'],
      default: 'draft',
    },
    dueDate: Date,
    paidAt: Date,
    paymentMethod: String,
    notes: String,
    billingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    isPrinted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

billingSchema.index({ invoiceNumber: 1 });
billingSchema.index({ order: 1 });
billingSchema.index({ customer: 1 });
billingSchema.index({ status: 1 });
billingSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Billing', billingSchema);


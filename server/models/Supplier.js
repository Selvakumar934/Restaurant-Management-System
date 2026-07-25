const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Supplier name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
    },
    contactPerson: {
      name: String,
      phone: String,
      email: String,
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'USA' },
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    website: String,
    category: {
      type: String,
      enum: ['produce', 'meat', 'seafood', 'dairy', 'dry-goods', 'beverages', 'cleaning', 'multi', 'other'],
      required: true,
    },
    paymentTerms: {
      type: String,
      default: 'net-30',
    },
    taxId: String,
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3,
    },
    leadTime: {
      type: Number,
      default: 3,
      min: 0,
    },
    minimumOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    contracts: [
      {
        startDate: Date,
        endDate: Date,
        terms: String,
        fileUrl: String,
      },
    ],
    notes: String,
  },
  { timestamps: true }
);

supplierSchema.index({ name: 1 });
supplierSchema.index({ category: 1 });
supplierSchema.index({ isActive: 1 });

module.exports = mongoose.model('Supplier', supplierSchema);


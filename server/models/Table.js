const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: String,
      required: [true, 'Table number is required'],
      unique: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [50, 'Capacity cannot exceed 50'],
    },
    section: {
      type: String,
      enum: ['indoor', 'outdoor', 'vip', 'bar', 'private'],
      default: 'indoor',
    },
    status: {
      type: String,
      enum: ['available', 'occupied', 'reserved', 'maintenance'],
      default: 'available',
    },
    shape: {
      type: String,
      enum: ['round', 'square', 'rectangle'],
      default: 'round',
    },
    position: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
    },
    qrCode: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    currentOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
    },
    features: [String],
    minimumSpend: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

tableSchema.index({ tableNumber: 1 });
tableSchema.index({ status: 1 });
tableSchema.index({ section: 1 });
tableSchema.index({ capacity: 1 });

module.exports = mongoose.model('Table', tableSchema);


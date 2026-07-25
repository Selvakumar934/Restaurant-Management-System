const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'produce',
        'meat',
        'seafood',
        'dairy',
        'dry-goods',
        'beverages',
        'cleaning',
        'other',
      ],
      required: true,
    },
    description: String,
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      enum: ['kg', 'g', 'lb', 'oz', 'L', 'mL', 'pcs', 'dozen', 'box', 'case', 'bag', 'bottle', 'can'],
    },
    quantity: {
      type: Number,
      required: true,
      min: [0, 'Quantity cannot be negative'],
      default: 0,
    },
    minimumStock: {
      type: Number,
      required: true,
      min: [0, 'Minimum stock cannot be negative'],
      default: 10,
    },
    maximumStock: {
      type: Number,
      required: true,
      min: [0, 'Maximum stock cannot be negative'],
      default: 100,
    },
    reorderPoint: {
      type: Number,
      required: true,
      min: 0,
      default: 20,
    },
    reorderQuantity: {
      type: Number,
      default: 50,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: [0, 'Unit price cannot be negative'],
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
    },
    location: {
      type: String,
      default: 'Main Storage',
    },
    expiryDate: Date,
    batchNumber: String,
    status: {
      type: String,
      enum: ['in-stock', 'low-stock', 'out-of-stock', 'expired', 'discontinued'],
      default: 'in-stock',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastRestocked: Date,
    stockMovements: [
      {
        type: {
          type: String,
          enum: ['received', 'used', 'wasted', 'returned', 'adjusted'],
          required: true,
        },
        quantity: Number,
        date: { type: Date, default: Date.now },
        reference: String,
        notes: String,
        performedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      },
    ],
  },
  { timestamps: true }
);

inventorySchema.index({ sku: 1 });
inventorySchema.index({ name: 1 });
inventorySchema.index({ category: 1 });
inventorySchema.index({ status: 1 });
inventorySchema.index({ supplier: 1 });
inventorySchema.index({ minimumStock: 1, quantity: 1 });

module.exports = mongoose.model('Inventory', inventorySchema);


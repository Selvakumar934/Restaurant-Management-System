const mongoose = require('mongoose');

const kitchenOrderItemSchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Menu',
    required: true,
  },
  name: String,
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  specialInstructions: String,
  status: {
    type: String,
    enum: ['pending', 'accepted', 'preparing', 'completed', 'cancelled'],
    default: 'pending',
  },
  startedAt: Date,
  completedAt: Date,
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  },
});

const kitchenOrderSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    orderNumber: {
      type: String,
      required: true,
    },
    tableNumber: String,
    items: [kitchenOrderItemSchema],
    status: {
      type: String,
      enum: ['pending', 'accepted', 'preparing', 'completed', 'cancelled'],
      default: 'pending',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    notes: String,
    acceptedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    startedAt: Date,
    completedAt: Date,
    estimatedCompletionTime: Date,
  },
  { timestamps: true }
);

kitchenOrderSchema.index({ order: 1 });
kitchenOrderSchema.index({ status: 1 });
kitchenOrderSchema.index({ priority: 1 });
kitchenOrderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('KitchenOrder', kitchenOrderSchema);


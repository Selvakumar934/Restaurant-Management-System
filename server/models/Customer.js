const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'USA' },
    },
    preferences: {
      favoriteCuisines: [String],
      dietaryRestrictions: [String],
      allergies: [String],
      seatingPreference: {
        type: String,
        enum: ['indoor', 'outdoor', 'any'],
        default: 'any',
      },
    },
    loyaltyPoints: {
      type: Number,
      default: 0,
    },
    totalOrders: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
    lastVisit: Date,
    notes: String,
  },
  { timestamps: true }
);

customerSchema.index({ user: 1 });
customerSchema.index({ 'preferences.favoriteCuisines': 1 });

module.exports = mongoose.model('Customer', customerSchema);


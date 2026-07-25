const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    position: {
      type: String,
      required: true,
      enum: ['manager', 'chef', 'kitchen_staff', 'waiter', 'cashier', 'inventory_manager'],
    },
    department: {
      type: String,
      enum: ['management', 'kitchen', 'service', 'cashier', 'inventory'],
      required: true,
    },
    salary: {
      type: Number,
      required: true,
      min: [0, 'Salary cannot be negative'],
    },
    hireDate: {
      type: Date,
      default: Date.now,
    },
    shift: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', 'night'],
      default: 'morning',
    },
    contactInfo: {
      phone: String,
      email: String,
      emergencyContact: {
        name: String,
        phone: String,
        relationship: String,
      },
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'USA' },
    },
    documents: {
      resume: String,
      idProof: String,
      certfications: [String],
    },
    attendance: [
      {
        date: Date,
        checkIn: Date,
        checkOut: Date,
        status: {
          type: String,
          enum: ['present', 'absent', 'late', 'half-day', 'leave'],
          default: 'present',
        },
        notes: String,
      },
    ],
    performanceRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

staffSchema.index({ employeeId: 1 });
staffSchema.index({ user: 1 });
staffSchema.index({ department: 1 });
staffSchema.index({ position: 1 });

module.exports = mongoose.model('Staff', staffSchema);


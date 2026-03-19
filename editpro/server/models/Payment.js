const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tasker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'held-escrow', 'in-review', 'released', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'bank-transfer', 'mobile-money', 'wallet'],
    },
    transactionReference: String,
    milestone: {
      type: Number,
      default: 1,
      description: 'For milestone-based projects',
    },
    totalMilestones: {
      type: Number,
      default: 1,
    },
    releaseApprovedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      description: 'Admin who approved the release',
    },
    releasedAt: Date,
    completedAt: Date,
    metadata: {
      projectTitle: String,
      taskerName: String,
      clientName: String,
      description: String,
    },
    
    // Dispute related
    disputeActive: {
      type: Boolean,
      default: false,
    },
    disputeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dispute',
    },
  },
  { timestamps: true }
);

// Index for faster queries
paymentSchema.index({ project: 1 });
paymentSchema.index({ client: 1, createdAt: -1 });
paymentSchema.index({ tasker: 1, status: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);

const mongoose = require('mongoose');

const disputeSchema = new mongoose.Schema(
  {
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    raisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    raisedByRole: {
      type: String,
      enum: ['client', 'tasker', 'admin'],
      required: true,
    },
    reason: {
      type: String,
      enum: [
        'work-not-completed',
        'poor-quality',
        'payment-not-received',
        'unauthorized-charge',
        'billing-error',
        'other',
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    evidence: [
      {
        type: String, // File URL
      },
    ],
    status: {
      type: String,
      enum: ['open', 'under-review', 'resolved', 'escalated'],
      default: 'open',
    },
    resolution: {
      type: String,
      enum: ['refund', 'partial-refund', 'reversal', 'approved-release', 'denied'],
    },
    resolutionNotes: String,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    resolvedAt: Date,
    refundAmount: Number,
    timeline: [
      {
        event: String,
        actor: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        note: String,
        createdAt: Date,
      },
    ],
  },
  { timestamps: true }
);

// Index for faster queries
disputeSchema.index({ payment: 1 });
disputeSchema.index({ project: 1 });
disputeSchema.index({ status: 1 });
disputeSchema.index({ raisedBy: 1 });

module.exports = mongoose.model('Dispute', disputeSchema);

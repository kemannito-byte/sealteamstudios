const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  tasker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'withdrawn'],
    default: 'pending'
  },
  proposedBid: {
    amount: Number,
    currency: { type: String, default: 'USD' }
  },
  coverLetter: { type: String, default: '' },
  portfolio: [String],
  estimatedDays: { type: Number },
  experience: { type: String, default: '' },
  approvedAt: { type: Date },
  rejectedAt: { type: Date },
  rejectionReason: String,
  appliedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);

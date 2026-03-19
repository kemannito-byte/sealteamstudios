const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  originalName: String,
  filename: String,
  path: String,
  size: Number,
  mimetype: String,
  type: { type: String, enum: ['raw', 'delivered', 'preview'], default: 'raw' },
  uploadedAt: { type: Date, default: Date.now }
});

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  senderName: String,
  senderRole: String,
  text: String,
  createdAt: { type: Date, default: Date.now }
});

const revisionSchema = new mongoose.Schema({
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: String,
  status: { type: String, enum: ['pending', 'in-progress', 'done'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

const projectSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  type: { type: String, enum: ['photo', 'video', 'both'], default: 'photo' },
  service: {
    type: String,
    enum: ['wedding', 'portrait', 'product', 'real-estate', 'wedding-video', 'corporate-video', 'social-media', 'color-grading', 'other'],
    required: true
  },
  status: {
    type: String,
    enum: ['received', 'in-progress', 'review', 'completed', 'cancelled'],
    default: 'received'
  },
  workflowStatus: {
    type: String,
    enum: ['pending-admin-review', 'tasker-applications', 'tasker-assigned', 'in-progress', 'completed', 'cancelled'],
    default: 'pending-admin-review'
  },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  priority: { type: String, enum: ['normal', 'rush'], default: 'normal' },
  deadline: { type: Date },
  deliveredAt: { type: Date },
  rawFiles: [fileSchema],
  deliveredFiles: [fileSchema],
  previewFiles: [fileSchema],
  completedFiles: [fileSchema],
  styleGuide: { type: String, default: '' },
  clientNotes: { type: String, default: '' },
  editorNotes: { type: String, default: '' },
  messages: [messageSchema],
  revisions: [revisionSchema],
  revisionsAllowed: { type: Number, default: 1 },
  pricing: {
    model: { type: String, enum: ['per-image', 'hourly', 'project', 'retainer'] },
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' }
  },
  fileCount: { type: Number, default: 0 },
  downloadExpiry: { type: Date },
  tags: [String],
  assignedTasker: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  applicationIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Application' }],
  workflowHistory: [{
    stage: String,
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
    notes: String
  }],
  
  // Payment fields
  payment: {
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    status: {
      type: String,
      enum: ['pending', 'paid', 'held-escrow', 'in-review', 'released', 'completed'],
      default: 'pending'
    },
    paidAt: Date,
    releasedAt: Date,
    milestonePayments: [{
      milestone: Number,
      amount: Number,
      status: String,
      paidAt: Date,
      releasedAt: Date
    }]
  },
  paymentRequired: {
    type: Boolean,
    default: true,
    description: 'Whether payment is required before project can proceed'
  },
  isMilestoneBased: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Auto-set download expiry 30 days after delivery
projectSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'completed' && !this.deliveredAt) {
    this.deliveredAt = new Date();
    this.downloadExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
  next();
});

module.exports = mongoose.model('Project', projectSchema);

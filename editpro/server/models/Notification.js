const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: [
      'project-uploaded',
      'tasker-applied',
      'application-approved',
      'application-rejected',
      'work-completed',
      'work-reviewed',
      'project-assigned',
      'new-message'
    ],
    required: true
  },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
  relatedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: String,
  message: String,
  read: { type: Boolean, default: false },
  readAt: Date,
  actionUrl: String,
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);

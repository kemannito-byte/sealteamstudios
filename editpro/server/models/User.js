const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['client', 'admin', 'tasker'], default: 'client' },
  avatar: { type: String, default: '' },
  business: { type: String, default: '' },
  phone: { type: String, default: '' },
  website: { type: String, default: '' },
  styleNotes: { type: String, default: '' },
  plan: { type: String, enum: ['free', 'starter', 'studio', 'agency'], default: 'free' },
  stripeCustomerId: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  notifications: {
    email: { type: Boolean, default: true },
    projectUpdates: { type: Boolean, default: true },
    invoices: { type: Boolean, default: true }
  }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);

const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  invoiceNumber: { type: String, unique: true, sparse: true },
  status: { type: String, enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'], default: 'draft' },
  items: [{
    description: String,
    quantity: Number,
    unitPrice: Number,
    total: Number
  }],
  subtotal: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  taxRate: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  dueDate: { type: Date },
  paidAt: { type: Date },
  stripePaymentIntentId: { type: String },
  notes: { type: String, default: '' }
}, { timestamps: true });

invoiceSchema.pre('save', async function(next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Invoice').countDocuments();
    this.invoiceNumber = `INV-${String(count + 1).padStart(4, '0')}`;
  }
  this.subtotal = this.items.reduce((sum, i) => sum + i.total, 0);
  this.tax = this.subtotal * (this.taxRate / 100);
  this.total = this.subtotal + this.tax;
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);

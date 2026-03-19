const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema(
  {
    tasker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    balance: {
      type: Number,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    totalEarned: {
      type: Number,
      default: 0,
    },
    totalWithdrawn: {
      type: Number,
      default: 0,
    },
    transactions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'WalletTransaction',
      },
    ],
    bankedAccounts: [
      {
        bankName: String,
        accountNumber: String,
        accountHolder: String,
        routingNumber: String,
        accountType: {
          type: String,
          enum: ['checking', 'savings'],
        },
        isDefault: Boolean,
        verifiedAt: Date,
      },
    ],
    mobileMoneyAccounts: [
      {
        provider: {
          type: String,
          enum: ['mpesa', 'airtel', 'vodafone'],
        },
        phoneNumber: String,
        accountName: String,
        verifiedAt: Date,
      },
    ],
    withdrawalPin: String, // Hashed
    kycVerified: {
      type: Boolean,
      default: false,
    },
    kycDocuments: [
      {
        type: {
          type: String,
          enum: ['id', 'passport', 'driver-license'],
        },
        url: String,
        uploadedAt: Date,
        verified: Boolean,
      },
    ],
  },
  { timestamps: true }
);

// Index for faster queries
walletSchema.index({ tasker: 1 });

module.exports = mongoose.model('Wallet', walletSchema);

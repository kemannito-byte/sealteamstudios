const express = require('express');
const router = express.Router();
const Wallet = require('../models/Wallet');
const WalletTransaction = require('../models/WalletTransaction');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const { auth } = require('../middleware/auth');

// Helper: Create notification
const createNotification = async (recipientId, type, title, message, data = {}) => {
  try {
    const notification = new Notification({
      recipient: recipientId,
      type,
      title,
      message,
      read: false,
      ...data,
    });
    await notification.save();
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

// ============ GET WALLET BALANCE ============
router.get('/balance', auth, async (req, res) => {
  try {
    if (req.user.role !== 'tasker') {
      return res.status(403).json({ message: 'Only taskers have wallets' });
    }

    let wallet = await Wallet.findOne({ tasker: req.user._id });
    if (!wallet) {
      wallet = new Wallet({ tasker: req.user._id });
      await wallet.save();
    }

    res.json({
      balance: wallet.balance,
      totalEarned: wallet.totalEarned,
      totalWithdrawn: wallet.totalWithdrawn,
      currency: wallet.currency,
      kycVerified: wallet.kycVerified,
    });
  } catch (error) {
    console.error('Error fetching wallet balance:', error);
    res.status(500).json({ message: 'Error fetching wallet', error: error.message });
  }
});

// ============ GET WALLET TRANSACTIONS ============
router.get('/transactions', auth, async (req, res) => {
  try {
    if (req.user.role !== 'tasker') {
      return res.status(403).json({ message: 'Only taskers have wallets' });
    }

    const { limit = 20, page = 1 } = req.query;
    const skip = (page - 1) * limit;

    const wallet = await Wallet.findOne({ tasker: req.user._id });
    if (!wallet) {
      return res.json({
        transactions: [],
        total: 0,
        page: 1,
        totalPages: 0,
      });
    }

    const transactions = await WalletTransaction.find({ wallet: wallet._id })
      .populate('payment', 'amount status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await WalletTransaction.countDocuments({ wallet: wallet._id });

    res.json({
      transactions,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ message: 'Error fetching transactions', error: error.message });
  }
});

// ============ GET DETAILED WALLET INFO ============
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'tasker') {
      return res.status(403).json({ message: 'Only taskers have wallets' });
    }

    let wallet = await Wallet.findOne({ tasker: req.user._id })
      .populate('transactions');

    if (!wallet) {
      wallet = new Wallet({ tasker: req.user._id });
      await wallet.save();
    }

    res.json(wallet);
  } catch (error) {
    console.error('Error fetching wallet:', error);
    res.status(500).json({ message: 'Error fetching wallet', error: error.message });
  }
});

// ============ ADD BANK ACCOUNT ============
router.post('/bank-accounts', auth, async (req, res) => {
  try {
    if (req.user.role !== 'tasker') {
      return res.status(403).json({ message: 'Only taskers can add bank accounts' });
    }

    const { bankName, accountNumber, accountHolder, routingNumber, accountType } = req.body;

    if (!bankName || !accountNumber || !accountHolder) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    let wallet = await Wallet.findOne({ tasker: req.user._id });
    if (!wallet) {
      wallet = new Wallet({ tasker: req.user._id });
    }

    wallet.bankedAccounts.push({
      bankName,
      accountNumber,
      accountHolder,
      routingNumber,
      accountType,
      isDefault: wallet.bankedAccounts.length === 0,
    });

    await wallet.save();

    res.status(201).json({
      message: 'Bank account added',
      account: wallet.bankedAccounts[wallet.bankedAccounts.length - 1],
    });
  } catch (error) {
    console.error('Error adding bank account:', error);
    res.status(500).json({ message: 'Error adding bank account', error: error.message });
  }
});

// ============ ADD MOBILE MONEY ACCOUNT ============
router.post('/mobile-money-accounts', auth, async (req, res) => {
  try {
    if (req.user.role !== 'tasker') {
      return res.status(403).json({ message: 'Only taskers can add mobile money accounts' });
    }

    const { provider, phoneNumber, accountName } = req.body;

    if (!provider || !phoneNumber) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    let wallet = await Wallet.findOne({ tasker: req.user._id });
    if (!wallet) {
      wallet = new Wallet({ tasker: req.user._id });
    }

    wallet.mobileMoneyAccounts.push({
      provider,
      phoneNumber,
      accountName,
    });

    await wallet.save();

    res.status(201).json({
      message: 'Mobile money account added',
      account: wallet.mobileMoneyAccounts[wallet.mobileMoneyAccounts.length - 1],
    });
  } catch (error) {
    console.error('Error adding mobile money account:', error);
    res.status(500).json({ message: 'Error adding mobile money account', error: error.message });
  }
});

// ============ REQUEST WITHDRAWAL ============
router.post('/withdraw', auth, async (req, res) => {
  try {
    if (req.user.role !== 'tasker') {
      return res.status(403).json({ message: 'Only taskers can withdraw' });
    }

    const { amount, accountType, accountId } = req.body;

    if (!amount || !accountType) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const wallet = await Wallet.findOne({ tasker: req.user._id });
    if (!wallet) {
      return res.status(404).json({ message: 'Wallet not found' });
    }

    if (wallet.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    if (!wallet.kycVerified) {
      return res.status(400).json({ message: 'KYC verification required before withdrawal' });
    }

    // Check account exists
    if (accountType === 'bank') {
      const account = wallet.bankedAccounts.id(accountId);
      if (!account) {
        return res.status(404).json({ message: 'Bank account not found' });
      }
    } else if (accountType === 'mobile-money') {
      const account = wallet.mobileMoneyAccounts.id(accountId);
      if (!account) {
        return res.status(404).json({ message: 'Mobile money account not found' });
      }
    }

    // Deduct from wallet
    const balanceBefore = wallet.balance;
    wallet.balance -= amount;
    wallet.totalWithdrawn += amount;
    await wallet.save();

    // Create transaction record
    const transaction = new WalletTransaction({
      wallet: wallet._id,
      type: 'debit',
      amount,
      status: 'pending',
      description: `Withdrawal to ${accountType === 'bank' ? 'bank account' : 'mobile money'}`,
      balanceBefore,
      balanceAfter: wallet.balance,
      metadata: {
        accountType,
        accountId,
        reason: 'Withdrawal request',
      },
    });

    await transaction.save();
    wallet.transactions.push(transaction._id);
    await wallet.save();

    // Notify admin for verification
    // In production, trigger withdrawal processing here

    res.json({
      message: 'Withdrawal requested successfully',
      transaction: {
        _id: transaction._id,
        amount,
        status: 'pending',
        accountType,
      },
    });
  } catch (error) {
    console.error('Error processing withdrawal:', error);
    res.status(500).json({ message: 'Error processing withdrawal', error: error.message });
  }
});

module.exports = router;

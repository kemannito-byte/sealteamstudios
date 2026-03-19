const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Project = require('../models/Project');
const User = require('../models/User');
const Wallet = require('../models/Wallet');
const WalletTransaction = require('../models/WalletTransaction');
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

// ============ CLIENT: CREATE PAYMENT ============
router.post('/create-payment', auth, async (req, res) => {
  try {
    const { projectId, amount, currency = 'USD', paymentMethod, isMilestoneBased, milestones } = req.body;
    const clientId = req.user._id;

    if (!projectId || !amount || !paymentMethod) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.client.toString() !== clientId.toString()) {
      return res.status(403).json({ message: 'Only the project client can make payment' });
    }

    // Create payment
    const payment = new Payment({
      project: projectId,
      client: clientId,
      amount: isMilestoneBased ? milestones.reduce((sum, m) => sum + m.amount, 0) : amount,
      currency,
      status: 'pending',
      paymentMethod,
      metadata: {
        projectTitle: project.title,
        clientName: req.user.name,
        description: project.clientNotes,
      },
    });

    await payment.save();

    // Update project with payment reference
    await Project.findByIdAndUpdate(projectId, {
      'payment.paymentId': payment._id,
      'payment.amount': payment.amount,
      'payment.status': 'pending',
      isMilestoneBased: isMilestoneBased || false,
    });

    // In production, integrate with payment gateway here
    // For now, simulate payment success after 2 seconds
    setTimeout(async () => {
      payment.status = 'paid';
      payment.transactionReference = `TXN-${Date.now()}`;
      await payment.save();

      // Update project
      await Project.findByIdAndUpdate(projectId, {
        'payment.status': 'paid',
        'payment.paidAt': new Date(),
      });

      // Notify client and admin
      const admin = await User.findOne({ role: 'admin' });
      await createNotification(
        clientId,
        'payment-confirmed',
        'Payment Received',
        `Payment of ${currency} ${amount} for project "${project.title}" has been received and secured in escrow.`,
        { project: projectId, payment: payment._id }
      );
      if (admin) {
        await createNotification(
          admin._id,
          'payment-received',
          'Payment Received - Admin Review',
          `Payment of ${currency} ${amount} received for "${project.title}" - awaiting approval.`,
          { project: projectId, payment: payment._id }
        );
      }
    }, 2000);

    res.status(201).json({
      message: 'Payment initiated',
      payment: {
        _id: payment._id,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
      },
    });
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ message: 'Error creating payment', error: error.message });
  }
});

// ============ CLIENT: GET PAYMENT HISTORY ============
router.get('/client/history', auth, async (req, res) => {
  try {
    const payments = await Payment.find({ client: req.user._id })
      .populate('project', 'title status')
      .populate('tasker', 'name')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({ message: 'Error fetching payment history', error: error.message });
  }
});

// ============ ADMIN: VIEW ALL PAYMENTS ============
router.get('/admin/all', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { status, sortBy = 'createdAt' } = req.query;
    let query = {};
    if (status) query.status = status;

    const payments = await Payment.find(query)
      .populate('client', 'name email business')
      .populate('tasker', 'name email')
      .populate('project', 'title status')
      .sort({ [sortBy]: -1 });

    res.json(payments);
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ message: 'Error fetching payments', error: error.message });
  }
});

// ============ GET PAYMENT DETAILS ============
router.get('/:paymentId', auth, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId)
      .populate('client', 'name email')
      .populate('tasker', 'name email')
      .populate('project', 'title');

    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    // Check authorization
    const userId = req.user._id.toString();
    const isParticipant = [payment.client._id.toString(), payment.tasker?._id?.toString()].includes(userId) 
      || req.user.role === 'admin';

    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized to view this payment' });
    }

    res.json(payment);
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({ message: 'Error fetching payment', error: error.message });
  }
});

// ============ ADMIN: APPROVE & RELEASE PAYMENT ============
router.put('/:paymentId/release', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { approvalNotes } = req.body;
    const payment = await Payment.findById(req.params.paymentId)
      .populate('client')
      .populate('tasker')
      .populate('project');

    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    if (payment.status !== 'paid' && payment.status !== 'in-review') {
      return res.status(400).json({ message: `Cannot release payment with status: ${payment.status}` });
    }

    // Update payment
    payment.status = 'released';
    payment.releasedAt = new Date();
    payment.releaseApprovedBy = req.user._id;
    await payment.save();

    // Update project
    const project = await Project.findByIdAndUpdate(req.params.paymentId, {
      'payment.status': 'released',
      'payment.releasedAt': new Date(),
    });

    // Credit tasker wallet
    if (payment.tasker) {
      let wallet = await Wallet.findOne({ tasker: payment.tasker._id });
      if (!wallet) {
        wallet = new Wallet({ tasker: payment.tasker._id });
      }

      const balanceBefore = wallet.balance;
      wallet.balance += payment.amount;
      wallet.totalEarned += payment.amount;
      await wallet.save();

      // Create wallet transaction
      const transaction = new WalletTransaction({
        wallet: wallet._id,
        payment: payment._id,
        type: 'credit',
        amount: payment.amount,
        status: 'completed',
        description: `Payment released for project "${payment.metadata.projectTitle}"`,
        balanceBefore,
        balanceAfter: wallet.balance,
        metadata: {
          projectId: payment.project._id,
          projectTitle: payment.metadata.projectTitle,
          reason: 'Project work completed and approved',
        },
      });
      await transaction.save();

      // Add transaction to wallet
      wallet.transactions.push(transaction._id);
      await wallet.save();
    }

    // Notifications
    await createNotification(
      payment.tasker._id,
      'payment-released',
      'Payment Released',
      `Payment of ${payment.currency} ${payment.amount} has been released to your wallet for "${payment.metadata.projectTitle}".`,
      { project: payment.project._id, payment: payment._id }
    );

    await createNotification(
      payment.client._id,
      'payment-released',
      'Payment Released to Tasker',
      `Payment for "${payment.metadata.projectTitle}" has been released to the assigned tasker.`,
      { project: payment.project._id, payment: payment._id }
    );

    res.json({
      message: 'Payment released successfully',
      payment,
    });
  } catch (error) {
    console.error('Error releasing payment:', error);
    res.status(500).json({ message: 'Error releasing payment', error: error.message });
  }
});

// ============ ADMIN: HOLD PAYMENT FOR REVIEW ============
router.put('/:paymentId/hold', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { reason } = req.body;
    const payment = await Payment.findById(req.params.paymentId);

    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    payment.status = 'in-review';
    await payment.save();

    // Update project
    await Project.findByIdAndUpdate(payment.project, {
      'payment.status': 'in-review',
    });

    // Notify all parties
    await createNotification(
      payment.client._id,
      'payment-on-hold',
      'Payment On Hold',
      `Payment for your project is under review: ${reason || 'Pending completion verification'}`,
      { project: payment.project }
    );

    if (payment.tasker) {
      await createNotification(
        payment.tasker._id,
        'payment-on-hold',
        'Payment On Hold',
        `Payment for project "${payment.metadata.projectTitle}" is being reviewed.`,
        { project: payment.project }
      );
    }

    res.json({
      message: 'Payment placed on hold',
      payment,
    });
  } catch (error) {
    console.error('Error holding payment:', error);
    res.status(500).json({ message: 'Error holding payment', error: error.message });
  }
});

// ============ ADMIN: REFUND PAYMENT ============
router.put('/:paymentId/refund', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { amount, reason } = req.body;
    const payment = await Payment.findById(req.params.paymentId);

    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    const refundAmount = amount || payment.amount;
    if (refundAmount > payment.amount) {
      return res.status(400).json({ message: 'Refund amount exceeds payment amount' });
    }

    payment.status = 'refunded';
    await payment.save();

    // Update project
    await Project.findByIdAndUpdate(payment.project, {
      'payment.status': 'refunded',
    });

    // Notify client
    await createNotification(
      payment.client._id,
      'payment-refunded',
      'Payment Refunded',
      `${payment.currency} ${refundAmount} has been refunded. Reason: ${reason || 'Project cancelled'}`,
      { project: payment.project }
    );

    res.json({
      message: 'Payment refunded successfully',
      payment,
    });
  } catch (error) {
    console.error('Error refunding payment:', error);
    res.status(500).json({ message: 'Error refunding payment', error: error.message });
  }
});

module.exports = router;

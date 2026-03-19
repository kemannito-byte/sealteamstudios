const express = require('express');
const router = express.Router();
const Dispute = require('../models/Dispute');
const Payment = require('../models/Payment');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const User = require('../models/User');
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

// ============ RAISE A DISPUTE ============
router.post('/raise', auth, async (req, res) => {
  try {
    const { paymentId, reason, description, evidence = [] } = req.body;
    const userId = req.user._id;

    if (!paymentId || !reason || !description) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const payment = await Payment.findById(paymentId);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    // Check authorization: only client or tasker can raise dispute
    let raisedByRole;
    if (payment.client.toString() === userId.toString()) {
      raisedByRole = 'client';
    } else if (payment.tasker && payment.tasker.toString() === userId.toString()) {
      raisedByRole = 'tasker';
    } else if (req.user.role === 'admin') {
      raisedByRole = 'admin';
    } else {
      return res.status(403).json({ message: 'Not authorized to raise dispute' });
    }

    // Check if dispute already exists
    const existingDispute = await Dispute.findOne({
      payment: paymentId,
      status: { $in: ['open', 'under-review'] },
    });

    if (existingDispute) {
      return res.status(400).json({ message: 'A dispute is already open for this payment' });
    }

    // Create dispute
    const dispute = new Dispute({
      payment: paymentId,
      project: payment.project,
      raisedBy: userId,
      raisedByRole,
      reason,
      description,
      evidence,
      status: 'open',
      timeline: [
        {
          event: 'Dispute opened',
          actor: userId,
          note: description,
          createdAt: new Date(),
        },
      ],
    });

    await dispute.save();

    // Update payment to indicate active dispute
    payment.disputeActive = true;
    payment.disputeId = dispute._id;
    await payment.save();

    // Notify admin and other party
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      await createNotification(
        admin._id,
        'dispute-raised',
        'Payment Dispute Raised',
        `${req.user.name} raised a dispute: ${reason}. Amount: ${payment.currency} ${payment.amount}`,
        { payment: paymentId, dispute: dispute._id }
      );
    }

    // Notify other party
    const otherPartyId =
      payment.client.toString() === userId.toString() ? payment.tasker : payment.client;
    if (otherPartyId) {
      await createNotification(
        otherPartyId,
        'dispute-notification',
        'Payment Dispute Notification',
        `A dispute has been raised for this payment. Admin will review soon.`,
        { payment: paymentId, dispute: dispute._id }
      );
    }

    res.status(201).json({
      message: 'Dispute raised successfully',
      dispute,
    });
  } catch (error) {
    console.error('Error raising dispute:', error);
    res.status(500).json({ message: 'Error raising dispute', error: error.message });
  }
});

// ============ ADMIN: VIEW ALL DISPUTES ============
router.get('/admin/all', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { status = 'open', sortBy = 'createdAt' } = req.query;
    let query = {};
    if (status) query.status = status;

    const disputes = await Dispute.find(query)
      .populate('payment')
      .populate('project', 'title')
      .populate('raisedBy', 'name email')
      .populate('resolvedBy', 'name email')
      .sort({ [sortBy]: -1 });

    res.json(disputes);
  } catch (error) {
    console.error('Error fetching disputes:', error);
    res.status(500).json({ message: 'Error fetching disputes', error: error.message });
  }
});

// ============ GET USER'S DISPUTES ============
router.get('/user/my-disputes', auth, async (req, res) => {
  try {
    const disputes = await Dispute.find({
      $or: [
        { raisedBy: req.user._id },
        { 'payment.client': req.user._id },
        { 'payment.tasker': req.user._id },
      ],
    })
      .populate('payment', 'amount currency status')
      .populate('project', 'title')
      .sort({ createdAt: -1 });

    res.json(disputes);
  } catch (error) {
    console.error('Error fetching user disputes:', error);
    res.status(500).json({ message: 'Error fetching disputes', error: error.message });
  }
});

// ============ GET DISPUTE ============
router.get('/:disputeId', auth, async (req, res) => {
  try {
    const dispute = await Dispute.findById(req.params.disputeId)
      .populate('payment')
      .populate('project', 'title')
      .populate('raisedBy', 'name email')
      .populate('resolvedBy', 'name email')
      .populate('timeline.actor', 'name email role');

    if (!dispute) return res.status(404).json({ message: 'Dispute not found' });

    // Check authorization
    if (
      req.user.role !== 'admin' &&
      dispute.raisedBy._id.toString() !== req.user._id.toString() &&
      dispute.payment.client.toString() !== req.user._id.toString() &&
      dispute.payment.tasker?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to view this dispute' });
    }

    res.json(dispute);
  } catch (error) {
    console.error('Error fetching dispute:', error);
    res.status(500).json({ message: 'Error fetching dispute', error: error.message });
  }
});

// ============ ADMIN: ADD TIMELINE UPDATE ============
router.post('/:disputeId/update', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { note } = req.body;
    const dispute = await Dispute.findById(req.params.disputeId);

    if (!dispute) return res.status(404).json({ message: 'Dispute not found' });

    dispute.timeline.push({
      event: 'Admin update',
      actor: req.user._id,
      note,
      createdAt: new Date(),
    });

    if (dispute.status !== 'resolved') {
      dispute.status = 'under-review';
    }

    await dispute.save();

    res.json({
      message: 'Timeline updated',
      dispute,
    });
  } catch (error) {
    console.error('Error updating dispute:', error);
    res.status(500).json({ message: 'Error updating dispute', error: error.message });
  }
});

// ============ ADMIN: RESOLVE DISPUTE ============
router.put('/:disputeId/resolve', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { resolution, resolutionNotes, refundAmount } = req.body;

    if (!resolution) {
      return res.status(400).json({ message: 'Resolution type required' });
    }

    const dispute = await Dispute.findById(req.params.disputeId)
      .populate('payment')
      .populate('raisedBy');

    if (!dispute) return res.status(404).json({ message: 'Dispute not found' });

    // Update dispute
    dispute.status = 'resolved';
    dispute.resolution = resolution;
    dispute.resolutionNotes = resolutionNotes;
    dispute.resolvedBy = req.user._id;
    dispute.resolvedAt = new Date();
    if (refundAmount) dispute.refundAmount = refundAmount;

    dispute.timeline.push({
      event: `Dispute resolved: ${resolution}`,
      actor: req.user._id,
      note: resolutionNotes,
      createdAt: new Date(),
    });

    await dispute.save();

    // Update payment
    const payment = await Payment.findById(dispute.payment._id);
    payment.disputeActive = false;

    if (resolution === 'refund') {
      payment.status = 'refunded';
      // In production: process refund
    } else if (resolution === 'approved-release') {
      payment.status = 'released';
    } else if (resolution === 'partial-refund') {
      payment.status = 'paid'; // Partial refund, keep status as paid
      // Partial refund logic
    }

    await payment.save();

    // Notify involved parties
    await createNotification(
      dispute.raisedBy._id,
      'dispute-resolved',
      'Dispute Resolved',
      `Your dispute has been resolved: ${resolution}. ${resolutionNotes || ''}`,
      { dispute: dispute._id, payment: payment._id }
    );

    const otherPartyId =
      payment.client.toString() === dispute.raisedBy._id.toString()
        ? payment.tasker
        : payment.client;
    if (otherPartyId) {
      await createNotification(
        otherPartyId,
        'dispute-resolved',
        'Payment Dispute Resolved',
        `The dispute for this payment has been resolved: ${resolution}`,
        { dispute: dispute._id, payment: payment._id }
      );
    }

    res.json({
      message: 'Dispute resolved successfully',
      dispute,
      payment,
    });
  } catch (error) {
    console.error('Error resolving dispute:', error);
    res.status(500).json({ message: 'Error resolving dispute', error: error.message });
  }
});

module.exports = router;
